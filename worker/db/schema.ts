import { sql } from 'drizzle-orm';
import {
  boolean, check, doublePrecision, index, integer, jsonb, pgEnum, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid,
} from 'drizzle-orm/pg-core';
import type { Meal } from '../../shared/meals';
import type { Unit } from '../../shared/units';

const created = timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const updated = timestamp('updated_at', { withTimezone: true }).notNull().defaultNow();
const id = uuid('id').primaryKey().defaultRandom();
const words = (name: string) => text(name).notNull().default('');

export const statusEnum = pgEnum('content_status', ['draft', 'published']);
export const difficultyEnum = pgEnum('difficulty', ['easy', 'medium', 'hard']);
export const outcomeEnum = pgEnum('import_outcome', ['imported', 'draft', 'duplicate', 'review', 'invalid', 'failed']);

/* Sign-in (table shapes required by Better Auth) */

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: created,
  updatedAt: updated,
});

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  token: text('token').notNull().unique(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  createdAt: created,
  updatedAt: updated,
}, (t) => [index('session_user_idx').on(t.userId)]);

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
  scope: text('scope'),
  password: text('password'),
  createdAt: created,
  updatedAt: updated,
}, (t) => [index('account_user_idx').on(t.userId)]);

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: created,
  updatedAt: updated,
}, (t) => [index('verification_identifier_idx').on(t.identifier)]);

/* Food library */

export const foodCategories = pgTable('food_categories', {
  id,
  slug: text('slug').notNull().unique(),
  nameKm: text('name_km').notNull(),
  nameEn: text('name_en').notNull(),
  sortOrder: integer('sort_order').notNull().default(100),
  createdAt: created,
  updatedAt: updated,
});

export const foods = pgTable('foods', {
  id,
  slug: text('slug').notNull().unique(),
  nameKm: words('name_km'),
  nameEn: words('name_en'),
  descriptionKm: words('description_km'),
  descriptionEn: words('description_en'),
  categoryId: uuid('category_id').notNull().references(() => foodCategories.id, { onDelete: 'restrict' }),
  mealTypes: text('meal_types').array().$type<Meal[]>().notNull().default(sql`'{}'::text[]`),
  region: words('region'),
  spiciness: integer('spiciness'),
  tags: text('tags').array().notNull().default(sql`'{}'::text[]`),
  status: statusEnum('status').notNull().default('draft'),
  isFeatured: boolean('is_featured').notNull().default(false),
  isSample: boolean('is_sample').notNull().default(false),
  searchText: words('search_text'),
  photoLink: words('photo_link'), // A public post that shows the dish, for dishes without a photo of our own.
  photoLinkBy: words('photo_link_by'),
  createdAt: created,
  updatedAt: updated,
}, (t) => [
  index('foods_category_idx').on(t.categoryId),
  index('foods_status_idx').on(t.status, t.createdAt),
  index('foods_meals_idx').using('gin', t.mealTypes),
  check('foods_has_name', sql`${t.nameKm} <> '' or ${t.nameEn} <> ''`),
  check('foods_spiciness_range', sql`${t.spiciness} between 0 and 3`),
]);

export const foodImages = pgTable('food_images', {
  id,
  foodId: uuid('food_id').notNull().references(() => foods.id, { onDelete: 'cascade' }),
  key: text('key').notNull().unique(),
  altText: words('alt_text'),
  credit: words('credit'),
  isMain: boolean('is_main').notNull().default(false),
  createdAt: created,
}, (t) => [
  index('food_images_food_idx').on(t.foodId),
  uniqueIndex('food_images_one_main').on(t.foodId).where(sql`${t.isMain}`),
]);

/* What signed-in visitors keep. Deleting the user or the dish deletes these too. */

export const favorites = pgTable('favorites', {
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  foodId: uuid('food_id').notNull().references(() => foods.id, { onDelete: 'cascade' }),
  createdAt: created,
}, (t) => [primaryKey({ columns: [t.userId, t.foodId] }), index('favorites_food_idx').on(t.foodId)]);

