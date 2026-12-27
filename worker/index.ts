import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { createApp } from './app';
import { createAuth, currentAdmin } from './auth';
import * as schema from './db/schema';
import type { Db, Services } from './services';

export interface Env {
  ASSETS: Fetcher;
  IMAGES: R2Bucket;
  PUBLIC_LIMIT: RateLimit;
  ADMIN_LIMIT: RateLimit;
  DATABASE_URL: string;
  BETTER_AUTH_SECRET: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  ADMIN_EMAILS: string;
}

function services(env: Env, request: Request): Services {
  const db = drizzle({ client: neon(env.DATABASE_URL), schema }) as unknown as Db;
  // Created only when needed: most visitors never touch sign-in.
  const auth = () => createAuth(db, new URL(request.url).origin, {
    secret: env.BETTER_AUTH_SECRET,
    googleClientId: env.GOOGLE_CLIENT_ID,
    googleClientSecret: env.GOOGLE_CLIENT_SECRET,
    adminEmails: env.ADMIN_EMAILS,
  });
  return {
    db,
    images: {
      put: async (key, data, contentType) => { await env.IMAGES.put(key, data, { httpMetadata: { contentType } }); },
      get: async (key) => {
        const object = await env.IMAGES.get(key);
        return object && { body: object.body as unknown as ReadableStream, contentType: object.httpMetadata?.contentType ?? 'image/jpeg' };
      },
      delete: (keys) => env.IMAGES.delete(keys),
    },
    admin: (r) => currentAdmin(auth(), r, env.ADMIN_EMAILS),
    handleAuth: (r) => auth().handler(r),
    allow: async (kind, visitor) => (await (kind === 'admin' ? env.ADMIN_LIMIT : env.PUBLIC_LIMIT).limit({ key: visitor })).success,
    shell: async (r) => (await env.ASSETS.fetch(new URL('/', r.url).toString())).text(),
  };
}

const app = createApp((c) => services(c.env as Env, c.req.raw));

const CACHEABLE = /^\/(api\/(foods|categories|ingredients)|images)(\/|$)/;

export default {
  async fetch(request, env, ctx) {
    const cacheable = request.method === 'GET' && CACHEABLE.test(new URL(request.url).pathname);
    if (!cacheable) return app.fetch(request, env, ctx);
    const cache = (caches as unknown as { default: Cache }).default;
    const hit = await cache.match(request.url);
    if (hit) return hit;
    const response = await app.fetch(request, env, ctx);
    if (response.ok) ctx.waitUntil(cache.put(request.url, response.clone()));
    return response;
  },
} satisfies ExportedHandler<Env>;
