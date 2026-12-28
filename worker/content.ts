import { and, eq, inArray, ne } from 'drizzle-orm';
import type { z } from 'zod';
import * as s from './db/schema';
import { atomic, type Db } from './services';
import { buildSearchText, compareKey, slugify, similarity } from '../shared/text';
import {
  missingForPublish, type foodInput, type ImportRecord, type recipeInput,
} from '../shared/schemas';
import type { ImportResult } from '../shared/types';

type Food = z.output<typeof foodInput>;
type RecipeData = z.output<typeof recipeInput>;

export const foodValues = (f: Food, categoryId: string) => ({
  nameKm: f.nameKm, nameEn: f.nameEn, descriptionKm: f.descriptionKm, descriptionEn: f.descriptionEn,
  categoryId, mealTypes: f.mealTypes, region: f.region, spiciness: f.spiciness, tags: f.tags,
  status: f.status, isFeatured: f.isFeatured, isSample: f.isSample,
  photoLink: f.photoLink, photoLinkBy: f.photoLinkBy,
  searchText: buildSearchText([f.nameKm, f.nameEn, ...f.tags]),
  updatedAt: new Date(),
});

export function uniqueSlug(nameEn: string, id: string, taken: Set<string>): string {
  const base = slugify(nameEn) || `dish-${id.slice(0, 8)}`;
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

export async function fingerprint(r: Pick<RecipeData, 'ingredients' | 'steps'>): Promise<string> {
  const content = JSON.stringify([
    r.ingredients.map((i) => [compareKey(i.ingredientEn || i.ingredientKm), i.quantity, i.unit]),
    r.steps.map((x) => compareKey(x.textEn || x.textKm)),
  ]);
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(content));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const ingredientKey = (i: { ingredientEn: string; ingredientKm: string }) => compareKey(i.ingredientEn || i.ingredientKm);

/** Queries that write a recipe's ingredients and steps. Creates unknown ingredients. */
async function detailQueries(db: Db, recipeId: string, r: RecipeData): Promise<any[]> {
  const queries: any[] = [];
  const wanted = new Map<string, { nameKm: string; nameEn: string }>();
  for (const i of r.ingredients) {
    const key = ingredientKey(i);
    if (!wanted.has(key)) wanted.set(key, { nameKm: i.ingredientKm, nameEn: i.ingredientEn });
  }
  const ids = new Map<string, string>();
  if (wanted.size) {
    const known = await db.select().from(s.ingredients).where(inArray(s.ingredients.key, [...wanted.keys()]));
    for (const k of known) {
      ids.set(k.key, k.id);
      // Fill in a missing translation, but never replace an existing one.
      const w = wanted.get(k.key)!;
      if ((!k.nameKm && w.nameKm) || (!k.nameEn && w.nameEn)) {
        queries.push(db.update(s.ingredients)
          .set({ nameKm: k.nameKm || w.nameKm, nameEn: k.nameEn || w.nameEn, updatedAt: new Date() })
          .where(eq(s.ingredients.id, k.id)));
      }
    }
    const fresh = [...wanted].filter(([key]) => !ids.has(key)).map(([key, names]) => ({ id: crypto.randomUUID(), key, ...names }));
    for (const f of fresh) ids.set(f.key, f.id);
    if (fresh.length) queries.push(db.insert(s.ingredients).values(fresh));
    queries.push(db.insert(s.recipeIngredients).values(r.ingredients.map((i, position) => ({
      recipeId, position, ingredientId: ids.get(ingredientKey(i))!, quantity: i.quantity, unit: i.unit,
      noteKm: i.noteKm, noteEn: i.noteEn, substituteKm: i.substituteKm, substituteEn: i.substituteEn,
    }))));
  }
  if (r.steps.length) {
    queries.push(db.insert(s.cookingSteps).values(r.steps.map((x, position) => ({ recipeId, position, ...x }))));
  }
  return queries;
}

const recipeValues = async (r: RecipeData) => ({
  nameKm: r.nameKm, nameEn: r.nameEn, prepMinutes: r.prepMinutes, cookMinutes: r.cookMinutes,
  servings: r.servings, difficulty: r.difficulty, tipsKm: r.tipsKm, tipsEn: r.tipsEn, source: r.source,
  status: r.status, isDefault: r.isDefault, fingerprint: await fingerprint(r), updatedAt: new Date(),
});

export async function createRecipeQueries(db: Db, foodId: string, r: RecipeData, id = crypto.randomUUID()) {
  const queries: any[] = [];
  if (r.isDefault) queries.push(db.update(s.recipes).set({ isDefault: false }).where(eq(s.recipes.foodId, foodId)));
  queries.push(db.insert(s.recipes).values({ id, foodId, ...(await recipeValues(r)) }));
  queries.push(...(await detailQueries(db, id, r)));
  return queries;
}

export async function updateRecipe(db: Db, recipe: { id: string; foodId: string }, r: RecipeData) {
  const queries: any[] = [];
  if (r.isDefault) {
    queries.push(db.update(s.recipes).set({ isDefault: false })
      .where(and(eq(s.recipes.foodId, recipe.foodId), ne(s.recipes.id, recipe.id))));
  }
  queries.push(
    db.update(s.recipes).set(await recipeValues(r)).where(eq(s.recipes.id, recipe.id)),
    db.delete(s.recipeIngredients).where(eq(s.recipeIngredients.recipeId, recipe.id)),
    db.delete(s.cookingSteps).where(eq(s.cookingSteps.recipeId, recipe.id)),
    ...(await detailQueries(db, recipe.id, r)),
  );
  await atomic(db, queries);
}

/* Import */

interface KnownFood { id: string; slug: string; nameKm: string; nameEn: string }
interface KnownRecipe { foodId: string; nameKm: string; nameEn: string; fingerprint: string }
export interface Library { foods: KnownFood[]; recipes: KnownRecipe[] }

export async function loadLibrary(db: Db): Promise<Library> {
  const [foods, recipes] = await Promise.all([
    db.select({ id: s.foods.id, slug: s.foods.slug, nameKm: s.foods.nameKm, nameEn: s.foods.nameEn }).from(s.foods),
    db.select({ foodId: s.recipes.foodId, nameKm: s.recipes.nameKm, nameEn: s.recipes.nameEn, fingerprint: s.recipes.fingerprint }).from(s.recipes),
  ]);
  return { foods, recipes };
}

type Names = { nameKm: string; nameEn: string };
const agrees = (a: string, b: string) => !a || !b || compareKey(a) === compareKey(b);
const shares = (a: string, b: string) => !!a && !!b && compareKey(a) === compareKey(b);
const sameNames = (a: Names, b: Names) => agrees(a.nameKm, b.nameKm) && agrees(a.nameEn, b.nameEn);
const unnamed = (n: Names) => !n.nameKm && !n.nameEn;
/** Two unnamed recipes clash. A named variation next to an unnamed recipe does not. */
const sameRecipeName = (a: Names, b: Names) =>
  (unnamed(a) && unnamed(b)) || shares(a.nameEn, b.nameEn) || shares(a.nameKm, b.nameKm);
const label = (n: Names) => n.nameEn || n.nameKm;

type Plan =
  | { action: 'duplicate'; message: string }
  | { action: 'review'; message: string }
  | { action: 'add'; food: KnownFood | null };

export function planRecord(lib: Library, rec: ImportRecord, print: string, approved: boolean): Plan {
  const same = lib.foods.find((f) =>
    (shares(f.nameEn, rec.food.nameEn) || shares(f.nameKm, rec.food.nameKm)) && sameNames(f, rec.food));
  if (same) {
    const existing = lib.recipes.filter((r) => r.foodId === same.id);
    if (!rec.recipe) return { action: 'duplicate', message: `"${label(same)}" is already in the library` };
    if (existing.some((r) => r.fingerprint === print)) {
      return { action: 'duplicate', message: `"${label(same)}" already has this recipe` };
    }
    if (!approved && existing.some((r) => sameRecipeName(r, rec.recipe!))) {
      return { action: 'review', message: `"${label(same)}" already has a recipe with this name, but the content is different` };
    }
    return { action: 'add', food: same };
  }
  if (!approved) {
    const close = lib.foods.find((f) =>
      shares(f.nameEn, rec.food.nameEn) || shares(f.nameKm, rec.food.nameKm) ||
      similarity(f.nameEn, rec.food.nameEn) >= 0.8 || similarity(f.nameKm, rec.food.nameKm) >= 0.8);
    if (close) return { action: 'review', message: `Looks similar to "${label(close)}"` };
  }
  return { action: 'add', food: null };
}

/**
 * Imports one dish with its recipe. The library passed in is updated, so later
 * records in the same batch are compared with earlier ones.
 */
export async function importRecord(
  db: Db, lib: Library, rec: ImportRecord, opts: { dryRun?: boolean; approved?: boolean } = {},
): Promise<ImportResult> {
  const result = (outcome: ImportResult['outcome'], message = ''): ImportResult =>
    ({ rowRef: rec.rowRef, name: label(rec.food), outcome, message });
  const print = rec.recipe ? await fingerprint(rec.recipe) : '';
  const plan = planRecord(lib, rec, print, !!opts.approved);
  if (plan.action !== 'add') return result(plan.action, plan.message);

  const missing = missingForPublish(rec);
  const status = missing.length ? 'draft' as const : 'published' as const;
  const foodId = plan.food?.id ?? crypto.randomUUID();
  const slug = plan.food?.slug ?? uniqueSlug(rec.food.nameEn, foodId, new Set(lib.foods.map((f) => f.slug)));

  if (!opts.dryRun) {
    try {
      const queries: any[] = [];
      if (!plan.food) {
        const [cat] = await db.select({ id: s.foodCategories.id }).from(s.foodCategories).where(eq(s.foodCategories.slug, rec.category.slug));
        const categoryId = cat?.id ?? crypto.randomUUID();
        if (!cat) queries.push(db.insert(s.foodCategories).values({ id: categoryId, ...rec.category }));
        queries.push(db.insert(s.foods).values({ id: foodId, slug, ...foodValues({ ...rec.food, status }, categoryId) }));
      }
      if (rec.recipe) {
        const isDefault = !lib.recipes.some((r) => r.foodId === foodId);
        queries.push(...(await createRecipeQueries(db, foodId, { ...rec.recipe, status, isDefault })));
      }
      await atomic(db, queries);
    } catch (e) {
      console.error('Import failed', rec.rowRef, e);
      return result('failed', 'Could not be saved. Nothing was changed for this record. Try importing it again.');
    }
  }
  if (!plan.food) lib.foods.push({ id: foodId, slug, nameKm: rec.food.nameKm, nameEn: rec.food.nameEn });
  if (rec.recipe) lib.recipes.push({ foodId, nameKm: rec.recipe.nameKm, nameEn: rec.recipe.nameEn, fingerprint: print });
  if (missing.length) return result('draft', `Missing: ${missing.join(', ')}`);
  return result('imported', plan.food ? `Added as another recipe for "${label(plan.food)}"` : '');
}
