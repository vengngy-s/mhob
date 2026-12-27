import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { APIError } from 'better-auth/api';
import * as schema from './db/schema';
import type { Db } from './services';

export interface AuthConfig {
  secret: string;
  googleClientId: string;
  googleClientSecret: string;
  adminEmails: string;
}

/**
 * The key that signs session cookies. BETTER_AUTH_SECRET is used when set.
 * Otherwise a separate key is derived from the Google client secret, so there is
 * one less value to manage. Null means sign-in is not set up, and must stay off.
 */
export async function signingSecret(env: { BETTER_AUTH_SECRET?: string; GOOGLE_CLIENT_ID?: string; GOOGLE_CLIENT_SECRET?: string }): Promise<string | null> {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) return null;
  if (env.BETTER_AUTH_SECRET) return env.BETTER_AUTH_SECRET;
  const bytes = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', bytes.encode(env.GOOGLE_CLIENT_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signed = await crypto.subtle.sign('HMAC', key, bytes.encode('mhob session cookies v1'));
  return [...new Uint8Array(signed)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function isAdminEmail(email: string, adminEmails: string): boolean {
  const list = adminEmails.split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}

export function createAuth(db: Db, origin: string, config: AuthConfig) {
  return betterAuth({
    baseURL: origin,
    basePath: '/api/auth',
    secret: config.secret,
    database: drizzleAdapter(db, { provider: 'pg', schema }),
    socialProviders: {
      google: { clientId: config.googleClientId, clientSecret: config.googleClientSecret, prompt: 'select_account' },
    },
    advanced: { ipAddress: { ipAddressHeaders: ['cf-connecting-ip'] } },
    databaseHooks: {
      user: {
        create: {
          // Phase 1 has no public accounts. Remove this check in Phase 2.
          before: async (user) => {
            if (!isAdminEmail(user.email, config.adminEmails)) {
              throw new APIError('FORBIDDEN', { message: 'not_admin' });
            }
          },
        },
      },
    },
  });
}

/** Checks the current list every time, so removing an email takes effect at once. */
export async function currentAdmin(auth: ReturnType<typeof createAuth>, request: Request, adminEmails: string) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user.emailVerified || !isAdminEmail(session.user.email, adminEmails)) return null;
  return { email: session.user.email, name: session.user.name };
}
