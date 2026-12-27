import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { and, asc, desc, eq, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import * as s from './db/schema';
import { isUuid, parse, type AppEnv } from './http';
import { atomic, type Db } from './services';
import { createRecipeQueries, foodValues, importRecord, loadLibrary, uniqueSlug, updateRecipe } from './content';
import { loadRecipes } from './library';
import { compareKey } from '../shared/text';
import {
  categoryInput, foodInput, importRecordInput, ingredientInput, missingInRecipe, recipeInput,
} from '../shared/schemas';

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

const notFound = (what: string) => new HTTPException(404, { message: `${what} was not found. It may have been deleted.` });

function uuidParam(value: string): string {
  if (!isUuid(value)) throw new HTTPException(404, { message: 'Not found' });
  return value;
}

/** Trust the file's first bytes, not the type the browser claims. */
export function imageType(data: ArrayBuffer): string | null {
  const b = new Uint8Array(data.slice(0, 12));
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && ascii(1, 4) === 'PNG') return 'image/png';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  return null;
}

async function findFood(db: Db, id: string) {
  const [food] = await db.select().from(s.foods).where(eq(s.foods.id, uuidParam(id)));
  if (!food) throw notFound('This dish');
  return food;
}

async function categoryId(db: Db, slug: string) {
  const [row] = await db.select({ id: s.foodCategories.id }).from(s.foodCategories).where(eq(s.foodCategories.slug, slug));
  if (!row) throw new HTTPException(400, { message: 'That category does not exist. Choose another one.' });
  return row.id;
}

const log = (db: Db, actor: string, action: string, target: string) => db.insert(s.auditLogs).values({ actor, action, target });
const nameOf = (v: { nameKm: string; nameEn: string }) => v.nameEn || v.nameKm;

export const adminRoutes = new Hono<AppEnv>();

adminRoutes.use('*', async (c, next) => {
  c.header('Cache-Control', 'no-store');
  if (c.req.method !== 'GET') {
    // Another website must not be able to use an admin's cookies.
    if (c.req.header('origin') !== new URL(c.req.url).origin) {
      throw new HTTPException(403, { message: 'This request did not come from Mhob.' });
    }
  }
  const admin = await c.var.services.admin(c.req.raw);
  if (!admin) throw new HTTPException(401, { message: 'Sign in with an admin account.' });
  c.set('admin', admin);
  await next();
});

adminRoutes.get('/me', (c) => c.json(c.var.admin));

/* Foods */

adminRoutes.get('/foods', async (c) => c.json(await c.var.services.db.select({
  id: s.foods.id, slug: s.foods.slug, nameKm: s.foods.nameKm, nameEn: s.foods.nameEn, status: s.foods.status,
  isSample: s.foods.isSample, isFeatured: s.foods.isFeatured, updatedAt: s.foods.updatedAt, category: s.foodCategories.slug,
  recipes: sql<number>`(select count(*)::int from recipes r where r.food_id = foods.id)`,
  images: sql<number>`(select count(*)::int from food_images i where i.food_id = foods.id)`,
}).from(s.foods).innerJoin(s.foodCategories, eq(s.foods.categoryId, s.foodCategories.id)).orderBy(desc(s.foods.updatedAt), asc(s.foods.slug))));

adminRoutes.get('/foods/:id', async (c) => {
  const { db } = c.var.services;
  const food = await findFood(db, c.req.param('id'));
  const [[category], images, recipes] = await Promise.all([
    db.select({ slug: s.foodCategories.slug }).from(s.foodCategories).where(eq(s.foodCategories.id, food.categoryId)),
    db.select().from(s.foodImages).where(eq(s.foodImages.foodId, food.id)).orderBy(desc(s.foodImages.isMain), asc(s.foodImages.createdAt)),
    loadRecipes(db, food.id, false),
  ]);
  return c.json({ ...food, categorySlug: category.slug, images, recipes });
});

