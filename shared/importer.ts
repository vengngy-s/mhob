/**
 * Turns spreadsheet sheets into import records. Runs in the browser, so large
 * files never use the Worker's CPU time.
 */
import { MEALS, type Meal } from './meals';
import { cleanText, compareKey, slugify } from './text';
import { parseUnit } from './units';
import { DIFFICULTIES, importRecordInput, missingForPublish, type ImportRecordInput } from './schemas';

export type Cell = string | number | boolean | Date | null | undefined;
export type SheetName = 'Food_Master' | 'Recipes' | 'Ingredients' | 'Cooking_Instructions' | 'Food_Categories';
export type RawSheets = Partial<Record<SheetName, Cell[][]>>;
/** For each sheet: our column name -> position in the uploaded sheet. */
export type Mapping = Partial<Record<SheetName, Record<string, number>>>;

interface Column { key: string; required?: boolean; aliases?: string[] }

export const SHEETS: Record<SheetName, Column[]> = {
  Food_Master: [
    { key: 'food_code', required: true, aliases: ['food_id', 'id', 'code'] },
    { key: 'name_km', aliases: ['khmer_name', 'khmer_food_name', 'ឈ្មោះម្ហូប', 'ឈ្មោះខ្មែរ'] },
    { key: 'name_en', aliases: ['english_name', 'english_food_name', 'name', 'food_name'] },
    { key: 'description_km', aliases: ['khmer_description'] },
    { key: 'description_en', aliases: ['english_description', 'description'] },
    { key: 'category', required: true, aliases: ['food_category', 'category_code'] },
    { key: 'meal_types', aliases: ['meal_type', 'meals', 'meal'] },
    { key: 'region', aliases: ['origin'] },
    { key: 'spiciness', aliases: ['spiciness_level', 'spicy'] },
    { key: 'tags', aliases: ['food_tags'] },
  ],
  Recipes: [
    { key: 'recipe_code', required: true, aliases: ['recipe_id', 'id', 'code'] },
    { key: 'food_code', required: true, aliases: ['food_id'] },
    { key: 'name_km', aliases: ['khmer_name', 'recipe_name_km'] },
    { key: 'name_en', aliases: ['english_name', 'recipe_name', 'recipe_name_en', 'name'] },
    { key: 'prep_minutes', aliases: ['prep_time', 'preparation_time'] },
    { key: 'cook_minutes', aliases: ['cook_time', 'cooking_time'] },
    { key: 'servings', aliases: ['serving_size', 'serves'] },
    { key: 'difficulty', aliases: ['difficulty_level', 'level'] },
    { key: 'tips_km' },
    { key: 'tips_en', aliases: ['tips', 'cooking_tips'] },
    { key: 'source', aliases: ['credit', 'author'] },
  ],
  Ingredients: [
    { key: 'recipe_code', required: true, aliases: ['recipe_id'] },
    { key: 'ingredient_km', aliases: ['name_km', 'khmer_name'] },
    { key: 'ingredient_en', aliases: ['name_en', 'ingredient', 'name', 'english_name'] },
    { key: 'quantity', aliases: ['amount', 'qty'] },
    { key: 'unit', aliases: ['units'] },
    { key: 'note_km' },
    { key: 'note_en', aliases: ['note', 'notes'] },
    { key: 'substitute_km' },
    { key: 'substitute_en', aliases: ['substitute', 'alternative'] },
  ],
  Cooking_Instructions: [
    { key: 'recipe_code', required: true, aliases: ['recipe_id'] },
    { key: 'step', aliases: ['step_number', 'step_no', 'order', 'no'] },
    { key: 'text_km', aliases: ['instruction_km', 'khmer_instruction'] },
    { key: 'text_en', aliases: ['instruction_en', 'instruction', 'instructions', 'text'] },
  ],
  Food_Categories: [
    { key: 'category', required: true, aliases: ['category_code', 'slug', 'code', 'id'] },
    { key: 'name_km', required: true, aliases: ['khmer_name'] },
    { key: 'name_en', required: true, aliases: ['english_name', 'name'] },
  ],
};
export const SHEET_NAMES = Object.keys(SHEETS) as SheetName[];

export function matchSheetName(raw: string): SheetName | null {
  const key = compareKey(raw.replace(/\.(csv|xlsx)$/i, '').replace(/_/g, ''));
  return SHEET_NAMES.find((n) => key.includes(compareKey(n.replace(/_/g, '')))) ?? null;
}

const headerKey = (v: Cell) => cleanText(String(v ?? '')).toLowerCase().replace(/[\s-]+/g, '_');

