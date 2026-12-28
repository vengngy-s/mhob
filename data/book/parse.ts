/**
 * Dishes based on the Khmer cookbook by Long Saving, digitized by the Buddhist Institute and eLibrary of Cambodia.
 * The book gives ingredients and a method but almost no amounts or times, so those were written for Mhob, and the
 * steps are in our own words. Soup powder is left out. Each dish is one block of text, separated by a blank line:
 *   page | Khmer | English | category | meals (B L D S) | tags | spiciness | prep | cook | servings | level
 *   description, then steps ("Khmer // English"), "=" ingredients, "!" tip, "@" drawing
 */
import type { ImportRecordInput } from '../../shared/schemas';
import type { Meal } from '../../shared/meals';
import { COOKBOOK_NEW_SOURCE, COOKBOOK_REVIEWED_SOURCE } from '../../shared/sources';
import { UNITS, type Unit } from '../../shared/units';
import { CATEGORIES } from '../../shared/sample';
import { NOTES, PANTRY } from './pantry';

const MEAL: Record<string, Meal> = { B: 'breakfast', L: 'lunch', D: 'dinner', S: 'snack' };
const fail = (why: string): never => { throw new Error(why); };
const pair = (line: string): [string, string] => { const p = line.split(' // '); return p.length === 2 ? [p[0].trim(), p[1].trim()] : fail(`Needs Khmer // English: ${line}`); };

export interface BookDish { page: number; art: string; record: ImportRecordInput }

export function parseBook(text: string, checked: boolean): BookDish[] {
  return text.trim().split(/\n\s*\n/).map((block) => {
    const [head, ...lines] = block.trim().split('\n').map((l) => l.trim());
    const [page, km, en, category, meals, tags, spicy, prep, cook, serves, level] = head.split('|').map((x) => x.trim());
    const take = (mark: string) => lines.filter((l) => l.startsWith(`${mark} `)).map((l) => l.slice(2).trim());
    const [about, ...steps] = lines.filter((l) => !/^[=!@] /.test(l)).map(pair);
    const tip = take('!').map(pair)[0];
    const { slug, nameKm, nameEn } = CATEGORIES.find((c) => c.slug === category) ?? fail(`${en}: category ${category}`);
    const ingredients = take('=').join(';').split(';').map((x) => x.trim()).filter(Boolean).map((x) => {
      const [name, amount = '', note = ''] = x.split(':').map((y) => y.trim());
      const [, n, u] = amount.match(/^([\d.]+)\s*([a-z]*)$/) ?? (amount ? fail(`${en}: amount ${x}`) : []);
      if (u && !(u in UNITS)) fail(`${en}: unit ${x}`);
      return { ingredientKm: PANTRY.get(name) ?? fail(`${en}: ingredient ${name}`), ingredientEn: name, quantity: n ? Number(n) : null, unit: n ? ((u || 'piece') as Unit) : null,
        noteKm: note ? NOTES.get(note) ?? fail(`${en}: note ${note}`) : '', noteEn: note };
    });
    return {
      page: Number(page), art: take('@')[0] ?? fail(`${en}: drawing`),
      record: {
        rowRef: `${en}, page ${page}`.slice(0, 120),
        food: { nameKm: km, nameEn: en, descriptionKm: about[0], descriptionEn: about[1], categorySlug: slug, mealTypes: [...meals].map((m) => MEAL[m] ?? fail(`${en}: meal ${m}`)), spiciness: Number(spicy), tags: tags.split(',').map((t) => t.trim()), isSample: !checked },
        category: { slug, nameKm, nameEn },
        recipe: { nameKm: '', nameEn: '', prepMinutes: Number(prep), cookMinutes: Number(cook), servings: Number(serves), difficulty: (level || 'easy') as 'easy' | 'medium' | 'hard', tipsKm: tip?.[0], tipsEn: tip?.[1],
          source: checked ? COOKBOOK_REVIEWED_SOURCE : COOKBOOK_NEW_SOURCE, ingredients, steps: steps.map(([textKm, textEn]) => ({ textKm, textEn })) },
      },
    };
  });
}
