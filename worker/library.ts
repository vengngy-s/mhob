import { and, asc, desc, eq, inArray, sql, type SQL } from 'drizzle-orm';
import * as s from './db/schema';
import type { Db } from './services';
import { normalizeText } from '../shared/text';
import type { Meal } from '../shared/meals';
import type { ListDish } from '../shared/shopping';
import { imageUrl, type Category, type FoodCard, type FoodDetail, type FoodList, type IngredientOption, type Rating, type Recipe } from '../shared/types';

/* A dish is public when it is published and has at least one published recipe.
   Raw table names are used because drizzle drops them in single-table selects. */
const mainMinutes = sql<number>`(select r.prep_minutes + r.cook_minutes from recipes r
  where r.food_id = foods.id and r.status = 'published' order by r.is_default desc, r.created_at limit 1)`;
const mainImage = sql<string | null>`(select i.key from food_images i
  where i.food_id = foods.id order by i.is_main desc, i.created_at limit 1)`;
/** Average of all ratings to one decimal, or null when nobody has rated the dish. */
const averageStars = sql<string | null>`(select round(avg(x.stars), 1) from ratings x where x.food_id = foods.id)`;
const ratingCount = sql<string>`(select count(*) from ratings x where x.food_id = foods.id)`;
export const isPublic = sql`foods.status = 'published' and exists
  (select 1 from recipes r where r.food_id = foods.id and r.status = 'published')`;

const cardColumns = {
  slug: s.foods.slug, nameKm: s.foods.nameKm, nameEn: s.foods.nameEn, category: s.foodCategories.slug,
  mealTypes: s.foods.mealTypes, totalMinutes: mainMinutes, isFeatured: s.foods.isFeatured,
  isSample: s.foods.isSample, imageKey: mainImage, stars: averageStars, ratings: ratingCount,
};
type CardRow = Omit<FoodCard, 'image' | 'stars' | 'ratings'> & { imageKey: string | null; stars: string | null; ratings: string };
const toRating = (row: { stars: string | null; ratings: string }): Rating =>
  ({ stars: row.stars === null ? null : Number(row.stars), ratings: Number(row.ratings) });
const toCard = ({ imageKey, ...row }: CardRow): FoodCard => ({
  slug: row.slug, nameKm: row.nameKm, nameEn: row.nameEn, category: row.category, mealTypes: row.mealTypes,
  totalMinutes: Number(row.totalMinutes), isFeatured: row.isFeatured, isSample: row.isSample,
  image: imageKey ? imageUrl(imageKey, 'thumb') : null, ...toRating(row),
});

export interface FoodQuery {
  q?: string; category?: string; meal?: Meal; ingredient?: string; maxMinutes?: number; page: number; pageSize: number;
}

export async function listFoods(db: Db, f: FoodQuery): Promise<FoodList> {
  const where: SQL[] = [isPublic];
  if (f.q) {
    for (const term of normalizeText(f.q).split(' ').filter(Boolean).slice(0, 6)) {
      where.push(sql`foods.search_text like ${`%${term.replace(/[\\%_]/g, '\\$&')}%`}`);
    }
  }
  if (f.category) where.push(eq(s.foodCategories.slug, f.category));
  if (f.meal) where.push(sql`foods.meal_types @> array[${f.meal}]::text[]`);
  if (f.maxMinutes) where.push(sql`${mainMinutes} <= ${f.maxMinutes}`);
  if (f.ingredient) {
    where.push(sql`exists (select 1 from recipe_ingredients ri join recipes r on r.id = ri.recipe_id
      where r.food_id = foods.id and r.status = 'published' and ri.ingredient_id = ${f.ingredient}::uuid)`);
  }
  const rows = await db.select({ ...cardColumns, total: sql<number>`count(*) over()` })
    .from(s.foods).innerJoin(s.foodCategories, eq(s.foods.categoryId, s.foodCategories.id))
    .where(and(...where))
    .orderBy(desc(s.foods.isFeatured), desc(s.foods.createdAt), asc(s.foods.slug))
    .limit(f.pageSize).offset((f.page - 1) * f.pageSize);
  return { items: rows.map(toCard), total: Number(rows[0]?.total ?? 0), page: f.page, pageSize: f.pageSize };
}

