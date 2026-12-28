import { amountText, type Unit } from './units';

/** A dish on the shopping list, with a copy of its recipe so the list still works with no signal at the market. */
export interface ListDish {
  slug: string;
  recipe: string;
  nameKm: string;
  nameEn: string;
  category: string;
  image: string | null;
  /** Servings the amounts below are written for. */
  base: number;
  /** Servings the visitor wants to cook. */
  servings: number;
  ingredients: Array<{ km: string; en: string; quantity: number | null; unit: Unit | null }>;
}

export interface Line {
  key: string;
  km: string;
  en: string;
  /** Usually one amount. More when they cannot be added, such as grams and spoons. Empty means "to taste". */
  amounts: Array<{ quantity: number; unit: Unit | null }>;
  /** Recipes that need it. */
  recipes: string[];
  /** Things most kitchens already have. */
  staple: boolean;
}

const FREE = new Set(['water', 'hot water', 'rice washing water']);
const STAPLES = new Set([
  'salt', 'sugar', 'palm sugar', 'black pepper', 'fish sauce', 'soy sauce', 'oyster sauce', 'seasoning sauce',
  'cooking oil', 'salad oil', 'vinegar', 'rice', 'prahok (fermented fish)',
]);

export const lineKey = (i: { km: string; en: string }) => (i.en || i.km).trim().toLowerCase();

const ML_PER_TSP = 5;
const TSP: Partial<Record<Unit, number>> = { tsp: 1, tbsp: 3 };

/** Adds amounts only where that is exact: weights together, volumes and spoons together, and equal units together. */
function total(parts: Array<{ quantity: number; unit: Unit | null }>): Line['amounts'] {
  let grams = 0;
  let ml = 0;
  let spoons = 0;
  const rest = new Map<Unit | null, number>();
  for (const { quantity, unit } of parts) {
    if (unit === 'g' || unit === 'kg') grams += quantity * (unit === 'kg' ? 1000 : 1);
    else if (unit === 'ml' || unit === 'l') ml += quantity * (unit === 'l' ? 1000 : 1);
    else if (unit && TSP[unit]) spoons += quantity * TSP[unit];
    else rest.set(unit, (rest.get(unit) ?? 0) + quantity);
  }
  if (ml && spoons) { ml += spoons * ML_PER_TSP; spoons = 0; }
  const out: Line['amounts'] = [];
  if (grams) out.push(grams >= 1000 ? { quantity: grams / 1000, unit: 'kg' } : { quantity: grams, unit: 'g' });
  if (ml) out.push(ml >= 1000 ? { quantity: ml / 1000, unit: 'l' } : { quantity: ml, unit: 'ml' });
  for (const [unit, quantity] of rest) out.push({ quantity, unit });
  if (spoons) out.push(spoons >= 3 ? { quantity: spoons / 3, unit: 'tbsp' } : { quantity: spoons, unit: 'tsp' });
  return out;
}

/** One line for each ingredient, in the order the recipes list them. Water is left out. */
export function shoppingLines(dishes: ListDish[]): Line[] {
  const found = new Map<string, { km: string; en: string; parts: Line['amounts']; recipes: string[] }>();
  for (const d of dishes) {
    for (const i of d.ingredients) {
      const key = lineKey(i);
      if (!key || FREE.has(key)) continue;
      const line = found.get(key) ?? { km: i.km, en: i.en, parts: [], recipes: [] };
      if (i.quantity) line.parts.push({ quantity: (i.quantity * d.servings) / d.base, unit: i.unit });
      if (!line.recipes.includes(d.recipe)) line.recipes.push(d.recipe);
      found.set(key, line);
    }
  }
  return [...found].map(([key, { km, en, parts, recipes }]) => ({ key, km, en, recipes, amounts: total(parts), staple: STAPLES.has(key) }));
}

export const lineAmount = (line: Line, lang: 'km' | 'en') => line.amounts.map((a) => amountText(a.quantity, a.unit, lang)).join(' + ');
