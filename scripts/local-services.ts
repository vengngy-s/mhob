import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import * as schema from '../worker/db/schema';
import type { Db, ImageStore, Services } from '../worker/services';

/** A real PostgreSQL running inside this process, for the demo and the tests. */
export async function localDb(dir?: string): Promise<Db> {
  const db = drizzle({ client: new PGlite(dir), schema });
  await migrate(db, { migrationsFolder: 'drizzle' });
  return db as unknown as Db;
}

export function memoryImages(): ImageStore {
  const files = new Map<string, { body: ArrayBuffer; contentType: string }>();
  return {
    put: async (key, body, contentType) => { files.set(key, { body, contentType }); },
    get: async (key) => files.get(key) ?? null,
    delete: async (keys) => { for (const k of keys) files.delete(k); },
  };
}

export function localServices(db: Db, over: Partial<Services> = {}): Services {
  return {
    db,
    images: memoryImages(),
    admin: async () => null,
    user: async () => null,
    handleAuth: async () => new Response('Sign-in is not available here', { status: 501 }),
    allow: async () => true,
    shell: async () => '<html><head><!--meta--><title>Mhob</title><!--/meta--></head></html>',
    ...over,
  };
}