export function autoMap(sheets: RawSheets): Mapping {
  const mapping: Mapping = {};
  for (const name of SHEET_NAMES) {
    const rows = sheets[name];
    if (!rows?.length) continue;
    const headers = rows[0].map(headerKey);
    const map: Record<string, number> = {};
    const used = new Set<number>();
    // Exact names first, so an alias never takes a column that belongs elsewhere.
    for (const c of SHEETS[name]) {
      const i = headers.indexOf(c.key);
      if (i !== -1) { map[c.key] = i; used.add(i); }
    }
    for (const c of SHEETS[name]) {
      if (c.key in map) continue;
      const i = headers.findIndex((h, at) => !used.has(at) && c.aliases?.includes(h));
      if (i !== -1) { map[c.key] = i; used.add(i); }
    }
    mapping[name] = map;
  }
  return mapping;
}

export function missingColumns(sheets: RawSheets, mapping: Mapping): string[] {
  const missing: string[] = [];
  if (!sheets.Food_Master?.length) missing.push('Food_Master sheet');
  for (const name of SHEET_NAMES) {
    if (!sheets[name]?.length) continue;
    for (const c of SHEETS[name]) {
      if (c.required && mapping[name]?.[c.key] === undefined) missing.push(`${name}: ${c.key}`);
    }
  }
  return missing;
}

export interface ParsedRecord {
  record: ImportRecordInput;
  /** Problems that stop this record from being imported at all. */
  errors: string[];
  /** Missing information. The record is saved as a draft. */
  missing: string[];
}

type Row = Record<string, string>;

function readRows(sheets: RawSheets, mapping: Mapping, name: SheetName): Row[] {
  const map = mapping[name] ?? {};
  return (sheets[name] ?? [])
    .slice(1)
    .filter((r) => r.some((c) => c !== null && c !== undefined && String(c).trim() !== ''))
    .map((r) => Object.fromEntries(SHEETS[name].map((c) => {
      const cell = map[c.key] === undefined ? '' : r[map[c.key]];
      return [c.key, cleanText(String(cell ?? ''))];
    })));
}

const MEAL_WORDS: Record<string, Meal> = {
  breakfast: 'breakfast', lunch: 'lunch', snack: 'snack', snacks: 'snack', dinner: 'dinner',
  'អាហារពេលព្រឹក': 'breakfast', 'អាហារថ្ងៃត្រង់': 'lunch', 'អាហារសម្រន់': 'snack', 'អាហារពេលល្ងាច': 'dinner',
};

const list = (v: string) => v.split(/[,;|]/).map((s) => s.trim()).filter(Boolean);

function groupBy(rows: Row[], key: string): Map<string, Row[]> {
  const out = new Map<string, Row[]>();
  for (const r of rows) out.set(r[key], [...(out.get(r[key]) ?? []), r]);
  return out;
}

