import type { Db } from '../worker/services';
import { foodCategories } from '../worker/db/schema';
import { importRecord, loadLibrary } from '../worker/content';
import { categoryInput, importRecordInput } from '../shared/schemas';
import { CATEGORIES, SAMPLE_RECORDS } from '../shared/sample';

/** Safe to run twice: dishes that already exist are skipped. */
export async function seed(db: Db) {
  await db.insert(foodCategories).values(CATEGORIES.map((c) => categoryInput.parse(c))).onConflictDoNothing();
  const lib = await loadLibrary(db);
  const results = [];
  for (const r of SAMPLE_RECORDS) results.push(await importRecord(db, lib, importRecordInput.parse(r)));
  return results;
}
