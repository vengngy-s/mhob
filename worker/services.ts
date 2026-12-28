import { sql } from 'drizzle-orm';
import type { PgDatabase } from 'drizzle-orm/pg-core';
import type * as schema from './db/schema';

export type Db = PgDatabase<any, typeof schema>;

export interface SignedIn { id: string; name: string; email: string; isAdmin: boolean }

export interface ImageStore {
  put(key: string, data: ArrayBuffer, contentType: string): Promise<void>;
  get(key: string): Promise<{ body: ReadableStream | ArrayBuffer; contentType: string } | null>;
  delete(keys: string[]): Promise<void>;
}

/** Everything the app needs from its surroundings, so tests can swap parts out. */
export interface Services {
  db: Db;
  images: ImageStore;
  /** Signed-in admin, or null. Must never return a non-admin. */
  admin(request: Request): Promise<{ email: string; name: string } | null>;
  /** Signed-in visitor, or null. */
  user(request: Request): Promise<SignedIn | null>;
  handleAuth(request: Request): Promise<Response>;
  /** False when this visitor has made too many requests. */
  allow(kind: 'public' | 'admin', visitor: string): Promise<boolean>;
  /** The built index.html. */
  shell(request: Request): Promise<string>;
}

/** Runs all queries as one transaction: either every change is saved or none. */
export async function atomic(db: Db, queries: any[]): Promise<void> {
  if (!queries.length) return;
  const batch = (db as any).batch;
  if (typeof batch === 'function') {
    await batch.call(db, queries);
    return;
  }
  await db.execute(sql`begin`);
  try {
    for (const q of queries) await q;
    await db.execute(sql`commit`);
  } catch (e) {
    await db.execute(sql`rollback`);
    throw e;
  }
}
