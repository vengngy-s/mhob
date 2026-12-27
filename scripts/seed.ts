import 'dotenv/config';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from '../worker/db/schema';
import type { Db } from '../worker/services';
import { seed } from './seed-data';

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL in .env first.');
const db = drizzle({ client: neon(process.env.DATABASE_URL), schema }) as unknown as Db;
for (const r of await seed(db)) console.log(r.outcome.padEnd(10), r.name, r.message);
