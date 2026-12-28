import { describe, expect, it } from 'vitest';
import { amountText, formatQuantity, parseUnit, scaleQuantity } from '../shared/units';
import { lineAmount, shoppingLines, type ListDish } from '../shared/shopping';
import { mealAt } from '../shared/meals';
import { isOver, suggestPlan } from '../shared/plan';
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
import { BOOK_BATCHES } from '../data/book';
import { readArt } from '../src/components/BowlArt';
import { BOOK_ART } from '../src/components/book-art';
import { commonsKey, COMMONS_PHOTOS, FLICKR_PHOTOS, flickrKey, photoCredit } from '../shared/photos';
import { imageUrl } from '../shared/types';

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

describe('shopping list', () => {
  const dish = (recipe: string, servings: number, ingredients: Array<[string, number | null, ListDish['ingredients'][number]['unit']]>): ListDish => ({
    slug: recipe, recipe, nameKm: '', nameEn: recipe, category: '', image: null, base: 4, servings,
    ingredients: ingredients.map(([en, quantity, unit]) => ({ km: '', en, quantity, unit })),
  });
  const amounts = (...dishes: ListDish[]) => Object.fromEntries(shoppingLines(dishes).map((l) => [l.en, lineAmount(l, 'en')]));

  it('adds the same ingredient across dishes, for the servings chosen', () => {
    expect(amounts(dish('a', 8, [['Chicken', 400, 'g'], ['Egg', 2, 'piece']]), dish('b', 4, [['Chicken', 1, 'kg'], ['Egg', 1, 'piece']])))
      .toEqual({ Chicken: '1.8 kg', Egg: '5' });
  });
  it('adds spoons to millilitres, but never spoons to grams', () => {
    expect(amounts(dish('a', 4, [['Fish sauce', 60, 'ml'], ['Sugar', 50, 'g'], ['Pepper', 2, 'tsp']]), dish('b', 4, [['Fish sauce', 3, 'tbsp'], ['Sugar', 2, 'tbsp'], ['Pepper', 1, 'tbsp']])))
      .toEqual({ 'Fish sauce': '105 ml', Sugar: '50 g + 2 tbsp', Pepper: '1⅔ tbsp' });
  });
  it('leaves water out, keeps things without an amount, and marks what is usually at home', () => {
    const lines = shoppingLines([dish('a', 4, [['Water', 1, 'l'], ['Salt', 1, 'tsp'], ['Lime', null, null]])]);
    expect(lines.map((l) => [l.en, l.amounts.length, l.staple])).toEqual([['Salt', 1, true], ['Lime', 0, false]]);
  });
  it('writes one and many correctly', () => {
    expect([amountText(1, 'clove', 'en'), amountText(1.5, 'clove', 'en'), amountText(0.5, 'bunch', 'en'), amountText(12, 'leaf', 'en'), amountText(3, 'piece', 'en')])
      .toEqual(['1 clove', '1½ cloves', '½ bunch', '12 leaves', '3']);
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

describe('weekly meal plan', () => {
  const kinds = ['main', 'soup', 'stir-fried', 'curry', 'snack'];
  const foods: Candidate[] = Array.from({ length: 40 }, (_, i) => ({ slug: `d${i}`, category: kinds[i % 5], mealTypes: i < 4 ? ['breakfast'] : ['lunch', 'dinner'], totalMinutes: 30, isFeatured: false }));
  const kind = (slug: string | null) => foods.find((f) => f.slug === slug)!.category;

  it('never repeats a dish, changes the kind of dish, and keeps snacks out of lunch and dinner', () => {
    const plan = suggestPlan(foods, Array.from({ length: 14 }, (_, i) => (i % 2 ? 'dinner' : 'lunch')), ['d5', 'd6']);
    expect(new Set([...plan, 'd5', 'd6']).size).toBe(16);
    expect(plan.map(kind)).not.toContain('snack');
    plan.slice(1).forEach((slug, i) => expect(kind(slug)).not.toBe(kind(plan[i])));
  });
  it('repeats only when there is nothing else, and leaves a meal empty when nothing suits it', () => {
    const plan = suggestPlan(foods, Array.from({ length: 6 }, () => 'breakfast' as const));
    expect(plan.every(Boolean)).toBe(true);
    expect(new Set(plan).size).toBe(4);
    expect(suggestPlan(foods, ['snack'])).toEqual([null]);
  });
  it('knows which meals have passed', () => {
    expect([isOver('breakfast', 9), isOver('breakfast', 10), isOver('lunch', 21), isOver('dinner', 21), isOver('dinner', 22)]).toEqual([false, true, true, false, true]);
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
  it('are complete, bilingual and credited to the book and the cook who checked them', () => {
    expect(COOKBOOK_RECORDS).toHaveLength(20);
    for (const raw of COOKBOOK_RECORDS) {
      const r = importRecordInput.parse(raw);
      expect(missingForPublish(r)).toEqual([]);
      expect(r.food.isSample).toBe(false);
      expect(r.recipe!.source).toMatch(/Long Saving.*hecked by a home cook/);
      for (const x of [...r.recipe!.steps.map((s) => [s.textKm, s.textEn]), ...r.recipe!.ingredients.map((i) => [i.ingredientKm, i.ingredientEn])]) expect(x[0] && x[1]).toBeTruthy();
    }
  });
});

describe('cookbook batches', () => {
  const all = BOOK_BATCHES.flatMap((b) => b.dishes.map((d) => ({ ...d, checked: b.checked })));
  it('are complete, bilingual, credited, and labelled Sample until they have been reviewed', () => {
    expect(all.length).toBeGreaterThan(0);
    for (const { record, checked } of all) {
      const r = importRecordInput.parse(record);
      expect(missingForPublish(r)).toEqual([]);
      expect(r.food.isSample).toBe(!checked);
      expect(r.recipe!.source).toMatch(checked ? /Long Saving.*reviewed by Sean/ : /Long Saving.*not yet checked by a cook/);
      for (const s of r.recipe!.steps) { expect(s.textKm).toMatch(/[\u1780-\u17ff].*។$/); expect(s.textEn).toMatch(/^[A-Z].*[.]$/); }
    }
  });
  it('have different names and a drawing each', () => {
    const slugs = all.map((d) => slugify(d.record.food.nameEn!));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      const art = readArt(BOOK_ART[slug]);
      expect(['bowl', 'plate', 'leaf', 'glass']).toContain(art.vessel);
      for (const c of [art.base, ...art.bits.map((b) => b[1])]) expect(c).toMatch(/^#[0-9A-F]{6}$/);
      for (const [shape, , n] of art.bits) { expect(['dot', 'slice', 'leaf', 'strip', 'noodle', 'cube', 'ring', 'ball', 'stick', 'fish', 'mound']).toContain(shape); expect(n).toBeGreaterThan(0); }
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

describe('free photos from Wikimedia Commons and Flickr', () => {
  it('uses a small size for cards and the original when it is already small', () => {
    expect(imageUrl('commons:3456:2/2c/Fish_Amok.jpg', 'thumb')).toBe('https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Fish_Amok.jpg/500px-Fish_Amok.jpg');
    expect(imageUrl('commons:640:8/8a/Kor_Ko.jpg')).toBe('https://upload.wikimedia.org/wikipedia/commons/8/8a/Kor_Ko.jpg');
    expect(imageUrl('flickr:camusa:163/420646196_42d336c8b9', 'thumb')).toBe('https://live.staticflickr.com/163/420646196_42d336c8b9_z.jpg');
    expect(imageUrl('flickr:camusa:163/420646196_42d336c8b9')).toBe('https://live.staticflickr.com/163/420646196_42d336c8b9_b.jpg');
    expect(imageUrl('0b5f', 'thumb')).toBe('/images/0b5f/thumb');
  });
  it('credits every photo with its photographer, source and licence', () => {
    const slugs = new Set([SAMPLE_RECORDS, COOKBOOK_RECORDS, MENU_MAIN_RECORDS, MENU_SOUP_RECORDS, MENU_SOUR_SOUP_RECORDS, MENU_STIR_FRY_RECORDS, NIPH_RECORDS, BOOK_BATCHES.flatMap((b) => b.dishes.map((d) => d.record))]
      .flat().map((r) => slugify(r.food.nameEn!)));
    expect(new Set([...COMMONS_PHOTOS, ...FLICKR_PHOTOS].map(([slug]) => slug)).size).toBe(COMMONS_PHOTOS.length + FLICKR_PHOTOS.length);
    for (const [slug, member, photo, author, licence] of FLICKR_PHOTOS) {
      expect(slugs, slug).toContain(slug);
      const key = flickrKey(member, photo), id = /\/(\d+)_/.exec(photo)![1];
      expect(imageUrl(key), slug).toMatch(/^https:\/\/live\.staticflickr\.com\//);
      expect(photoCredit(key, `${author}, ${licence}`), slug).toMatchObject({ author, licence, site: 'Flickr', source: `https://www.flickr.com/photos/${member}/${id}/` });
      expect(photoCredit(key, `${author}, ${licence}`).licenceUrl, slug).toMatch(/^https:\/\/creativecommons\.org\//);
    }
    for (const [slug, path, width, author, licence] of COMMONS_PHOTOS) {
      expect(slugs, slug).toContain(slug);
      const key = commonsKey(path, width), c = photoCredit(key, `${author}, ${licence}`);
      expect(imageUrl(key), slug).toMatch(/^https:\/\/(thumb|upload)\.wikimedia\.org\//);
      expect(c, slug).toMatchObject({ author, licence });
      expect(Boolean(c.licenceUrl) || licence === 'Public domain', slug).toBe(true);
      expect(decodeURIComponent(c.source!)).toContain('/File:');
    }
  });
});
