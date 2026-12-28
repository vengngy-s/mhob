import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import * as s from './db/schema';
import { parse, sameOrigin, type AppEnv } from './http';
import { getRating, isPublic, savedCards } from './library';
import type { Db } from './services';
import type { Me } from '../shared/types';

const ratingInput = z.object({ stars: z.number().int().min(1).max(5) });

async function foodId(db: Db, slug: string): Promise<string> {
  const [row] = await db.select({ id: s.foods.id }).from(s.foods).where(and(eq(s.foods.slug, slug), isPublic));
  if (!row) throw new HTTPException(404, { message: 'This dish is not in the library.' });
  return row.id;
}

/** Everything here belongs to the signed-in visitor. The visitor's id always comes from the session, never from the request. */
export const meRoutes = new Hono<AppEnv>();

meRoutes.use('*', async (c, next) => {
  c.header('Cache-Control', 'no-store');
  sameOrigin(c);
  await next();
});

meRoutes.get('/', async (c) => {
  const { db } = c.var.services;
  const user = await c.var.services.user(c.req.raw);
  if (!user) return c.json<Me>({ user: null, saved: [], rated: {} });
  const [saved, rated] = await Promise.all([
    db.select({ slug: s.foods.slug }).from(s.favorites).innerJoin(s.foods, eq(s.foods.id, s.favorites.foodId)).where(eq(s.favorites.userId, user.id)),
    db.select({ slug: s.foods.slug, stars: s.ratings.stars }).from(s.ratings).innerJoin(s.foods, eq(s.foods.id, s.ratings.foodId)).where(eq(s.ratings.userId, user.id)),
  ]);
  return c.json<Me>({
    user: { name: user.name, email: user.email, isAdmin: user.isAdmin },
    saved: saved.map((r) => r.slug), rated: Object.fromEntries(rated.map((r) => [r.slug, r.stars])),
  });
});

// From here on, the visitor must be signed in.
meRoutes.use('*', async (c, next) => {
  const user = await c.var.services.user(c.req.raw);
  if (!user) throw new HTTPException(401, { message: 'Sign in first.' });
  c.set('user', user);
  await next();
});

/** Deletes the account with everything in it: saved dishes, ratings and sign-ins. */
meRoutes.delete('/', async (c) => {
  await c.var.services.db.delete(s.user).where(eq(s.user.id, c.var.user.id));
  return c.json({ ok: true });
});

meRoutes.get('/saved', async (c) => c.json(await savedCards(c.var.services.db, c.var.user.id)));

meRoutes.put('/saved/:slug', async (c) => {
  const { db } = c.var.services;
  await db.insert(s.favorites).values({ userId: c.var.user.id, foodId: await foodId(db, c.req.param('slug')) }).onConflictDoNothing();
  return c.json({ ok: true });
});
meRoutes.delete('/saved/:slug', async (c) => {
  const { db } = c.var.services;
  await db.delete(s.favorites).where(and(eq(s.favorites.userId, c.var.user.id), eq(s.favorites.foodId, await foodId(db, c.req.param('slug')))));
  return c.json({ ok: true });
});

meRoutes.put('/ratings/:slug', async (c) => {
  const { db } = c.var.services;
  const { stars } = parse(ratingInput, await c.req.json().catch(() => null));
  const id = await foodId(db, c.req.param('slug'));
  await db.insert(s.ratings).values({ userId: c.var.user.id, foodId: id, stars })
    .onConflictDoUpdate({ target: [s.ratings.foodId, s.ratings.userId], set: { stars, updatedAt: new Date() } });
  return c.json(await getRating(db, id));
});
meRoutes.delete('/ratings/:slug', async (c) => {
  const { db } = c.var.services;
  const id = await foodId(db, c.req.param('slug'));
  await db.delete(s.ratings).where(and(eq(s.ratings.userId, c.var.user.id), eq(s.ratings.foodId, id)));
  return c.json(await getRating(db, id));
});
