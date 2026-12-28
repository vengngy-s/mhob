import { Hono, type Context } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { sql } from 'drizzle-orm';
import { BATCH } from './batch';
import { z } from 'zod';
import type { Services } from './services';
import { adminRoutes } from './admin';
import { meRoutes } from './me';
import { isUuid, parse, type AppEnv } from './http';
import { allCards, getFood, getPreview, listCategories, listDishes, listFoods, usedIngredients } from './library';
import { MEALS, mealAt } from '../shared/meals';
import { suggestPlan } from '../shared/plan';
import { recommend } from '../shared/recommend';
import { imageUrl, type FoodCard, type TodayResult } from '../shared/types';

const visitor = (c: Context) => c.req.header('cf-connecting-ip') ?? 'local';
const escapeHtml = (v: string) => v.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
const blankToUndefined = (v: unknown) => (v === '' ? undefined : v);
const query = <T extends z.ZodType>(schema: T) => z.preprocess(blankToUndefined, schema.optional());

const foodQuery = z.object({
  q: query(z.string().max(100)),
  category: query(z.string().max(80)),
  meal: query(z.enum(MEALS)),
  ingredient: query(z.uuid()),
  maxMinutes: query(z.coerce.number().int().min(1).max(5000)),
  page: z.preprocess(blankToUndefined, z.coerce.number().int().min(1).max(1000).default(1)),
});
const todayQuery = z.object({
  meal: query(z.enum(MEALS)),
  maxMinutes: query(z.coerce.number().int().min(1).max(5000)),
  recent: query(z.string().max(1500)),
  surprise: query(z.literal('1')),
});

const commaList = (v: unknown) => (typeof v === 'string' ? v.split(',').filter(Boolean) : []);
const slugList = z.preprocess(commaList, z.array(z.string().max(120)).max(120));
const planQuery = z.object({ meals: z.preprocess(commaList, z.array(z.enum(MEALS)).min(1).max(28)), used: slugList });
const shoppingQuery = z.object({ dishes: slugList });

