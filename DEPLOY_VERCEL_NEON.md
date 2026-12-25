# Deploying DevPrep to Vercel + Neon PostgreSQL

## 1. What Was Prepared

- **SPA reload persistence**: [app.js](app.js) maps all views to URL routes (`/dashboard`, `/skillpath`, `/coding-arena/*`, `/opportunities`, `/teamforge`, `/progress`, `/saved`, `/notifications`, `/settings`, `/profile`, `/login`) and remembers active inner tabs (TeamForge tab, Opportunities tab, Coding Arena Problems/Tracker mode) so reloading keeps you on the same page.
- **Vercel config**: [vercel.json](vercel.json) rewrites SPA routes to `/index.html` and forwards `/api/*` to [api/index.js](api/index.js).
- **Serverless export**: [server.js](server.js) exports `server` and only calls `server.listen()` when run directly (`require.main === module`).
- **Neon PostgreSQL files**:
  - [schema.postgres.sql](schema.postgres.sql): complete 29-table PostgreSQL schema (idempotent).
  - [db-postgres.js](db-postgres.js): pooled `pg` adapter using `DATABASE_URL` with SSL for Neon, automatic lazy schema init, SQLite-to-PostgreSQL query translator (`?` -> `$1..$n`, `INSERT OR IGNORE` -> `ON CONFLICT DO NOTHING`, `rowid` stripping, `"desc"` quoting, `RETURNING id`), and ISO timestamp normalization.
  - [db.js](db.js), [interview-service.js](interview-service.js), and [server.js](server.js): dual-mode async backend — uses Neon PostgreSQL when `DATABASE_URL` is set, and falls back to local `node:sqlite` (`devprep.db`) when unset. Resume uploads skip local disk writes on Vercel/Postgres and store extracted text + parsed structure in PostgreSQL.
  - [scripts/export-sqlite-to-postgres.js](scripts/export-sqlite-to-postgres.js): non-destructively exports existing `devprep.db` data into `neon-data-import.sql` (gitignored so real user data is never committed).
  - [package.json](package.json): declares `pg` and Node `>=22`.

## 2. Create & Seed Your Neon Database

1. Create a free project at **neon.tech** (leave **Functions** and **Realtime** **OFF** — the API runs on Vercel and the app uses standard REST requests) and copy your pooled **PostgreSQL connection string** (`DATABASE_URL`).
2. Run [schema.postgres.sql](schema.postgres.sql) in the Neon **SQL Editor** (or locally with `psql "$DATABASE_URL" -f schema.postgres.sql`).
3. Export your local SQLite data (keeps `devprep.db` untouched):
   ```bash
   npm run db:export:postgres
   ```
4. Import the generated `neon-data-import.sql` into Neon via the SQL Editor or:
   ```bash
   psql "$DATABASE_URL" -f neon-data-import.sql
   ```
5. Delete `neon-data-import.sql` after importing if you no longer need the local dump (it is already in `.gitignore`).

## 3. Environment Variables in Vercel

Add these under **Project Settings → Environment Variables**:
- `DATABASE_URL` — your Neon PostgreSQL connection string (`?sslmode=require`)
- `APP_BASE_URL` — your deployed Vercel URL (e.g. `https://your-app.vercel.app`)
- `GEMINI_API_KEY` — optional
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_REDIRECT_URI` — optional
- `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` / `GITHUB_REDIRECT_URI` — optional

## 4. Deploy Checklist

The backend dual-mode PostgreSQL port is complete. Remaining steps to go live:
1. Run `npm install` locally only if you want to test against Neon from your machine (Vercel installs `pg` automatically during build).
2. Review untracked files (decide whether to keep or exclude `DevPrep_Project_Backend_Guide.pdf`) and verify `.env`, `devprep.db*`, `neon-data-import.sql`, and `uploads/` stay gitignored.
3. Commit and push your changes to GitHub (`origin`).
4. Import the GitHub repo in Vercel, add the Environment Variables above, and deploy.
5. Verify `/api/health`, login/signup, TeamForge recommendations & invites, and dashboard analytics against your live Neon database.
