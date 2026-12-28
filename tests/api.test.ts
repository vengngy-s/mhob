import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq, sql } from 'drizzle-orm';
import { createApp } from '../worker/app';
import { createAuth, currentAdmin, currentUser, isAdminEmail, signingSecret } from '../worker/auth';
import { importRecord, loadLibrary } from '../worker/content';
import { r2Images } from '../worker/images';
import { atomic, type Db, type SignedIn } from '../worker/services';
import * as s from '../worker/db/schema';
import { importRecordInput, type ImportRecordInput } from '../shared/schemas';
import { SAMPLE_RECORDS } from '../shared/sample';
import { localServices, memoryImages } from '../scripts/local-services';
import { seed } from '../scripts/seed-data';
import { neonLocalDb } from './neon-local';

const ORIGIN = 'https://mhob.test';
let db: Db;
let isAdmin = true;
let allowed = true;
let visitor: SignedIn | null = null;
const images = memoryImages();
const app = createApp(() => localServices(db, {
  images, allow: async () => allowed, user: async () => visitor,
  admin: async () => (isAdmin ? { email: 'admin@mhob.test', name: 'Admin' } : null),
}), () => new Date('2026-12-27T07:00:00+07:00'));

const call = async (path: string, options: { method?: string; body?: unknown; origin?: string | null; form?: FormData } = {}) => {
  const headers: Record<string, string> = options.body ? { 'Content-Type': 'application/json' } : {};
  if (options.origin !== null) headers.Origin = options.origin ?? ORIGIN;
  const r = await app.request(ORIGIN + path, {
    method: options.method ?? (options.body || options.form ? 'POST' : 'GET'), headers,
    body: options.form ?? (options.body ? JSON.stringify(options.body) : undefined),
  });
  const text = await r.text();
  return { status: r.status, headers: r.headers, text, json: (() => { try { return JSON.parse(text); } catch { return null; } })() as any };
};

beforeAll(async () => { db = await neonLocalDb(); await seed(db); });
beforeEach(() => { isAdmin = true; allowed = true; visitor = null; });

describe('public library', () => {
  it('finds a dish in Khmer, English and by another spelling', async () => {
    const find = async (q: string) => (await call(`/api/foods?q=${encodeURIComponent(q)}`)).json.items.map((f: any) => f.slug);
    expect(await find('អាម៉ុក')).toEqual(['fish-amok']);
    expect(await find('AMOK')).toEqual(['fish-amok']);
    expect(await find('loklak')).toEqual(['beef-lok-lak']);
    expect(await find('bai sach')).toEqual(['grilled-pork-with-rice']);
    expect(await find('%')).toEqual([]);
  });
  it('combines filters', async () => {
    const crab = (await call('/api/ingredients')).json.find((i: any) => i.nameEn === 'Crab');
    expect((await call(`/api/foods?ingredient=${crab.id}&meal=dinner&category=stir-fried&maxMinutes=60`)).json.total).toBe(1);
    expect((await call(`/api/foods?ingredient=${crab.id}&meal=breakfast`)).json.total).toBe(0);
    expect((await call('/api/foods?maxMinutes=20')).json.items.every((f: any) => f.totalMinutes <= 20)).toBe(true);
  });
  it('rejects bad input without failing', async () => {
    expect((await call('/api/foods?ingredient=abc')).status).toBe(400);
    expect((await call('/api/foods?page=-1')).status).toBe(400);
  });
  it('suggests a week and gives the ingredients for the shopping list', async () => {
    const plan = (await call('/api/plan?meals=lunch,dinner,dinner&used=fish-amok')).json;
    expect(plan).toHaveLength(3);
    expect(new Set([...plan.map((f: any) => f.slug), 'fish-amok']).size).toBe(4);
    expect(plan[0].mealTypes).toContain('lunch');
    const list = (await call('/api/shopping?dishes=beef-lok-lak,not-a-dish,fish-amok')).json;
    expect(list.map((d: any) => d.slug)).toEqual(['beef-lok-lak', 'fish-amok']);
    const amok = (await call('/api/foods/fish-amok')).json.recipes[0];
    expect(list[1]).toMatchObject({ recipe: amok.id, base: amok.servings });
    expect(list[1].ingredients).toEqual(amok.ingredients.map((i: any) => ({ km: i.ingredientKm, en: i.ingredientEn, quantity: i.quantity, unit: i.unit })));
    expect((await call('/api/shopping')).json).toEqual([]);
    expect((await call('/api/plan?meals=brunch')).status).toBe(400);
    expect((await call('/api/plan')).status).toBe(400);
  });
  it('returns a full recipe with ordered steps and numbers', async () => {
    const { json } = await call('/api/foods/fish-amok');
    expect(json.recipes[0].steps).toHaveLength(6);
    expect(json.recipes[0].ingredients[0]).toMatchObject({ ingredientEn: 'White fish fillet', quantity: 500, unit: 'g' });
    expect(json.related).toHaveLength(4);
  });
  it('recommends breakfast at 7 in the morning', async () => {
    const { json } = await call('/api/today');
    expect(json.meal).toBe('breakfast');
    expect(json.items).toHaveLength(3);
    for (const i of json.items) expect(i.mealTypes).toContain('breakfast');
  });
  it('limits requests', async () => {
    allowed = false;
    expect((await call('/api/foods')).status).toBe(429);
  });
});