export function createApp(services: (c: Context) => Services, now: () => Date = () => new Date()) {
  const app = new Hono<AppEnv>();

  app.onError((e, c) => {
    if (e instanceof HTTPException) return c.json({ error: e.message }, e.status);
    console.error(e);
    return c.json({ error: 'Something went wrong on our side. Try again in a moment.' }, 500);
  });

  app.use('*', async (c, next) => {
    c.set('services', services(c));
    await next();
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    c.header('X-Frame-Options', 'DENY');
  });
  app.use('/api/*', async (c, next) => {
    const admin = c.req.path.startsWith('/api/admin');
    if (!(await c.var.services.allow(admin ? 'admin' : 'public', visitor(c)))) {
      throw new HTTPException(429, { message: 'Too many requests. Wait a minute and try again.' });
    }
    await next();
  });

  app.on(['GET', 'POST'], '/api/auth/*', (c) => c.var.services.handleAuth(c.req.raw));

  // Cloudflare keeps public answers for a minute. Browsers always check, so edits show up quickly.
  const publicCache = 'public, max-age=0, s-maxage=60';

  // Loads the recipe batch that was deployed with this version. It takes no input and can only run once (see scripts/make-batch.ts).
  app.get('/api/batch', async (c) => {
    c.header('Cache-Control', 'no-store');
    const batch = BATCH;
    if (!batch) return c.json({ batch: null });
    const { db } = c.var.services;
    await db.execute(sql.raw(batch.statement));
    const rows = (await db.execute(sql.raw(batch.check))).rows as Array<{ t: string; n: number; h: string }>;
    return c.json({ batch: batch.name, loaded: rows.map((r) => `${r.t} ${r.n}`), matches: rows.every((r, i) => r.h === batch.expected[i]) });
  });

  app.get('/api/categories', async (c) => {
    c.header('Cache-Control', publicCache);
    return c.json(await listCategories(c.var.services.db));
  });
  app.get('/api/ingredients', async (c) => {
    c.header('Cache-Control', publicCache);
    return c.json(await usedIngredients(c.var.services.db));
  });
  app.get('/api/foods', async (c) => {
    const q = parse(foodQuery, c.req.query());
    c.header('Cache-Control', publicCache);
    return c.json(await listFoods(c.var.services.db, { ...q, pageSize: 40 }));
  });
  app.get('/api/foods/:slug', async (c) => {
    const food = await getFood(c.var.services.db, c.req.param('slug'));
    if (!food) throw new HTTPException(404, { message: 'This dish is not in the library.' });
    c.header('Cache-Control', publicCache);
    return c.json(food);
  });

  // The dish list changes rarely, so keep it in memory for a minute.
  let cards: { at: number; items: FoodCard[] } | null = null;
  const recentCards = async (db: Services['db']) => {
    if (!cards || Date.now() - cards.at > 60_000) cards = { at: Date.now(), items: await allCards(db) };
    return cards.items;
  };
  app.get('/api/today', async (c) => {
    const q = parse(todayQuery, c.req.query());
    c.header('Cache-Control', 'no-store');
    const currentMeal = mealAt(now());
    const meal = q.meal ?? currentMeal;
    if (!meal) return c.json<TodayResult>({ meal: null, currentMeal, items: [] });
    const foods = await recentCards(c.var.services.db);
    const bySlug = new Map(foods.map((f) => [f.slug, f]));
    const picks = recommend(foods, {
      meal, maxMinutes: q.maxMinutes, recent: q.recent?.split(',').filter(Boolean).slice(0, 12),
      surprise: q.surprise === '1', count: q.surprise === '1' ? 1 : 3,
    });
    return c.json<TodayResult>({
      meal, currentMeal, items: picks.map((p) => ({ ...bySlug.get(p.slug)!, reasons: p.reasons })),
    });
  });

  // One suggestion for each meal asked for, in the same order.
  app.get('/api/plan', async (c) => {
    const { meals, used } = parse(planQuery, c.req.query());
    c.header('Cache-Control', 'no-store');
    const foods = await recentCards(c.var.services.db);
    const bySlug = new Map(foods.map((f) => [f.slug, f]));
    return c.json(suggestPlan(foods, meals, used).map((slug) => (slug ? bySlug.get(slug)! : null)));
  });
  app.get('/api/shopping', async (c) => {
    const { dishes } = parse(shoppingQuery, c.req.query());
    c.header('Cache-Control', publicCache);
    return c.json(await listDishes(c.var.services.db, dishes));
  });

  app.get('/images/:key/:size', async (c) => {
    const { key, size } = c.req.param();
    if (!isUuid(key) || !['full', 'thumb'].includes(size)) return c.notFound();
    const image = await c.var.services.images.get(`${key}/${size}`);
    if (!image) return c.notFound();
    return new Response(image.body as BodyInit, {
      headers: {
        'Content-Type': image.contentType, 'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  });

  app.route('/api/me', meRoutes);
  app.route('/api/admin', adminRoutes);
  app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404));

  // Facebook and Telegram do not run JavaScript, so the dish name and photo go into the HTML here.
  app.get('/food/:slug', async (c) => {
    const [shell, food] = await Promise.all([
      c.var.services.shell(c.req.raw),
      getPreview(c.var.services.db, c.req.param('slug')).catch(() => undefined),
    ]);
    if (!food) return c.html(shell, food === null ? 404 : 200);
    const origin = new URL(c.req.url).origin;
    const title = [food.nameKm, food.nameEn].filter(Boolean).join(' – ');
    const description = food.descriptionKm || food.descriptionEn || 'រូបមន្តម្ហូបខ្មែរនៅលើ Mhob';
    const image = new URL(food.imageKey ? imageUrl(food.imageKey) : '/share.png', origin).href;
    const tags = [
      `<title>${escapeHtml(title)} | Mhob</title>`,
      `<meta name="description" content="${escapeHtml(description)}">`,
      `<meta property="og:type" content="article">`,
      `<meta property="og:site_name" content="Mhob">`,
      `<meta property="og:title" content="${escapeHtml(title)}">`,
      `<meta property="og:description" content="${escapeHtml(description)}">`,
      `<meta property="og:image" content="${escapeHtml(image)}">`,
      `<meta property="og:url" content="${escapeHtml(origin + c.req.path)}">`,
      `<meta name="twitter:card" content="summary_large_image">`,
    ].join('\n    ');
    c.header('Cache-Control', publicCache);
    // A function keeps "$" in a dish name from being read as a replacement pattern.
    return c.html(shell.replace(/<!--meta-->[\s\S]*<!--\/meta-->/, () => tags));
  });

  app.get('/sitemap.xml', async (c) => {
    const origin = new URL(c.req.url).origin;
    const urls = ['/', '/food', '/today', ...(await allCards(c.var.services.db)).map((f) => `/food/${f.slug}`)];
    c.header('Content-Type', 'application/xml');
    c.header('Cache-Control', 'public, max-age=3600');
    return c.body(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
      urls.map((u) => `<url><loc>${origin}${u}</loc></url>`).join('\n')}\n</urlset>`);
  });

  return app;
}
