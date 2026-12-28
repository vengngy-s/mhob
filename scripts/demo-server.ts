/**
 * Runs Mhob on this computer with no accounts: a local database, photos kept in
 * memory, and every visitor treated as an admin. It only listens on this
 * computer and is never part of what gets deployed.
 */
import { readFile } from 'node:fs/promises';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { createApp } from '../worker/app';
import { user } from '../worker/db/schema';
import { localDb, localServices } from './local-services';
import { seed } from './seed-data';

const db = await localDb();
await seed(db);
const visitor = { id: 'demo', name: 'Demo visitor', email: 'demo@localhost', isAdmin: true };
await db.insert(user).values({ ...visitor, emailVerified: true });
const services = localServices(db, {
  admin: async () => ({ email: 'demo@localhost', name: 'Demo admin' }),
  user: async () => (process.env.SIGNED_OUT ? null : visitor),
  shell: () => readFile('dist/index.html', 'utf8'),
});
const app = createApp(() => services);
const site = new Hono();
site.all('/api/*', (c) => app.fetch(c.req.raw));
site.get('/images/*', (c) => app.fetch(c.req.raw));
site.get('/food/:slug', (c) => app.fetch(c.req.raw));
site.get('/sitemap.xml', (c) => app.fetch(c.req.raw));
site.use('*', serveStatic({ root: 'dist' }));
site.get('*', serveStatic({ path: 'dist/index.html' }));

const port = Number(process.env.PORT ?? 8787);
serve({ fetch: site.fetch, port, hostname: '127.0.0.1' }, () => {
  console.log(`Mhob demo: http://localhost:${port} (changes are lost when you stop it)`);
});