export async function allCards(db: Db): Promise<FoodCard[]> {
  return (await listFoods(db, { page: 1, pageSize: 2000 })).items;
}

export async function listCategories(db: Db): Promise<Category[]> {
  const rows = await db.select({
    slug: s.foodCategories.slug, nameKm: s.foodCategories.nameKm, nameEn: s.foodCategories.nameEn,
    count: sql<number>`(select count(*) from foods where foods.category_id = food_categories.id and ${isPublic})`,
  }).from(s.foodCategories).orderBy(asc(s.foodCategories.sortOrder), asc(s.foodCategories.nameEn));
  return rows.map((r) => ({ ...r, count: Number(r.count) }));
}

export async function usedIngredients(db: Db): Promise<IngredientOption[]> {
  return db.select({ id: s.ingredients.id, nameKm: s.ingredients.nameKm, nameEn: s.ingredients.nameEn })
    .from(s.ingredients)
    .where(sql`exists (select 1 from recipe_ingredients ri join recipes r on r.id = ri.recipe_id
      join foods on foods.id = r.food_id where ri.ingredient_id = ingredients.id and r.status = 'published' and foods.status = 'published')`)
    .orderBy(asc(s.ingredients.nameEn));
}

export async function loadRecipes(db: Db, foodId: string, publishedOnly: boolean): Promise<Recipe[]> {
  const rows = await db.select().from(s.recipes)
    .where(and(eq(s.recipes.foodId, foodId), publishedOnly ? eq(s.recipes.status, 'published') : undefined))
    .orderBy(desc(s.recipes.isDefault), asc(s.recipes.createdAt));
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const [ingredients, steps] = await Promise.all([
    db.select({ line: s.recipeIngredients, ingredientKm: s.ingredients.nameKm, ingredientEn: s.ingredients.nameEn })
      .from(s.recipeIngredients).innerJoin(s.ingredients, eq(s.ingredients.id, s.recipeIngredients.ingredientId))
      .where(inArray(s.recipeIngredients.recipeId, ids)).orderBy(asc(s.recipeIngredients.position)),
    db.select().from(s.cookingSteps).where(inArray(s.cookingSteps.recipeId, ids)).orderBy(asc(s.cookingSteps.position)),
  ]);
  return rows.map((r) => ({
    id: r.id, nameKm: r.nameKm, nameEn: r.nameEn, prepMinutes: r.prepMinutes, cookMinutes: r.cookMinutes,
    servings: r.servings, difficulty: r.difficulty, tipsKm: r.tipsKm, tipsEn: r.tipsEn, source: r.source,
    status: r.status, isDefault: r.isDefault,
    ingredients: ingredients.filter((i) => i.line.recipeId === r.id).map(({ line, ingredientKm, ingredientEn }) => ({
      ingredientKm, ingredientEn, quantity: line.quantity, unit: line.unit, noteKm: line.noteKm, noteEn: line.noteEn,
      substituteKm: line.substituteKm, substituteEn: line.substituteEn,
    })),
    steps: steps.filter((x) => x.recipeId === r.id).map(({ textKm, textEn }) => ({ textKm, textEn })),
  }));
}

export async function getFood(db: Db, slug: string): Promise<FoodDetail | null> {
  const [row] = await db.select({ food: s.foods, category: s.foodCategories, stars: averageStars, ratings: ratingCount }).from(s.foods)
    .innerJoin(s.foodCategories, eq(s.foods.categoryId, s.foodCategories.id))
    .where(and(eq(s.foods.slug, slug), isPublic));
  if (!row) return null;
  const { food, category } = row;
  const [images, recipes, related] = await Promise.all([
    db.select().from(s.foodImages).where(eq(s.foodImages.foodId, food.id)).orderBy(desc(s.foodImages.isMain), asc(s.foodImages.createdAt)),
    loadRecipes(db, food.id, true),
    // Same category first, then dishes for the same meals.
    db.select(cardColumns).from(s.foods).innerJoin(s.foodCategories, eq(s.foods.categoryId, s.foodCategories.id))
      .where(and(isPublic, sql`foods.id <> ${food.id}::uuid`))
      .orderBy(sql`(foods.category_id = ${food.categoryId}::uuid) desc`,
        sql`(foods.meal_types && (select f2.meal_types from foods f2 where f2.id = ${food.id}::uuid)) desc`, asc(s.foods.slug))
      .limit(4),
  ]);
  return {
    slug: food.slug, nameKm: food.nameKm, nameEn: food.nameEn, descriptionKm: food.descriptionKm, descriptionEn: food.descriptionEn,
    category: { slug: category.slug, nameKm: category.nameKm, nameEn: category.nameEn },
    mealTypes: food.mealTypes, region: food.region, spiciness: food.spiciness, tags: food.tags, isSample: food.isSample,
    photoLink: food.photoLink, photoLinkBy: food.photoLinkBy,
    images: images.map(({ id, key, altText, credit, isMain }) => ({ id, key, altText, credit, isMain })),
    recipes, related: related.map(toCard), ...toRating(row),
  };
}

