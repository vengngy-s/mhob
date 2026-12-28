/**
 * Prepares one cookbook batch for the live site: `npx tsx scripts/make-batch.ts cookbook-2`.
 * Imports it into a local test database with the site's own code, then writes worker/batch.ts (one SQL block that can
 * only run once, and a checksum query), src/components/book-art.ts (drawings) and .setup/sheet.json (checking list).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { sql } from 'drizzle-orm';
import { localDb } from './local-services';
import { seed } from './seed-data';
import { BOOK_BATCHES } from '../data/book';
import { NIPH_RECORDS } from '../data/niph-2025';
import { MENU_STIR_FRY_RECORDS } from '../data/menu-stir-fries';
import { MENU_SOUP_RECORDS } from '../data/menu-soups';
import { MENU_MAIN_RECORDS } from '../data/menu-mains';
import { MENU_SOUR_SOUP_RECORDS } from '../data/menu-sour-soups';
import { COOKBOOK_RECORDS } from '../data/cookbook-1';
import { importRecord, loadLibrary, fingerprint } from '../worker/content';
import { importRecordInput, missingForPublish } from '../shared/schemas';
import { compareKey, slugify } from '../shared/text';

const at = BOOK_BATCHES.findIndex((b) => b.name === process.argv[2]);
if (at < 0) throw new Error('Name a batch, for example cookbook-2');
const to = process.argv[3] ? BOOK_BATCHES.findIndex((b) => b.name === process.argv[3]) : at; // Optional last batch, to load several together.
if (to < at) throw new Error('The last batch must come after the first');
const picked = BOOK_BATCHES.slice(at, to + 1), dishes = picked.flatMap((b) => b.dishes), name = picked.map((b) => b.name).join('+');
const before = [...NIPH_RECORDS, ...MENU_STIR_FRY_RECORDS, ...MENU_SOUP_RECORDS, ...MENU_MAIN_RECORDS, ...MENU_SOUR_SOUP_RECORDS, ...COOKBOOK_RECORDS, ...BOOK_BATCHES.slice(0, at).flatMap((b) => b.dishes.map((d) => d.record))];
type Rows = Array<Record<string, any>>;
const run = async (db: any, q: string): Promise<Rows> => (await db.execute(sql.raw(q))).rows;
const base = async () => { const d = await localDb(); await seed(d); const l = await loadLibrary(d); for (const r of before) await importRecord(d, l, importRecordInput.parse(r), { approved: true }); return d; };
const ref = await base(), test = await base();
const old = new Map((await run(test, 'select key, name_km from ingredients')).map((r) => [r.key, r.name_km]));
const khmerBefore = new Map((await run(test, 'select name_km, name_en from foods')).map((r) => [r.name_km, r.name_en]));
const lib = await loadLibrary(ref);
const fresh = new Map<string, string[]>(), out: unknown[] = [], slugs: string[] = [];
let problems = 0; const warn = (...x: unknown[]) => { problems++; console.log('CHECK', ...x); };
for (const d of dishes) {
  const r = importRecordInput.parse(d.record), c = r.recipe!, f = r.food;
  const x = await importRecord(ref, lib, r, { approved: true });
  if (x.outcome !== 'imported') warn(x.outcome, r.rowRef, x.message);
  if (missingForPublish(r).length) warn(r.rowRef, missingForPublish(r));
  if (khmerBefore.has(f.nameKm)) warn('same Khmer name', f.nameKm, khmerBefore.get(f.nameKm)); khmerBefore.set(f.nameKm, f.nameEn);
  const row = (await run(ref, `select slug, search_text s from foods where name_en='${f.nameEn.replace(/'/g, "''")}'`))[0];
  if (row.slug !== slugify(f.nameEn)) warn('slug', row.slug);
  slugs.push(row.slug);
  for (const i of c.ingredients) { const k = compareKey(i.ingredientEn); if (!old.has(k)) fresh.set(k, [i.ingredientKm, i.ingredientEn]); else if (old.get(k) !== i.ingredientKm) warn('ingredient name differs', k, old.get(k), i.ingredientKm); }
  out.push([row.slug, f.nameKm, f.nameEn, f.descriptionKm, f.descriptionEn, f.tags.join(','), row.s, f.spiciness, c.prepMinutes, c.cookMinutes, c.servings, c.difficulty, c.tipsKm, c.tipsEn, await fingerprint(c),
    c.ingredients.map((i) => [compareKey(i.ingredientEn), i.quantity, i.unit, i.noteKm, i.noteEn]), c.steps.map((s) => [s.textKm, s.textEn]), f.categorySlug, f.mealTypes.join(','), f.isSample, c.source]);
}
for (const d of await run(ref, 'select name_km, string_agg(name_en, $$ / $$) n from ingredients group by 1 having count(*)>1')) warn('same Khmer ingredient', d);
const J = JSON.stringify;
const statement = `DO $mhob$
DECLARE d jsonb; f uuid; rid uuid;
BEGIN
PERFORM pg_advisory_xact_lock(74017);
IF EXISTS (SELECT 1 FROM audit_logs WHERE action = 'content.batch' AND target = '${name}') THEN RETURN; END IF;
INSERT INTO ingredients (key, name_km, name_en) SELECT x->>0, x->>1, x->>2 FROM jsonb_array_elements($j$${J([...fresh].map(([k, v]) => [k, ...v]))}$j$::jsonb) x ON CONFLICT (key) DO NOTHING;
FOR d IN SELECT * FROM jsonb_array_elements($j$${J(out)}$j$::jsonb) LOOP
  f := gen_random_uuid(); rid := gen_random_uuid();
  INSERT INTO foods (id, slug, name_km, name_en, description_km, description_en, category_id, meal_types, spiciness, tags, status, is_sample, search_text)
  VALUES (f, d->>0, d->>1, d->>2, d->>3, d->>4, (SELECT id FROM food_categories WHERE slug = d->>17), string_to_array(d->>18, ','), (d->>7)::int, string_to_array(d->>5, ','), 'published', (d->>19)::boolean, d->>6);
  INSERT INTO recipes (id, food_id, name_km, name_en, prep_minutes, cook_minutes, servings, difficulty, tips_km, tips_en, source, status, is_default, fingerprint)
  VALUES (rid, f, '', '', (d->>8)::int, (d->>9)::int, (d->>10)::int, (d->>11)::difficulty, d->>12, d->>13, d->>20, 'published', true, d->>14);
  INSERT INTO recipe_ingredients (recipe_id, ingredient_id, position, quantity, unit, note_km, note_en)
  SELECT rid, (SELECT id FROM ingredients WHERE key = e->>0), o - 1, (e->>1)::float8, e->>2, e->>3, e->>4 FROM jsonb_array_elements(d->15) WITH ORDINALITY t(e, o);
  INSERT INTO cooking_steps (recipe_id, position, text_km, text_en) SELECT rid, o - 1, e->>0, e->>1 FROM jsonb_array_elements(d->16) WITH ORDINALITY t(e, o);
  INSERT INTO audit_logs (actor, action, target) VALUES ('Claude, for the site owner', 'food.create', d->>2);
END LOOP;
INSERT INTO audit_logs (actor, action, target) VALUES ('Claude, for the site owner', 'content.batch', '${name}');
END $mhob$`;
const w = `f.slug IN (${slugs.map((x) => `'${x}'`).join(',')})`;
const check = `SELECT 'foods' t, count(*)::int n, md5(string_agg(concat_ws('~', f.slug, f.name_km, f.name_en, description_km, description_en, c.slug, meal_types::text, region, spiciness, tags::text, status, is_sample, search_text), '#' ORDER BY f.slug COLLATE "C")) h FROM foods f JOIN food_categories c ON c.id = f.category_id WHERE ${w}
UNION ALL SELECT 'recipes', count(*)::int, md5(string_agg(concat_ws('~', f.slug, r.name_km, r.name_en, prep_minutes, cook_minutes, servings, difficulty, tips_km, tips_en, source, r.status, is_default, fingerprint), '#' ORDER BY f.slug COLLATE "C")) FROM recipes r JOIN foods f ON f.id = r.food_id WHERE ${w}
UNION ALL SELECT 'lines', count(*)::int, md5(string_agg(concat_ws('~', f.slug, position, i.key, i.name_km, i.name_en, quantity, unit, note_km, note_en), '#' ORDER BY f.slug COLLATE "C", position)) FROM recipe_ingredients x JOIN recipes r ON r.id = x.recipe_id JOIN foods f ON f.id = r.food_id JOIN ingredients i ON i.id = x.ingredient_id WHERE ${w}
UNION ALL SELECT 'steps', count(*)::int, md5(string_agg(concat_ws('~', f.slug, position, text_km, text_en), '#' ORDER BY f.slug COLLATE "C", position)) FROM cooking_steps x JOIN recipes r ON r.id = x.recipe_id JOIN foods f ON f.id = r.food_id WHERE ${w}`;
await run(test, statement); await run(test, statement); // The second run must change nothing.
const a = await run(ref, check), b = await run(test, check);
a.forEach((x, i) => { console.log(x.t, x.n, x.h); if (x.h !== b[i].h || x.n !== b[i].n) warn('DIFFERENT', x.t); });
const expected = a.map((x) => x.h);
const total = await run(test, 'select count(*)::int n from foods'); console.log('dishes on the site after this batch:', total[0].n);
mkdirSync('.setup', { recursive: true });
writeFileSync('worker/batch.ts', `/** Written by scripts/make-batch.ts. Set back to null once the batch is live. */\nexport const BATCH: { name: string; statement: string; check: string; expected: string[] } | null = ${J({ name, statement, check, expected })};\n`);
const art = BOOK_BATCHES.flatMap((x) => x.dishes.map((d) => [slugify(d.record.food.nameEn!), d.art]));
writeFileSync('src/components/book-art.ts', `/** Written by scripts/make-batch.ts. Drawings of the cookbook dishes: vessel, base color, then shape, color and count. */\nexport const BOOK_ART: Record<string, string> = {\n${art.map(([s, x]) => `  '${s}': '${x}',`).join('\n')}\n};\n`);
writeFileSync('.setup/sheet.json', J(dishes.map((d) => ({ page: d.page, ...d.record }))));
console.log(problems ? `${problems} things to check` : 'all good', '- new ingredients:', [...fresh.values()].map((v) => v.join('=')).join(', '));
process.exit(problems ? 1 : 0);