adminRoutes.post('/foods', async (c) => {
  const { db } = c.var.services;
  const input = parse(foodInput, await c.req.json());
  const id = crypto.randomUUID();
  const taken = await db.select({ slug: s.foods.slug }).from(s.foods);
  const slug = uniqueSlug(input.nameEn, id, new Set(taken.map((t) => t.slug)));
  await atomic(db, [
    db.insert(s.foods).values({ id, slug, ...foodValues(input, await categoryId(db, input.categorySlug)) }),
    log(db, c.var.admin.email, 'food.create', nameOf(input)),
  ]);
  return c.json({ id, slug }, 201);
});

adminRoutes.put('/foods/:id', async (c) => {
  const { db } = c.var.services;
  const food = await findFood(db, c.req.param('id'));
  const input = parse(foodInput, await c.req.json());
  // The slug stays the same, so links people already shared keep working.
  await atomic(db, [
    db.update(s.foods).set(foodValues(input, await categoryId(db, input.categorySlug))).where(eq(s.foods.id, food.id)),
    log(db, c.var.admin.email, 'food.update', nameOf(input)),
  ]);
  return c.json({ id: food.id, slug: food.slug });
});

adminRoutes.delete('/foods/:id', async (c) => {
  const { db, images } = c.var.services;
  const food = await findFood(db, c.req.param('id'));
  const keys = await db.select({ key: s.foodImages.key }).from(s.foodImages).where(eq(s.foodImages.foodId, food.id));
  await atomic(db, [db.delete(s.foods).where(eq(s.foods.id, food.id)), log(db, c.var.admin.email, 'food.delete', nameOf(food))]);
  if (keys.length) await images.delete(keys.flatMap(({ key }) => [`${key}/full`, `${key}/thumb`]));
  return c.json({ ok: true });
});

/* Recipes */

function checkRecipe(input: z.output<typeof recipeInput>) {
  const missing = missingInRecipe(input);
  if (input.status === 'published' && missing.length) {
    throw new HTTPException(400, { message: `Add ${missing.join(', ')} before publishing, or save it as a draft.` });
  }
  return input;
}

adminRoutes.post('/foods/:id/recipes', async (c) => {
  const { db } = c.var.services;
  const food = await findFood(db, c.req.param('id'));
  const input = checkRecipe(parse(recipeInput, await c.req.json()));
  const [other] = await db.select({ id: s.recipes.id }).from(s.recipes).where(eq(s.recipes.foodId, food.id)).limit(1);
  const id = crypto.randomUUID();
  await atomic(db, [
    ...(await createRecipeQueries(db, food.id, { ...input, isDefault: input.isDefault || !other }, id)),
    log(db, c.var.admin.email, 'recipe.create', nameOf(food)),
  ]);
  return c.json({ id }, 201);
});

async function findRecipe(db: Db, id: string) {
  const [row] = await db.select({ recipe: s.recipes, food: s.foods }).from(s.recipes)
    .innerJoin(s.foods, eq(s.foods.id, s.recipes.foodId)).where(eq(s.recipes.id, uuidParam(id)));
  if (!row) throw notFound('This recipe');
  return row;
}

adminRoutes.put('/recipes/:id', async (c) => {
  const { db } = c.var.services;
  const { recipe, food } = await findRecipe(db, c.req.param('id'));
  await updateRecipe(db, recipe, checkRecipe(parse(recipeInput, await c.req.json())));
  await log(db, c.var.admin.email, 'recipe.update', nameOf(food));
  return c.json({ id: recipe.id });
});

adminRoutes.delete('/recipes/:id', async (c) => {
  const { db } = c.var.services;
  const { recipe, food } = await findRecipe(db, c.req.param('id'));
  await atomic(db, [db.delete(s.recipes).where(eq(s.recipes.id, recipe.id)), log(db, c.var.admin.email, 'recipe.delete', nameOf(food))]);
  return c.json({ ok: true });
});

