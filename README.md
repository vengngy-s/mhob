# Mhob ម្ហូប

A bilingual Khmer and English recipe library, with "What should we eat today?" suggestions. Visitors can sign in with Google to save dishes and rate them. Reading recipes, planning the week and making a shopping list need no account. It can be installed on a phone from the browser, and the shopping list, meal plan and opened recipes work offline (`public/sw.js`).

> **74 recipes were checked by a home cook on 28 December 2026.** Apart from the NIPH recipes, nobody has cooked them with these exact amounts yet, and each page says so. **The other 190, from the Khmer cookbook, were reviewed by Sean on the same day**, also not kitchen-tested. They are in `data/book`. A new batch starts with `checked: false`, which gives its dishes the Sample label.

## Try it first, with no accounts

You need [Node.js 22](https://nodejs.org) or newer.

```bash
npm install
npm run demo
```

Open http://localhost:8787, and http://localhost:8787/admin for the admin pages. The demo uses a temporary database, so changes disappear when you stop it. It treats you as the admin and only runs on your own computer.

## Put it online

### 1. Neon (database)
Create a project at [neon.com](https://neon.com), in Singapore if offered, and copy the connection string. Then:

```bash
cp .env.example .env        # fill in DATABASE_URL
npm run db:migrate          # create the tables
npm run db:seed             # optional: add the sample dishes
```

### 2. Cloudflare (website)
In the Cloudflare dashboard, open **Workers & Pages > Create application** and import this repository:

- Name: `mhob`
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

Then open the Worker's **Settings > Variables and Secrets** and add `DATABASE_URL` as a **Secret**. Cloudflare now deploys every push to `main`. Your address looks like `https://mhob.YOURNAME.workers.dev`.

To deploy from your computer instead, run `npx wrangler login` and `npm run deploy`.

**Photos.** Some dishes show free-to-use photos straight from Wikimedia Commons and Flickr, listed with their photographers and licences in `shared/photos.ts`. The other dishes show drawings. To upload your own photos on the admin page, turn on photo storage. Switch on R2 in the dashboard (it may ask for a payment card), create a bucket named `mhob-images`, and uncomment `r2_buckets` in `wrangler.jsonc`.

### 3. Google sign-in (visitors and admins)
In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an OAuth client of type **Web application** with these redirect addresses:

- `https://mhob.YOURNAME.workers.dev/api/auth/callback/google`
- `http://localhost:8787/api/auth/callback/google`

Then open **Google Auth Platform > Audience** and press **Publish app**. While the app is in testing, only the test users listed there can sign in.

### 4. Secrets
Run each command and paste the value when asked:

```bash
npx wrangler secret put DATABASE_URL
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
npx wrangler secret put ADMIN_EMAILS           # you@gmail.com, sister@gmail.com
```

`BETTER_AUTH_SECRET` is optional. Without it, the key for session cookies is derived from the Google client secret.

Open `/admin` and sign in. Removing an email from `ADMIN_EMAILS` removes that person's access.

### 5. GitHub Actions deployment (optional)
Skip this if Cloudflare is connected to the repository. To deploy from GitHub Actions instead, open **Settings > Secrets and variables > Actions** and add `DATABASE_URL`, `CLOUDFLARE_API_TOKEN` (use the "Edit Cloudflare Workers" template) and `CLOUDFLARE_ACCOUNT_ID`. Then open the **Variables** tab and add `DEPLOY_ENABLED` with the value `true`.

Every push to `main` is tested. Once `DEPLOY_ENABLED` is on, it is also migrated and deployed.

## Work on it

```bash
cp .env .dev.vars   # settings for the local Worker
npm run dev         # the real setup on http://localhost:8787
npm run watch       # in a second terminal: rebuild pages as you edit
npm test
```

`npm run dev` uses the database in `.dev.vars`. Use a separate Neon branch for it, so tests never touch real recipes.

After changing `worker/db/schema.ts`, run `npm run db:generate` and commit the new file in `drizzle/`.

## Add a batch of recipes from code

Write the dishes in `data/book`, then run `npx tsx scripts/make-batch.ts cookbook-12`. It tests the batch in a local database and writes `worker/batch.ts`. After the next deploy, open `/api/batch` once to load it, then set `BATCH` back to `null`.

## Import recipes

Go to **Admin > Import** and download the template. Each file has five sheets, joined by `food_code` and `recipe_code`.

- **Meals:** breakfast, lunch, snack, dinner. Separate several with commas.
- **Units:** g, kg, ml, l, tsp, tbsp, cup, piece, clove, stalk, leaf, slice, bunch, pinch, can. Leave the quantity empty for "to taste".
- **Spiciness:** 0 (none) to 3 (very spicy).
- Save CSV files as **CSV UTF-8**, or the Khmer text will be damaged.

Complete records are published, incomplete ones are saved as drafts, exact duplicates are skipped, and possible duplicates wait for you in **Import history**. An import never changes an existing recipe.

## Where things are

| Folder | What it holds |
|---|---|
| `shared/` | Meal times, recommendations, units, import rules, sample dishes |
| `worker/` | API, sign-in, database tables |
| `src/` | Pages |
| `drizzle/` | Database migrations |
| `tests/` | Automated tests |

To change how suggestions are ranked, edit `WEIGHTS` in `shared/recommend.ts`.

## Backups

Neon can restore a recent point in time. The free plan's window is short, so also save a copy regularly with `pg_dump "$DATABASE_URL" > mhob-backup.sql`.
