import { describe, expect, it } from 'vitest';
import { formatQuantity, parseUnit, scaleQuantity } from '../shared/units';
import { mealAt } from '../shared/meals';
import { recommend, type Candidate } from '../shared/recommend';
import { compareKey, normalizeText, similarity, slugify } from '../shared/text';
import { autoMap, buildRecords, matchSheetName, missingColumns, SHEETS, SHEET_NAMES, TEMPLATE_EXAMPLE, type RawSheets } from '../shared/importer';
import { SAMPLE_RECORDS } from '../shared/sample';
import { COOKBOOK_RECORDS } from '../data/cookbook-1';
import { MENU_MAIN_RECORDS } from '../data/menu-mains';
import { MENU_SOUP_RECORDS } from '../data/menu-soups';
import { MENU_SOUR_SOUP_RECORDS } from '../data/menu-sour-soups';
import { MENU_STIR_FRY_RECORDS } from '../data/menu-stir-fries';
import { NIPH_RECORDS } from '../data/niph-2025';
import { importRecordInput, missingForPublish } from '../shared/schemas';

describe('serving sizes', () => {
  it('scales and rounds amounts the way a cook would write them', () => {
    expect(formatQuantity(scaleQuantity(500, 4, 6), 'g')).toBe('750');
    expect(formatQuantity(scaleQuantity(400, 4, 3), 'ml')).toBe('300');
    expect(formatQuantity(scaleQuantity(1.5, 4, 2), 'tbsp')).toBe('¾');
    expect(formatQuantity(scaleQuantity(3, 2, 3), 'piece')).toBe('4½');
    expect(formatQuantity(scaleQuantity(1, 3, 1), 'cup')).toBe('⅓');
    expect(formatQuantity(1.95, 'piece')).toBe('2');
    expect(formatQuantity(1.2, 'kg')).toBe('1.2');
  });
  it('never rounds an ingredient away to nothing', () => {
    expect(formatQuantity(0.05, 'pinch')).toBe('¼');
    expect(formatQuantity(0.4, 'g')).toBe('0.4');
  });
  it('understands units written in different ways', () => {
    expect(parseUnit('Tablespoons')).toBe('tbsp');
    expect(parseUnit('ក្រាម')).toBe('g');
    expect(parseUnit('handful')).toBeNull();
  });
});

describe('meal times in Phnom Penh', () => {
  const at = (time: string) => mealAt(new Date(`2026-12-27T${time}:00+07:00`));
  it('changes at the right hour', () => {
    expect([at('04:59'), at('05:00'), at('09:59'), at('10:00'), at('13:59'), at('14:00'), at('16:59'), at('17:00'), at('21:59'), at('22:00'), at('00:30')])
      .toEqual([null, 'breakfast', 'breakfast', 'lunch', 'lunch', 'snack', 'snack', 'dinner', 'dinner', null, null]);
  });
});

describe('recommendations', () => {
  const food = (slug: string, over: Partial<Candidate> = {}): Candidate =>
    ({ slug, category: slug, mealTypes: ['lunch'], totalMinutes: 30, isFeatured: false, ...over });
  const random = () => 0.5;
  it('only suggests dishes for the meal and within the time limit', () => {
    const picks = recommend([food('a'), food('b', { mealTypes: ['dinner'] }), food('c', { totalMinutes: 90 })], { meal: 'lunch', maxMinutes: 45, random });
    expect(picks.map((p) => p.slug)).toEqual(['a']);
  });
  it('leaves out recent dishes, unless too few would remain', () => {
    const foods = ['a', 'b', 'c', 'd'].map((s) => food(s));
    expect(recommend(foods, { meal: 'lunch', recent: ['a'], random }).map((p) => p.slug)).not.toContain('a');
    expect(recommend(foods, { meal: 'lunch', recent: ['a', 'b', 'c'], random })).toHaveLength(3);
  });
  it('mixes categories', () => {
    const foods = [food('a', { category: 'x', isFeatured: true }), food('b', { category: 'x', isFeatured: true }), food('c', { category: 'y' })];
    expect(recommend(foods, { meal: 'lunch', count: 2, random }).map((p) => p.slug)).toEqual(['a', 'c']);
  });
  it('gives only true reasons', () => {
    const [seen] = recommend([food('a', { totalMinutes: 80 })], { meal: 'lunch', recent: ['a'], random });
    expect(seen.reasons.map((r) => r.code)).toEqual(['meal', 'slow']);
    const [fresh] = recommend([food('b', { totalMinutes: 20 })], { meal: 'lunch', recent: ['a'], random });
    expect(fresh.reasons.map((r) => r.code)).toEqual(['meal', 'quick', 'notRecent']);
  });
});

describe('Khmer text', () => {
  it('ignores invisible word breaks', () => {
    expect(normalizeText('សម្ល\u200Bកកូរ')).toBe(normalizeText('សម្លកកូរ'));
  });
  it('compares names without spaces or punctuation', () => {
    expect(compareKey('Lok Lak')).toBe(compareKey('lok-lak'));
    expect(similarity('Fish amok', 'Fish amoc')).toBeGreaterThan(0.8);
    expect(similarity('Fish amok', 'Beef lok lak')).toBeLessThan(0.5);
    expect(slugify('Nom plae ai (sweet)')).toBe('nom-plae-ai-sweet');
  });
});

