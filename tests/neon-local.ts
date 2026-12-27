import { PGlite } from '@electric-sql/pglite';
import { neon, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { migrate } from 'drizzle-orm/neon-http/migrator';
import * as schema from '../worker/db/schema';
import type { Db } from '../worker/services';

/**
 * The real Neon driver, with its network calls answered by a local PostgreSQL.
 * This tests the same queries and transactions that run in production.
 */
export async function neonLocalDb(): Promise<Db> {
  const pg = new PGlite();
  const raw = new Proxy({}, { get: () => (v: string) => v, has: () => true }) as any;
  const run = async (client: { query: PGlite['query'] }, q: { query: string; params: any[] }) => {
    const r = await client.query(q.query, q.params, { rowMode: 'array', parsers: raw, serializers: raw });
    return { command: 'SELECT', rowCount: r.affectedRows ?? r.rows.length, rows: r.rows, fields: r.fields, rowAsArray: true };
  };
  neonConfig.fetchFunction = async (_url: string, init: { body: string }) => {
    const body = JSON.parse(init.body);
    try {
      const result = body.queries
        ? { results: await pg.transaction(async (tx) => { const out = []; for (const q of body.queries) out.push(await run(tx as any, q)); return out; }) }
        : await run(pg, body);
      return Response.json(result);
    } catch (e: any) {
      return Response.json({ message: e.message, code: e.code }, { status: 400 });
    }
  };
  const db = drizzle({ client: neon('postgresql://u:p@ep-local.neon.tech/db'), schema });
  await migrate(db, { migrationsFolder: 'drizzle' });
  return db as unknown as Db;
}