export const ratings = pgTable('ratings', {
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  foodId: uuid('food_id').notNull().references(() => foods.id, { onDelete: 'cascade' }),
  stars: integer('stars').notNull(),
  createdAt: created,
  updatedAt: updated,
}, (t) => [
  primaryKey({ columns: [t.foodId, t.userId] }), // Dish first, because averages are read far more often.
  index('ratings_user_idx').on(t.userId),
  check('ratings_stars_range', sql`${t.stars} between 1 and 5`),
]);

export const recipes = pgTable('recipes', {
  id,
  foodId: uuid('food_id').notNull().references(() => foods.id, { onDelete: 'cascade' }),
  nameKm: words('name_km'),
  nameEn: words('name_en'),
  prepMinutes: integer('prep_minutes').notNull().default(0),
  cookMinutes: integer('cook_minutes').notNull().default(0),
  servings: integer('servings').notNull().default(1),
  difficulty: difficultyEnum('difficulty').notNull().default('easy'),
  tipsKm: words('tips_km'),
  tipsEn: words('tips_en'),
  source: words('source'),
  status: statusEnum('status').notNull().default('draft'),
  isDefault: boolean('is_default').notNull().default(false),
  /** Hash of the ingredients and steps, for finding exact duplicates. */
  fingerprint: words('fingerprint'),
  createdAt: created,
  updatedAt: updated,
}, (t) => [
  index('recipes_food_idx').on(t.foodId),
  check('recipes_times', sql`${t.prepMinutes} >= 0 and ${t.cookMinutes} >= 0`),
  check('recipes_servings', sql`${t.servings} > 0`),
]);

export const ingredients = pgTable('ingredients', {
  id,
  /** Normalized name, so "Fish sauce" and "fish-sauce" are one ingredient. */
  key: text('key').notNull().unique(),
  nameKm: words('name_km'),
  nameEn: words('name_en'),
  createdAt: created,
  updatedAt: updated,
});

export const recipeIngredients = pgTable('recipe_ingredients', {
  id,
  recipeId: uuid('recipe_id').notNull().references(() => recipes.id, { onDelete: 'cascade' }),
  ingredientId: uuid('ingredient_id').notNull().references(() => ingredients.id, { onDelete: 'restrict' }),
  position: integer('position').notNull(),
  /** Null means "to taste". */
  quantity: doublePrecision('quantity'),
  unit: text('unit').$type<Unit>(),
  noteKm: words('note_km'),
  noteEn: words('note_en'),
  substituteKm: words('substitute_km'),
  substituteEn: words('substitute_en'),
}, (t) => [
  uniqueIndex('recipe_ingredients_position').on(t.recipeId, t.position),
  index('recipe_ingredients_ingredient_idx').on(t.ingredientId),
  check('recipe_ingredients_quantity', sql`${t.quantity} > 0`),
]);

export const cookingSteps = pgTable('cooking_steps', {
  id,
  recipeId: uuid('recipe_id').notNull().references(() => recipes.id, { onDelete: 'cascade' }),
  position: integer('position').notNull(),
  textKm: words('text_km'),
  textEn: words('text_en'),
}, (t) => [uniqueIndex('cooking_steps_position').on(t.recipeId, t.position)]);

/* Imports and history */

export const importJobs = pgTable('import_jobs', {
  id,
  fileName: text('file_name').notNull(),
  createdBy: text('created_by').notNull(),
  createdAt: created,
});

export const importRecords = pgTable('import_records', {
  id,
  jobId: uuid('job_id').notNull().references(() => importJobs.id, { onDelete: 'cascade' }),
  rowRef: text('row_ref').notNull(),
  name: words('name'),
  outcome: outcomeEnum('outcome').notNull(),
  message: words('message'),
  payload: jsonb('payload'),
  resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  createdAt: created,
}, (t) => [index('import_records_job_idx').on(t.jobId, t.outcome)]);

export const auditLogs = pgTable('audit_logs', {
  id,
  actor: text('actor').notNull(),
  action: text('action').notNull(),
  target: words('target'),
  createdAt: created,
}, (t) => [index('audit_logs_created_idx').on(t.createdAt)]);
