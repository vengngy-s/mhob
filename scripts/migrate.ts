import 'dotenv/config';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { migrate } from 'drizzle-orm/neon-http/migrator';

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL in .env first.');
await migrate(drizzle({ client: neon(process.env.DATABASE_URL) }), { migrationsFolder: 'drizzle' });
console.log('Database is up to date.');
