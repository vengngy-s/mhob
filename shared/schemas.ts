import { postSite } from './photos';
import { z } from 'zod';
import { MEALS } from './meals';
import { UNIT_KEYS, type Unit } from './units';
import { cleanText } from './text';

const text = (max: number) => z.string().max(max).transform(cleanText);
const optional = (max: number) => text(max).optional().default('');
const eitherName = { message: 'Add a Khmer or English name', path: ['nameEn'] };

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export const STATUSES = ['draft', 'published'] as const;

export const categoryInput = z.object({
  slug: z.string().regex(/^[a-z0-9-]{1,80}$/, 'Use a-z, 0-9 and dashes'),
  nameKm: text(120).pipe(z.string().min(1, 'Required')),
  nameEn: text(120).pipe(z.string().min(1, 'Required')),
  sortOrder: z.number().int().min(0).max(1000).default(0),
});

export const ingredientInput = z
  .object({ nameKm: optional(120), nameEn: optional(120) })
  .refine((v) => v.nameKm || v.nameEn, eitherName);

export const foodInput = z
  .object({
    nameKm: optional(160),
    nameEn: optional(160),
    descriptionKm: optional(2000),
    descriptionEn: optional(2000),
    categorySlug: z.string().min(1, 'Choose a category').max(80),
    mealTypes: z.array(z.enum(MEALS)).max(4).default([]),
    region: optional(120),
    spiciness: z.number().int().min(0).max(3).nullable().default(null),
    tags: z.array(text(60)).max(20).default([]).transform((t) => t.filter(Boolean)),
    status: z.enum(STATUSES).default('draft'),
    isFeatured: z.boolean().default(false),
    isSample: z.boolean().default(false),
    photoLink: optional(500).refine((v) => !v || postSite(v), 'Use the https link of a post on Facebook, Instagram, TikTok or YouTube'),
    photoLinkBy: optional(120),
  })
  .refine((v) => v.nameKm || v.nameEn, eitherName);

export const recipeIngredientInput = z
  .object({
    ingredientKm: optional(120),
    ingredientEn: optional(120),
    quantity: z.number().positive().max(100000).nullable().default(null),
    unit: z.enum(UNIT_KEYS as [Unit, ...Unit[]]).nullable().default(null),
    noteKm: optional(200),
    noteEn: optional(200),
    substituteKm: optional(200),
    substituteEn: optional(200),
  })
  .refine((v) => v.ingredientKm || v.ingredientEn, { message: 'Add an ingredient name', path: ['ingredientEn'] });

export const stepInput = z
  .object({ textKm: optional(2000), textEn: optional(2000) })
  .refine((v) => v.textKm || v.textEn, { message: 'Write this step', path: ['textEn'] });

export const recipeInput = z.object({
  nameKm: optional(160),
  nameEn: optional(160),
  prepMinutes: z.number().int().min(0).max(2880),
  cookMinutes: z.number().int().min(0).max(2880),
  servings: z.number().int().min(1).max(100),
  difficulty: z.enum(DIFFICULTIES).default('easy'),
  tipsKm: optional(2000),
  tipsEn: optional(2000),
  source: optional(300),
  status: z.enum(STATUSES).default('draft'),
  isDefault: z.boolean().default(false),
  ingredients: z.array(recipeIngredientInput).max(60),
  steps: z.array(stepInput).max(60),
});

/** One dish with one recipe, as produced by the import and the sample data. */
export const importRecordInput = z.object({
  rowRef: z.string().max(120),
  food: foodInput,
  category: categoryInput.pick({ slug: true, nameKm: true, nameEn: true }),
  recipe: recipeInput.nullable(),
});

export type FoodInput = z.input<typeof foodInput>;
export type RecipeInput = z.input<typeof recipeInput>;
export type CategoryInput = z.input<typeof categoryInput>;
export type ImportRecordInput = z.input<typeof importRecordInput>;
export type ImportRecord = z.output<typeof importRecordInput>;

/** What a published recipe must have. Anything missing keeps it a draft. */
export function missingForPublish(record: Pick<ImportRecord, 'food' | 'recipe'>): string[] {
  const missing: string[] = [];
  if (!record.food.nameKm) missing.push('Khmer name');
  if (!record.food.nameEn) missing.push('English name');
  if (!record.food.mealTypes.length) missing.push('meal types');
  if (!record.recipe) missing.push('recipe');
  else missing.push(...missingInRecipe(record.recipe));
  return missing;
}

export function missingInRecipe(r: Pick<z.output<typeof recipeInput>, 'ingredients' | 'steps' | 'prepMinutes' | 'cookMinutes'>): string[] {
  const missing: string[] = [];
  if (!r.ingredients.length) missing.push('ingredients');
  if (!r.steps.length) missing.push('cooking steps');
  if (r.prepMinutes + r.cookMinutes === 0) missing.push('cooking time');
  return missing;
}