/* Images */

adminRoutes.post('/foods/:id/images', async (c) => {
  const { db, images } = c.var.services;
  const food = await findFood(db, c.req.param('id'));
  if (Number(c.req.header('content-length') ?? 0) > MAX_IMAGE_BYTES * 2) {
    throw new HTTPException(413, { message: 'This photo is too large. Use one under 3 MB.' });
  }
  const form = await c.req.formData();
  const files: Record<string, { data: ArrayBuffer; type: string }> = {};
  for (const size of ['full', 'thumb'] as const) {
    const file = form.get(size) as unknown;
    if (!(file instanceof Blob)) throw new HTTPException(400, { message: 'Choose a photo to upload.' });
    if (file.size > MAX_IMAGE_BYTES) throw new HTTPException(413, { message: 'This photo is too large. Use one under 3 MB.' });
    const data = await file.arrayBuffer();
    const type = imageType(data);
    if (!type) throw new HTTPException(400, { message: 'This file is not a JPEG, PNG or WebP photo.' });
    files[size] = { data, type };
  }
  const text = (name: string) => String(form.get(name) ?? '').trim().slice(0, 300);
  const key = crypto.randomUUID();
  const [existing] = await db.select({ id: s.foodImages.id }).from(s.foodImages).where(eq(s.foodImages.foodId, food.id)).limit(1);
  await Promise.all(Object.entries(files).map(([size, f]) => images.put(`${key}/${size}`, f.data, f.type)));
  try {
    await atomic(db, [
      db.insert(s.foodImages).values({ foodId: food.id, key, altText: text('altText'), credit: text('credit'), isMain: !existing }),
      log(db, c.var.admin.email, 'image.create', nameOf(food)),
    ]);
  } catch (e) {
    await images.delete([`${key}/full`, `${key}/thumb`]);
    throw e;
  }
  return c.json({ key }, 201);
});

async function findImage(db: Db, id: string) {
  const [image] = await db.select().from(s.foodImages).where(eq(s.foodImages.id, uuidParam(id)));
  if (!image) throw notFound('This photo');
  return image;
}

adminRoutes.post('/images/:id/main', async (c) => {
  const { db } = c.var.services;
  const image = await findImage(db, c.req.param('id'));
  await atomic(db, [
    db.update(s.foodImages).set({ isMain: false }).where(eq(s.foodImages.foodId, image.foodId)),
    db.update(s.foodImages).set({ isMain: true }).where(eq(s.foodImages.id, image.id)),
  ]);
  return c.json({ ok: true });
});

adminRoutes.delete('/images/:id', async (c) => {
  const { db, images } = c.var.services;
  const image = await findImage(db, c.req.param('id'));
  await atomic(db, [db.delete(s.foodImages).where(eq(s.foodImages.id, image.id)), log(db, c.var.admin.email, 'image.delete', image.key)]);
  await images.delete([`${image.key}/full`, `${image.key}/thumb`]);
  return c.json({ ok: true });
});

/* Categories and ingredients */

adminRoutes.get('/categories', async (c) => c.json(await c.var.services.db.select({
  id: s.foodCategories.id, slug: s.foodCategories.slug, nameKm: s.foodCategories.nameKm, nameEn: s.foodCategories.nameEn,
  sortOrder: s.foodCategories.sortOrder, uses: sql<number>`(select count(*)::int from foods f where f.category_id = food_categories.id)`,
}).from(s.foodCategories).orderBy(asc(s.foodCategories.sortOrder), asc(s.foodCategories.nameEn))));

adminRoutes.post('/categories', async (c) => {
  const { db } = c.var.services;
  const input = parse(categoryInput, await c.req.json());
  const rows = await db.insert(s.foodCategories).values(input).onConflictDoNothing().returning({ id: s.foodCategories.id });
  if (!rows.length) throw new HTTPException(409, { message: 'A category with this code already exists.' });
  await log(db, c.var.admin.email, 'category.create', input.nameEn);
  return c.json(rows[0], 201);
});

