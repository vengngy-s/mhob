import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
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
    // Google is only asked who the person is, so its keys are not kept.
    account: { updateAccountOnSignIn: false },
    databaseHooks: {
      account: {
        create: { before: async (account) => ({ data: { ...account, accessToken: null, refreshToken: null, idToken: null } }) },
      },
    },
  });
}

type Auth = ReturnType<typeof createAuth>;

/** The signed-in visitor, or null. */
export async function currentUser(auth: Auth, request: Request, adminEmails: string) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user.emailVerified) return null;
  const { id, name, email } = session.user;
  return { id, name, email, isAdmin: isAdminEmail(email, adminEmails) };
}

/** Checks the current list every time, so removing an email takes effect at once. */
export async function currentAdmin(auth: Auth, request: Request, adminEmails: string) {
  const user = await currentUser(auth, request, adminEmails);
  return user?.isAdmin ? { email: user.email, name: user.name } : null;
}