export async function getRating(db: Db, foodId: string): Promise<Rating> {
  const [row] = await db.select({ stars: averageStars, ratings: ratingCount }).from(s.foods).where(eq(s.foods.id, foodId));
  return row ? toRating(row) : { stars: null, ratings: 0 };
}

/** Dishes this visitor saved, newest first. */
export async function savedCards(db: Db, userId: string): Promise<FoodCard[]> {
  const rows = await db.select(cardColumns).from(s.foods)
    .innerJoin(s.foodCategories, eq(s.foods.categoryId, s.foodCategories.id))
    .innerJoin(s.favorites, eq(s.favorites.foodId, s.foods.id))
    .where(and(eq(s.favorites.userId, userId), isPublic)).orderBy(desc(s.favorites.createdAt), asc(s.foods.slug));
  return rows.map(toCard);
}

/** The main recipe of each dish, ready for the shopping list. Dishes that are no longer public are left out. */
export async function listDishes(db: Db, slugs: string[]): Promise<ListDish[]> {
  if (!slugs.length) return [];
  const mainRecipe = sql<string>`(select r.id from recipes r where r.food_id = foods.id and r.status = 'published' order by r.is_default desc, r.created_at limit 1)`;
  const foods = await db.select({ slug: s.foods.slug, nameKm: s.foods.nameKm, nameEn: s.foods.nameEn, category: s.foodCategories.slug, imageKey: mainImage, recipe: mainRecipe })
    .from(s.foods).innerJoin(s.foodCategories, eq(s.foods.categoryId, s.foodCategories.id)).where(and(inArray(s.foods.slug, slugs), isPublic));
  if (!foods.length) return [];
  const ids = foods.map((f) => f.recipe);
  const [recipes, lines] = await Promise.all([
    db.select({ id: s.recipes.id, servings: s.recipes.servings }).from(s.recipes).where(inArray(s.recipes.id, ids)),
    db.select({ recipe: s.recipeIngredients.recipeId, km: s.ingredients.nameKm, en: s.ingredients.nameEn, quantity: s.recipeIngredients.quantity, unit: s.recipeIngredients.unit })
      .from(s.recipeIngredients).innerJoin(s.ingredients, eq(s.ingredients.id, s.recipeIngredients.ingredientId))
      .where(inArray(s.recipeIngredients.recipeId, ids)).orderBy(asc(s.recipeIngredients.position)),
  ]);
  const servings = new Map(recipes.map((r) => [r.id, r.servings]));
  return foods.map(({ imageKey, ...f }) => ({
    ...f, image: imageKey ? imageUrl(imageKey, 'thumb') : null, base: servings.get(f.recipe)!, servings: servings.get(f.recipe)!,
    ingredients: lines.filter((l) => l.recipe === f.recipe).map(({ recipe: _, ...l }) => l),
  })).sort((a, b) => slugs.indexOf(a.slug) - slugs.indexOf(b.slug));
}

/** Just enough for a link preview. */
export async function getPreview(db: Db, slug: string) {
  const [row] = await db.select({
    nameKm: s.foods.nameKm, nameEn: s.foods.nameEn, descriptionKm: s.foods.descriptionKm,
    descriptionEn: s.foods.descriptionEn, imageKey: mainImage,
  }).from(s.foods).where(and(eq(s.foods.slug, slug), isPublic));
  return row ?? null;
}