adminRoutes.put('/categories/:id', async (c) => {
  const { db } = c.var.services;
  const { nameKm, nameEn, sortOrder } = parse(categoryInput, await c.req.json());
  await db.update(s.foodCategories).set({ nameKm, nameEn, sortOrder, updatedAt: new Date() }).where(eq(s.foodCategories.id, uuidParam(c.req.param('id'))));
  await log(db, c.var.admin.email, 'category.update', nameEn);
  return c.json({ ok: true });
});

adminRoutes.delete('/categories/:id', async (c) => {
  const { db } = c.var.services;
  const id = uuidParam(c.req.param('id'));
  const rows = await db.delete(s.foodCategories)
    .where(and(eq(s.foodCategories.id, id), sql`not exists (select 1 from foods f where f.category_id = ${id}::uuid)`))
    .returning({ nameEn: s.foodCategories.nameEn });
  if (!rows.length) throw new HTTPException(409, { message: 'Move its dishes to another category first.' });
  await log(db, c.var.admin.email, 'category.delete', rows[0].nameEn);
  return c.json({ ok: true });
});

adminRoutes.get('/ingredients', async (c) => c.json(await c.var.services.db.select({
  id: s.ingredients.id, nameKm: s.ingredients.nameKm, nameEn: s.ingredients.nameEn,
  uses: sql<number>`(select count(*)::int from recipe_ingredients ri where ri.ingredient_id = ingredients.id)`,
}).from(s.ingredients).orderBy(asc(s.ingredients.nameEn), asc(s.ingredients.nameKm))));

adminRoutes.put('/ingredients/:id', async (c) => {
  const { db } = c.var.services;
  const id = uuidParam(c.req.param('id'));
  const input = parse(ingredientInput, await c.req.json());
  const key = compareKey(input.nameEn || input.nameKm);
  const [clash] = await db.select({ id: s.ingredients.id }).from(s.ingredients).where(and(eq(s.ingredients.key, key), sql`ingredients.id <> ${id}::uuid`));
  if (clash) throw new HTTPException(409, { message: 'Another ingredient already has this name.' });
  await db.update(s.ingredients).set({ ...input, key, updatedAt: new Date() }).where(eq(s.ingredients.id, id));
  await log(db, c.var.admin.email, 'ingredient.update', nameOf(input));
  return c.json({ ok: true });
});

adminRoutes.delete('/ingredients/:id', async (c) => {
  const { db } = c.var.services;
  const id = uuidParam(c.req.param('id'));
  const rows = await db.delete(s.ingredients)
    .where(and(eq(s.ingredients.id, id), sql`not exists (select 1 from recipe_ingredients ri where ri.ingredient_id = ${id}::uuid)`))
    .returning({ nameKm: s.ingredients.nameKm, nameEn: s.ingredients.nameEn });
  if (!rows.length) throw new HTTPException(409, { message: 'A recipe still uses this ingredient.' });
  await log(db, c.var.admin.email, 'ingredient.delete', nameOf(rows[0]));
  return c.json({ ok: true });
});

/* Imports. The browser reads the file and sends at most 10 records at a time. */

const batchInput = z.object({
  records: z.array(importRecordInput).max(10).default([]),
  invalid: z.array(z.object({ rowRef: z.string().max(120), name: z.string().max(300), message: z.string().max(2000) })).max(100).default([]),
});

adminRoutes.post('/imports/preview', async (c) => {
  const { db } = c.var.services;
  const { records } = parse(batchInput, await c.req.json());
  const lib = await loadLibrary(db);
  const results = [];
  for (const r of records) results.push(await importRecord(db, lib, r, { dryRun: true }));
  return c.json(results);
});