describe('shared links', () => {
  it('put the dish name and a full image address in the page', async () => {
    const { text } = await call('/food/fish-amok');
    expect(text).toContain('<title>អាម៉ុកត្រី – Fish amok | Mhob</title>');
    expect(text).toContain(`property="og:image" content="${ORIGIN}/share.png"`);
  });
  it('answer 404 for an unknown dish', async () => { expect((await call('/food/nope')).status).toBe(404); });
  it('escape names', async () => {
    const { json } = await call('/api/admin/foods', { body: { nameEn: 'X"><script>$&', nameKm: 'ក', categorySlug: 'main', mealTypes: ['lunch'], status: 'published' } });
    await call(`/api/admin/foods/${json.id}/recipes`, { body: recipe({ status: 'published' }) });
    const { text } = await call(`/food/${json.slug}`);
    expect(text).not.toContain('<script>');
    expect(text).toContain('$&#38;');
    await call(`/api/admin/foods/${json.id}`, { method: 'DELETE' });
  });
});

const recipe = (over = {}) => ({
  nameEn: 'Test', prepMinutes: 5, cookMinutes: 5, servings: 2,
  ingredients: [{ ingredientEn: 'Fish sauce', quantity: 1, unit: 'tbsp' }, { ingredientEn: 'fish-sauce', quantity: null }],
  steps: [{ textEn: 'Mix.' }], ...over,
});

describe('admin permissions', () => {
  it('keep everyone else out of every admin address', async () => {
    isAdmin = false;
    const id = crypto.randomUUID();
    const routes: Array<[string, string]> = [
      ['GET', '/me'], ['GET', '/foods'], ['GET', `/foods/${id}`], ['POST', '/foods'], ['PUT', `/foods/${id}`], ['DELETE', `/foods/${id}`],
      ['POST', `/foods/${id}/recipes`], ['PUT', `/recipes/${id}`], ['DELETE', `/recipes/${id}`], ['POST', `/foods/${id}/images`],
      ['POST', `/images/${id}/main`], ['DELETE', `/images/${id}`], ['GET', '/categories'], ['POST', '/categories'], ['PUT', `/categories/${id}`],
      ['DELETE', `/categories/${id}`], ['GET', '/ingredients'], ['PUT', `/ingredients/${id}`], ['DELETE', `/ingredients/${id}`],
      ['POST', '/imports/preview'], ['POST', '/imports'], ['POST', `/imports/${id}/records`], ['GET', '/imports'], ['GET', `/imports/${id}`],
      ['POST', `/import-records/${id}/approve`], ['GET', '/activity'],
    ];
    for (const [method, path] of routes) expect([method, path, (await call(`/api/admin${path}`, { method })).status]).toEqual([method, path, 401]);
  });
  it('reject changes sent from another website', async () => {
    expect((await call('/api/admin/foods', { body: {}, origin: 'https://evil.test' })).status).toBe(403);
    expect((await call('/api/admin/foods', { body: {}, origin: null })).status).toBe(403);
  });
});

