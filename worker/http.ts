import { HTTPException } from 'hono/http-exception';
import type { z } from 'zod';
import type { Context } from 'hono';
import type { Services, SignedIn } from './services';

export type AppEnv = { Variables: { services: Services; admin: { email: string; name: string }; user: SignedIn } };

/** Another website must not be able to use a visitor's cookies. */
export function sameOrigin(c: Context) {
  if (c.req.method !== 'GET' && c.req.header('origin') !== new URL(c.req.url).origin) {
    throw new HTTPException(403, { message: 'This request did not come from Mhob.' });
  }
}

export function parse<T extends z.ZodType>(schema: T, value: unknown): z.output<T> {
  const r = schema.safeParse(value);
  if (r.success) return r.data;
  const i = r.error.issues[0];
  throw new HTTPException(400, { message: `${i.path.join('.') || 'Input'}: ${i.message}` });
}

export const isUuid = (v: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