export function buildRecords(sheets: RawSheets, mapping: Mapping): ParsedRecord[] {
  const categories = new Map(readRows(sheets, mapping, 'Food_Categories').map((r) => [slugify(r.category), r]));
  const recipes = readRows(sheets, mapping, 'Recipes');
  const byFood = groupBy(recipes, 'food_code');
  const ingredients = groupBy(readRows(sheets, mapping, 'Ingredients'), 'recipe_code');
  const steps = groupBy(readRows(sheets, mapping, 'Cooking_Instructions'), 'recipe_code');
  const recipeUses = groupBy(recipes, 'recipe_code');
  const foods = readRows(sheets, mapping, 'Food_Master');
  const foodUses = groupBy(foods, 'food_code');
  const out: ParsedRecord[] = [];

  for (const f of foods) {
    const foodErrors: string[] = [];
    if (!f.food_code) foodErrors.push('food_code is empty');
    else if (foodUses.get(f.food_code)!.length > 1) foodErrors.push(`food_code "${f.food_code}" is used more than once`);

    const mealTypes: Meal[] = [];
    for (const m of list(f.meal_types)) {
      const meal = MEAL_WORDS[m.toLowerCase()];
      if (meal) mealTypes.push(meal);
      else foodErrors.push(`Unknown meal type "${m}". Use ${MEALS.join(', ')}`);
    }
    const spiciness = f.spiciness === '' ? null : Number(f.spiciness);
    if (spiciness !== null && ![0, 1, 2, 3].includes(spiciness)) foodErrors.push('spiciness must be 0, 1, 2 or 3');
    const slug = slugify(f.category);
    if (!slug) foodErrors.push('category is empty');
    const cat = categories.get(slug);

    const base = {
      food: {
        nameKm: f.name_km, nameEn: f.name_en, descriptionKm: f.description_km, descriptionEn: f.description_en,
        categorySlug: slug, mealTypes: [...new Set(mealTypes)], region: f.region, spiciness, tags: list(f.tags),
      },
      category: { slug, nameKm: cat?.name_km || f.category, nameEn: cat?.name_en || f.category },
    };

    for (const r of byFood.get(f.food_code) ?? [null]) {
      const errors = [...foodErrors];
      let recipe: ImportRecordInput['recipe'] = null;
      if (r) {
        if (!r.recipe_code) errors.push('recipe_code is empty');
        else if (recipeUses.get(r.recipe_code)!.length > 1) errors.push(`recipe_code "${r.recipe_code}" is used more than once`);
        const whole = (key: string, fallback: number) => {
          if (r[key] === '') return fallback;
          const n = Number(r[key]);
          if (!Number.isFinite(n) || n < 0) { errors.push(`${key} "${r[key]}" is not a number`); return fallback; }
          return Math.round(n);
        };
        const difficulty = (r.difficulty.toLowerCase() || 'easy') as (typeof DIFFICULTIES)[number];
        if (!DIFFICULTIES.includes(difficulty)) errors.push(`difficulty must be ${DIFFICULTIES.join(', ')}`);
        const stepRows = [...(steps.get(r.recipe_code) ?? [])];
        if (stepRows.some((s) => s.step !== '' && !Number.isFinite(Number(s.step)))) errors.push('step must be a number');
        else if (stepRows.every((s) => s.step !== '')) stepRows.sort((a, b) => Number(a.step) - Number(b.step));
        if (r.servings === '') errors.push('servings is empty');
        recipe = {
          nameKm: r.name_km, nameEn: r.name_en,
          prepMinutes: whole('prep_minutes', 0), cookMinutes: whole('cook_minutes', 0), servings: whole('servings', 1),
          difficulty, tipsKm: r.tips_km, tipsEn: r.tips_en, source: r.source,
          ingredients: (ingredients.get(r.recipe_code) ?? []).map((i) => {
            const label = i.ingredient_en || i.ingredient_km;
            const quantity = i.quantity === '' ? null : Number(i.quantity);
            if (quantity !== null && !(quantity > 0)) errors.push(`Quantity "${i.quantity}" for ${label} is not a number above 0`);
            const unit = i.unit === '' ? null : parseUnit(i.unit);
            if (i.unit !== '' && !unit) errors.push(`Unknown unit "${i.unit}" for ${label}`);
            return {
              ingredientKm: i.ingredient_km, ingredientEn: i.ingredient_en, quantity, unit,
              noteKm: i.note_km, noteEn: i.note_en, substituteKm: i.substitute_km, substituteEn: i.substitute_en,
            };
          }),
          steps: stepRows.map((s) => ({ textKm: s.text_km, textEn: s.text_en })),
        };
      }
      const record: ImportRecordInput = { rowRef: r?.recipe_code || f.food_code || '?', ...base, recipe };
      let missing: string[] = [];
      if (!errors.length) {
        const checked = importRecordInput.safeParse(record);
        if (checked.success) missing = missingForPublish(checked.data);
        else errors.push(...checked.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`));
      }
      out.push({ record, errors, missing });
    }
  }

  // Rows that point at nothing would otherwise vanish without a word.
  const orphan = (code: string, message: string) => out.push({
    record: { rowRef: code || '?', food: { nameEn: code || '?', categorySlug: '?' }, category: { slug: 'x', nameKm: '?', nameEn: '?' }, recipe: null },
    errors: [message], missing: [],
  });
  for (const r of recipes) if (!foodUses.has(r.food_code)) orphan(r.recipe_code, `Recipe points to food_code "${r.food_code}", which is not in Food_Master`);
  for (const code of new Set([...ingredients.keys(), ...steps.keys()])) {
    if (!recipeUses.has(code)) orphan(code, `Ingredients or steps use recipe_code "${code}", which is not in Recipes`);
  }
  return out;
}

export const TEMPLATE_EXAMPLE: Record<SheetName, Cell[][]> = {
  Food_Master: [['F001', 'ឆាត្រកួន', 'Stir-fried morning glory', '', 'Replace this example row with your own dish.', 'stir-fried', 'lunch, dinner', '', 0, 'vegetable']],
  Recipes: [['R001', 'F001', '', 'Family version', 10, 5, 4, 'easy', '', '', 'Your name']],
  Ingredients: [
    ['R001', 'ត្រកួន', 'Morning glory', 1, 'bunch', '', '', '', ''],
    ['R001', 'ខ្ទឹមស', 'Garlic', 3, 'clove', 'ចិញ្ច្រាំ', 'chopped', '', ''],
  ],
  Cooking_Instructions: [
    ['R001', 1, 'លាងត្រកួនឱ្យស្អាត រួចកាត់ជាកង់', 'Wash the morning glory and cut it into lengths.'],
    ['R001', 2, 'បំពងខ្ទឹមស រួចឆាត្រកួនដោយភ្លើងខ្លាំង', 'Fry the garlic, then stir-fry the morning glory over high heat.'],
  ],
  Food_Categories: [['stir-fried', 'ម្ហូបឆា', 'Stir-fried dishes']],
};