adminRoutes.post('/imports', async (c) => {
  const { db } = c.var.services;
  const { fileName } = parse(z.object({ fileName: z.string().min(1).max(300) }), await c.req.json());
  const id = crypto.randomUUID();
  await atomic(db, [
    db.insert(s.importJobs).values({ id, fileName, createdBy: c.var.admin.email }),
    log(db, c.var.admin.email, 'import.start', fileName),
  ]);
  return c.json({ id }, 201);
});

adminRoutes.post('/imports/:id/records', async (c) => {
  const { db } = c.var.services;
  const jobId = uuidParam(c.req.param('id'));
  const [job] = await db.select({ id: s.importJobs.id }).from(s.importJobs).where(eq(s.importJobs.id, jobId));
  if (!job) throw notFound('This import');
  const { records, invalid } = parse(batchInput, await c.req.json());
  const lib = records.length ? await loadLibrary(db) : { foods: [], recipes: [] };
  const results = [];
  for (const r of records) results.push(await importRecord(db, lib, r));
  const rows = [
    ...results.map((r, i) => ({
      jobId, ...r, payload: r.outcome === 'review' || r.outcome === 'failed' ? records[i] : null,
    })),
    ...invalid.map((r) => ({ jobId, ...r, outcome: 'invalid' as const, payload: null })),
  ];
  if (rows.length) await db.insert(s.importRecords).values(rows);
  return c.json(results);
});

adminRoutes.get('/imports', async (c) => c.json(await c.var.services.db.select({
  id: s.importJobs.id, fileName: s.importJobs.fileName, createdBy: s.importJobs.createdBy, createdAt: s.importJobs.createdAt,
  waiting: sql<number>`(select count(*)::int from import_records r where r.job_id = import_jobs.id and r.outcome in ('review', 'failed') and r.resolved_at is null)`,
  counts: sql<Record<string, number>>`(select coalesce(jsonb_object_agg(x.outcome, x.n), '{}') from
    (select outcome, count(*)::int n from import_records where job_id = import_jobs.id group by outcome) x)`,
}).from(s.importJobs).orderBy(desc(s.importJobs.createdAt)).limit(50)));

adminRoutes.get('/imports/:id', async (c) => c.json(await c.var.services.db.select({
  id: s.importRecords.id, rowRef: s.importRecords.rowRef, name: s.importRecords.name, outcome: s.importRecords.outcome,
  message: s.importRecords.message, resolvedAt: s.importRecords.resolvedAt,
}).from(s.importRecords).where(eq(s.importRecords.jobId, uuidParam(c.req.param('id')))).orderBy(asc(s.importRecords.createdAt), asc(s.importRecords.rowRef))));

adminRoutes.post('/import-records/:id/:decision', async (c) => {
  const { db } = c.var.services;
  const decision = parse(z.enum(['approve', 'discard']), c.req.param('decision'));
  const id = uuidParam(c.req.param('id'));
  // Claim the record first, so a double click cannot import it twice.
  const [row] = await db.update(s.importRecords).set({ resolvedAt: new Date() })
    .where(and(eq(s.importRecords.id, id), isNull(s.importRecords.resolvedAt), sql`payload is not null`)).returning();
  if (!row) throw new HTTPException(409, { message: 'This record was already handled.' });
  if (decision === 'discard') {
    await log(db, c.var.admin.email, 'import.discard', row.name);
    return c.json({ outcome: row.outcome, message: 'Discarded' });
  }
  const result = await importRecord(db, await loadLibrary(db), parse(importRecordInput, row.payload), { approved: true });
  const failed = result.outcome === 'failed';
  await db.update(s.importRecords)
    .set({ outcome: result.outcome, message: result.message, resolvedAt: failed ? null : new Date() })
    .where(eq(s.importRecords.id, id));
  await log(db, c.var.admin.email, 'import.approve', row.name);
  return c.json(result);
});

adminRoutes.get('/activity', async (c) => c.json(
  await c.var.services.db.select().from(s.auditLogs).orderBy(desc(s.auditLogs.createdAt)).limit(100),
));