const template = (): RawSheets => Object.fromEntries(SHEET_NAMES.map((n) => [n, [SHEETS[n].map((c) => c.key), ...TEMPLATE_EXAMPLE[n].map((r) => [...r])]]));

describe('reading a spreadsheet', () => {
  it('accepts its own template', () => {
    const sheets = template();
    const mapping = autoMap(sheets);
    expect(missingColumns(sheets, mapping)).toEqual([]);
    const [r] = buildRecords(sheets, mapping);
    expect(r.errors).toEqual([]);
    expect(r.missing).toEqual([]);
    expect(r.record.recipe!.ingredients).toHaveLength(2);
    expect(r.record.recipe!.steps[0].textEn).toMatch(/^Wash/);
  });
  it('recognises other column and sheet names', () => {
    expect(matchSheetName('food master.csv')).toBe('Food_Master');
    const map = autoMap({ Recipes: [['Recipe ID', 'Food ID', 'Cooking Time', 'Recipe Name']] }).Recipes!;
    expect(map).toEqual({ recipe_code: 0, food_code: 1, cook_minutes: 2, name_en: 3 });
  });
  it('reports bad values instead of guessing', () => {
    const s = template();
    s.Ingredients![1][3] = 'some';
    s.Ingredients![2][4] = 'handful';
    s.Food_Master![1][6] = 'brunch';
    s.Recipes![1][6] = '';
    const [r] = buildRecords(s, autoMap(s));
    expect(r.errors.join('\n')).toMatch(/some/);
    expect(r.errors.join('\n')).toMatch(/handful/);
    expect(r.errors.join('\n')).toMatch(/brunch/);
    expect(r.errors.join('\n')).toMatch(/servings/);
  });
  it('keeps incomplete dishes as drafts and never fills gaps', () => {
    const s = template();
    delete s.Cooking_Instructions;
    const [r] = buildRecords(s, autoMap(s));
    expect(r.errors).toEqual([]);
    expect(r.missing).toEqual(['cooking steps']);
  });
  it('reports rows that point to a missing dish or recipe', () => {
    const s = template();
    s.Recipes!.push(['R9', 'F999', '', 'Lost', 1, 1, 1, 'easy', '', '', '']);
    s.Ingredients!.push(['R8', '', 'Salt', 1, 'tsp', '', '', '', '']);
    const errors = buildRecords(s, autoMap(s)).flatMap((r) => r.errors).join('\n');
    expect(errors).toMatch(/F999/);
    expect(errors).toMatch(/R8/);
  });
});

describe('added recipes', () => {
  it('are complete, bilingual and credited', () => {
    expect(NIPH_RECORDS).toHaveLength(7);
    expect(MENU_STIR_FRY_RECORDS).toHaveLength(10);
    expect(MENU_SOUP_RECORDS).toHaveLength(8);
    expect(MENU_MAIN_RECORDS).toHaveLength(6);
    expect(MENU_SOUR_SOUP_RECORDS).toHaveLength(6);
    for (const raw of [...NIPH_RECORDS, ...MENU_STIR_FRY_RECORDS, ...MENU_SOUP_RECORDS, ...MENU_MAIN_RECORDS, ...MENU_SOUR_SOUP_RECORDS]) {
      const r = importRecordInput.parse(raw);
      expect(missingForPublish(r)).toEqual([]);
      expect(r.recipe!.source).toMatch(/(NIPH|Daily menu shared by Sean).*hecked by a home cook/);
      for (const x of [...r.recipe!.steps.map((s) => [s.textKm, s.textEn]), ...r.recipe!.ingredients.map((i) => [i.ingredientKm, i.ingredientEn])]) expect(x[0] && x[1]).toBeTruthy();
    }
  });
});

describe('cookbook recipes', () => {
  it('are complete, bilingual, credited and marked as samples until a cook checks them', () => {
    expect(COOKBOOK_RECORDS).toHaveLength(20);
    for (const raw of COOKBOOK_RECORDS) {
      const r = importRecordInput.parse(raw);
      expect(missingForPublish(r)).toEqual([]);
      expect(r.recipe!.source.includes('not yet checked by a cook')).toBe(r.food.isSample);
      expect(r.recipe!.source).toMatch(/Long Saving/);
      for (const x of [...r.recipe!.steps.map((s) => [s.textKm, s.textEn]), ...r.recipe!.ingredients.map((i) => [i.ingredientKm, i.ingredientEn])]) expect(x[0] && x[1]).toBeTruthy();
    }
  });
});

describe('sample data', () => {
  it('is complete, bilingual and credited to the cook who checked it', () => {
    expect(SAMPLE_RECORDS).toHaveLength(20);
    for (const raw of SAMPLE_RECORDS) {
      const r = importRecordInput.parse(raw);
      expect(missingForPublish(r)).toEqual([]);
      expect(r.food.isSample).toBe(false);
      expect(r.recipe!.source).toMatch(/hecked by a home cook/);
      for (const s of r.recipe!.steps) expect(s.textKm && s.textEn).toBeTruthy();
      for (const i of r.recipe!.ingredients) expect(i.ingredientKm && i.ingredientEn).toBeTruthy();
    }
  });
});