describe('sign-in', () => {
  const config = { secret: 'x'.repeat(40), googleClientId: 'id', googleClientSecret: 'secret', adminEmails: 'Boss@Mhob.test, two@mhob.test' };
  it('starts with Google and has no password option', async () => {
    const auth = createAuth(db, ORIGIN, config);
    const post = (path: string, body: object) => auth.handler(new Request(`${ORIGIN}/api/auth${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: ORIGIN }, body: JSON.stringify(body) }));
    const { url } = await (await post('/sign-in/social', { provider: 'google', callbackURL: '/admin' })).json() as { url: string };
    expect(url).toContain('accounts.google.com');
    expect(new URL(url).searchParams.get('redirect_uri')).toBe(`${ORIGIN}/api/auth/callback/google`);
    expect((await post('/sign-up/email', { email: 'a@b.test', password: 'longpassword', name: 'A' })).ok).toBe(false);
  });
  it('stays off until Google is set up, and never signs with a guessable key', async () => {
    expect(await signingSecret({})).toBeNull();
    expect(await signingSecret({ BETTER_AUTH_SECRET: 'x'.repeat(40) })).toBeNull();
    const one = await signingSecret({ GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'one' });
    expect(one).toMatch(/^[0-9a-f]{64}$/);
    expect(one).toBe(await signingSecret({ GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'one' }));
    expect(one).not.toBe(await signingSecret({ GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'two' }));
    expect(await signingSecret({ GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'one', BETTER_AUTH_SECRET: 'own' })).toBe('own');
  });
  it('accepts only listed, verified emails with a valid session', async () => {
    expect(isAdminEmail('boss@mhob.test', config.adminEmails)).toBe(true);
    expect(isAdminEmail('', '')).toBe(false);
    const auth = createAuth(db, ORIGIN, config);
    const ctx = await auth.$context as any;
    const user = await ctx.internalAdapter.createUser({ email: 'boss@mhob.test', name: 'Boss', emailVerified: true });
    const session = await ctx.internalAdapter.createSession(user.id);
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(config.secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const signature = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(session.token)))));
    const request = (cookie: string) => new Request(ORIGIN, { headers: { cookie: `${ctx.authCookies.sessionToken.name}=${encodeURIComponent(cookie)}` } });
    expect(await currentAdmin(auth, request(`${session.token}.${signature}`), config.adminEmails)).toMatchObject({ email: 'boss@mhob.test' });
    expect(await currentAdmin(auth, request(`${session.token}.${signature}`), 'two@mhob.test')).toBeNull();
    expect(await currentAdmin(auth, request(`${session.token}.wrong`), config.adminEmails)).toBeNull();
    expect(await currentUser(auth, request(`${session.token}.${signature}`), 'two@mhob.test')).toMatchObject({ id: user.id, isAdmin: false });
    await db.update(s.user).set({ emailVerified: false }).where(eq(s.user.id, user.id));
    expect(await currentAdmin(auth, request(`${session.token}.${signature}`), config.adminEmails)).toBeNull();
    expect(await currentUser(auth, request(`${session.token}.${signature}`), '')).toBeNull();
  });
  it('lets anyone sign in, and does not keep their Google keys', async () => {
    const ctx = await createAuth(db, ORIGIN, config).$context as any;
    const user = await ctx.internalAdapter.createUser({ email: 'visitor@x.test', name: 'V', emailVerified: true });
    await ctx.internalAdapter.createAccount({ userId: user.id, providerId: 'google', accountId: '1', accessToken: 'a', refreshToken: 'r', idToken: 'i' });
    const [account] = await db.select().from(s.account).where(eq(s.account.userId, user.id));
    expect(account).toMatchObject({ accountId: '1', accessToken: null, refreshToken: null, idToken: null });
  });
});

describe('saved dishes and ratings', () => {
  const person = (id: string): SignedIn => ({ id, name: id, email: `${id}@x.test`, isAdmin: false });
  const [dara, sophea] = [person('dara'), person('sophea')];
  beforeAll(async () => { await db.insert(s.user).values([dara, sophea].map(({ id, name, email }) => ({ id, name, email, emailVerified: true }))); });

  it('need sign-in, and requests from Mhob itself', async () => {
    expect((await call('/api/me')).json).toEqual({ user: null, saved: [], rated: {} });
    expect((await call('/api/me/saved')).status).toBe(401);
    expect((await call('/api/me/saved/fish-amok', { method: 'PUT' })).status).toBe(401);
    expect((await call('/api/me/ratings/fish-amok', { method: 'PUT', body: { stars: 5 } })).status).toBe(401);
    expect((await call('/api/me', { method: 'DELETE' })).status).toBe(401);
    visitor = dara;
    expect((await call('/api/me/saved/fish-amok', { method: 'PUT', origin: 'https://evil.test' })).status).toBe(403);
    expect((await call('/api/me', { method: 'DELETE', origin: null })).status).toBe(403);
  });
  it('save and remove a dish, for this person only', async () => {
    visitor = dara;
    expect((await call('/api/me/saved/fish-amok', { method: 'PUT' })).status).toBe(200);
    expect((await call('/api/me/saved/fish-amok', { method: 'PUT' })).status).toBe(200);
    await call('/api/me/saved/beef-lok-lak', { method: 'PUT' });
    expect((await call('/api/me/saved')).json.map((f: any) => f.slug).sort()).toEqual(['beef-lok-lak', 'fish-amok']);
    expect((await call('/api/me/saved/nope', { method: 'PUT' })).status).toBe(404);
    visitor = sophea;
    expect((await call('/api/me/saved')).json).toEqual([]);
    await call('/api/me/saved/fish-amok', { method: 'DELETE' });
    visitor = dara;
    expect((await call('/api/me')).json.saved).toHaveLength(2);
    await call('/api/me/saved/beef-lok-lak', { method: 'DELETE' });
    expect((await call('/api/me')).json.saved).toEqual(['fish-amok']);
  });
  it('count one rating per person and show the average', async () => {
    expect((await call('/api/foods/fish-amok')).json).toMatchObject({ stars: null, ratings: 0 });
    visitor = dara;
    await call('/api/me/ratings/fish-amok', { method: 'PUT', body: { stars: 2 } });
    expect((await call('/api/me/ratings/fish-amok', { method: 'PUT', body: { stars: 5 } })).json).toEqual({ stars: 5, ratings: 1 });
    visitor = sophea;
    expect((await call('/api/me/ratings/fish-amok', { method: 'PUT', body: { stars: 4 } })).json).toEqual({ stars: 4.5, ratings: 2 });
    expect((await call('/api/me')).json.rated).toEqual({ 'fish-amok': 4 });
    expect((await call('/api/foods?q=amok')).json.items[0]).toMatchObject({ stars: 4.5, ratings: 2 });
    for (const body of [{ stars: 0 }, { stars: 6 }, { stars: 4.5 }, { stars: '5' }, {}]) {
      expect((await call('/api/me/ratings/fish-amok', { method: 'PUT', body })).status).toBe(400);
    }
    expect((await call('/api/me/ratings/fish-amok', { method: 'DELETE' })).json).toEqual({ stars: 5, ratings: 1 });
  });
  it('disappear when the person deletes the account', async () => {
    visitor = dara;
    expect((await call('/api/me', { method: 'DELETE' })).status).toBe(200);
    expect(await db.select().from(s.user).where(eq(s.user.id, 'dara'))).toEqual([]);
    expect(await db.select().from(s.favorites)).toEqual([]);
    expect((await call('/api/foods/fish-amok')).json).toMatchObject({ stars: null, ratings: 0 });
    expect(await db.select().from(s.user).where(eq(s.user.id, 'sophea'))).toHaveLength(1);
  });
});

describe('managing dishes', () => {
  it('creates, publishes, edits and deletes a dish', async () => {
    const { json: food } = await call('/api/admin/foods', { body: { nameEn: 'Test dish', nameKm: 'សាកល្បង', categorySlug: 'main', mealTypes: ['lunch'], status: 'published' } });
    expect((await call(`/api/foods/${food.slug}`)).status).toBe(404);
    expect((await call(`/api/admin/foods/${food.id}/recipes`, { body: recipe({ status: 'published', steps: [] }) })).status).toBe(400);
    const { json: r } = await call(`/api/admin/foods/${food.id}/recipes`, { body: recipe({ status: 'published' }) });
    const shown = (await call(`/api/foods/${food.slug}`)).json;
    expect(shown.recipes[0].ingredients).toHaveLength(2);
    expect(shown.recipes[0].ingredients[1].quantity).toBeNull();

    await call(`/api/admin/recipes/${r.id}`, { method: 'PUT', body: recipe({ status: 'published', steps: [{ textEn: 'B' }, { textEn: 'A' }] }) });
    expect((await call(`/api/foods/${food.slug}`)).json.recipes[0].steps.map((x: any) => x.textEn)).toEqual(['B', 'A']);

    const { json: second } = await call(`/api/admin/foods/${food.id}/recipes`, { body: recipe({ nameEn: 'Second', status: 'published', isDefault: true }) });
    expect((await call(`/api/foods/${food.slug}`)).json.recipes.map((x: any) => [x.id, x.isDefault])).toEqual([[second.id, true], [r.id, false]]);

    await call(`/api/admin/foods/${food.id}`, { method: 'DELETE' });
    expect((await call(`/api/foods/${food.slug}`)).status).toBe(404);
  });
  it('links to a post on a known site only', async () => {
    const dish = { nameEn: 'Linked dish', nameKm: 'តំណ', categorySlug: 'main', mealTypes: ['lunch'], status: 'published' };
    for (const photoLink of ['javascript:alert(1)', 'http://facebook.com/p/1', 'https://facebook.com.evil.test/p/1', 'https://facebook.com', 'https://example.com/p/1']) {
      expect((await call('/api/admin/foods', { body: { ...dish, photoLink } })).status, photoLink).toBe(400);
    }
    const { json: food } = await call('/api/admin/foods', { body: { ...dish, photoLink: 'https://www.facebook.com/page/posts/1', photoLinkBy: 'A page' } });
    await call(`/api/admin/foods/${food.id}/recipes`, { body: recipe({ status: 'published' }) });
    expect((await call(`/api/foods/${food.slug}`)).json).toMatchObject({ photoLink: 'https://www.facebook.com/page/posts/1', photoLinkBy: 'A page' });
    await call(`/api/admin/foods/${food.id}`, { method: 'DELETE' });
  });
  it('does not delete a category or ingredient that is in use', async () => {
    const cat = (await call('/api/admin/categories')).json.find((c: any) => c.slug === 'main');
    expect((await call(`/api/admin/categories/${cat.id}`, { method: 'DELETE' })).status).toBe(409);
    const crab = (await call('/api/admin/ingredients')).json.find((i: any) => i.nameEn === 'Crab');
    expect((await call(`/api/admin/ingredients/${crab.id}`, { method: 'DELETE' })).status).toBe(409);
  });
  it('accepts real photos only, and serves and removes them', async () => {
    const food = (await call('/api/admin/foods')).json.find((f: any) => f.slug === 'fish-amok');
    const form = (bytes: number[]) => { const f = new FormData(); for (const k of ['full', 'thumb']) f.set(k, new File([new Uint8Array(bytes)], 'x.jpg', { type: 'image/jpeg' })); return f; };
    expect((await call(`/api/admin/foods/${food.id}/images`, { form: form([60, 115, 99, 114, 105, 112, 116]) })).status).toBe(400);
    const { json } = await call(`/api/admin/foods/${food.id}/images`, { form: form([0xff, 0xd8, 0xff, 0xe0]) });
    expect((await call(`/images/${json.key}/full`)).headers.get('content-type')).toBe('image/jpeg');
    expect((await call('/food/fish-amok')).text).toContain(`${ORIGIN}/images/${json.key}/full`);
    const [image] = (await call(`/api/admin/foods/${food.id}`)).json.images;
    expect(image.isMain).toBe(true);
    await call(`/api/admin/images/${image.id}`, { method: 'DELETE' });
    expect((await call(`/images/${json.key}/full`)).status).toBe(404);
  });
});

describe('photo storage switched off', () => {
  it('keeps the site working and explains why an upload fails', async () => {
    const site = createApp(() => localServices(db, { images: r2Images(undefined), admin: async () => ({ email: 'a@mhob.test', name: 'A' }) }));
    expect((await site.request(`${ORIGIN}/api/foods/fish-amok`)).status).toBe(200);
    expect((await site.request(`${ORIGIN}/images/${crypto.randomUUID()}/full`)).status).toBe(404);
    const food = (await call('/api/admin/foods')).json[0];
    const form = new FormData();
    for (const k of ['full', 'thumb']) form.set(k, new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], 'x.jpg'));
    const r = await site.request(`${ORIGIN}/api/admin/foods/${food.id}/images`, { method: 'POST', headers: { Origin: ORIGIN }, body: form });
    expect(r.status).toBe(503);
    expect(await r.json()).toMatchObject({ error: expect.stringContaining('not switched on') });
  });
});

describe('import', () => {
  const amok = SAMPLE_RECORDS[0];
  const rec = (over: Omit<Partial<ImportRecordInput>, 'food'> & { food?: any }) => ({ ...amok, ...over, food: { ...amok.food, ...over.food } });
  const send = async (records: any[], invalid: any[] = []) => {
    const { json: job } = await call('/api/admin/imports', { body: { fileName: 'test.xlsx' } });
    return { id: job.id, results: (await call(`/api/admin/imports/${job.id}/records`, { body: { records, invalid } })).json };
  };
  it('previews without saving anything', async () => {
    const count = async () => (await db.select({ n: sql<number>`count(*)` }).from(s.foods))[0].n;
    const before = await count();
    const { json } = await call('/api/admin/imports/preview', { body: { records: [amok, rec({ food: { nameKm: 'ថ្មី', nameEn: 'Brand new thing' } })] } });
    expect(json.map((r: any) => r.outcome)).toEqual(['duplicate', 'imported']);
    expect(await count()).toEqual(before);
  });
  it('sorts records into the right outcomes and never overwrites', async () => {
    const changed = { ...amok.recipe!, steps: [{ textEn: 'Something else', textKm: 'ផ្សេង' }] };
    const { id, results } = await send([
      amok,
      rec({ rowRef: 'changed', recipe: changed }),
      rec({ rowRef: 'similar', food: { nameEn: 'Fish amoc', nameKm: 'ផ្សេងទៀត' } }),
      rec({ rowRef: 'second', recipe: { ...changed, nameEn: 'Grandmother’s version' } }),
      rec({ rowRef: 'draft', food: { nameEn: 'Unfinished stew', nameKm: 'មិនទាន់ចប់' }, recipe: null }),
    ], [{ rowRef: 'bad', name: 'Bad', message: 'No name' }]);
    expect(results.map((r: any) => r.outcome)).toEqual(['duplicate', 'review', 'review', 'imported', 'draft']);
    const shown = (await call('/api/foods/fish-amok')).json;
    expect(shown.recipes).toHaveLength(2);
    expect(shown.recipes[0].steps).toHaveLength(6);
    expect((await call('/api/foods/unfinished-stew')).status).toBe(404);

    const [job] = (await call('/api/admin/imports')).json;
    expect(job).toMatchObject({ id, waiting: 2, counts: { duplicate: 1, review: 2, imported: 1, draft: 1, invalid: 1 } });
    const similar = (await call(`/api/admin/imports/${id}`)).json.find((r: any) => r.rowRef === 'similar');
    expect((await call(`/api/admin/import-records/${similar.id}/approve`, { method: 'POST' })).json.outcome).toBe('imported');
    expect((await call(`/api/admin/import-records/${similar.id}/approve`, { method: 'POST' })).status).toBe(409);
    expect((await call('/api/foods/fish-amoc')).status).toBe(200);
  });
  it('saves a record completely or not at all', async () => {
    const id = crypto.randomUUID();
    await expect(atomic(db, [
      db.insert(s.foodCategories).values({ id, slug: 'half', nameKm: 'x', nameEn: 'x' }),
      db.insert(s.recipes).values({ foodId: crypto.randomUUID() }),
    ])).rejects.toThrow();
    expect(await db.select().from(s.foodCategories).where(eq(s.foodCategories.id, id))).toEqual([]);
  });
  it('reports a failure and leaves nothing behind', async () => {
    const lib = await loadLibrary(db);
    const broken = importRecordInput.parse(rec({ food: { nameEn: 'Will fail', nameKm: 'បរាជ័យ' } }));
    broken.recipe!.servings = 0; // breaks a database rule
    expect((await importRecord(db, lib, broken)).outcome).toBe('failed');
    expect((await call('/api/admin/foods')).json.some((f: any) => f.nameEn === 'Will fail')).toBe(false);
  });
});
