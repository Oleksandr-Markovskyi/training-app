# OVERLOAD

A personal, mobile-first training-log web app for two users. Log workouts
set-by-set, browse history, follow a planned next workout, and see
progress/regress analytics. RU/EN/DE UI.

Stack: Next.js 16 (App Router) · PostgreSQL via [Neon](https://neon.tech) ·
Drizzle ORM (`neon-serverless`) · Auth.js v5 (Credentials + JWT) · Tailwind v4.

## Prerequisites

- Node.js **20.9+**
- A [Neon](https://neon.tech) project (free tier works) - dev and prod both
  connect to a Neon branch; there is no local-Postgres path (see
  `docs/plans/2026-07-03-training-app-overload-mvp.md` Task 2 for why).

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in:

   - `DATABASE_URL` - a Neon branch connection string (create a `dev` branch
     for local work and a separate `test` branch for running tests).
   - `AUTH_SECRET` - generate with `npx auth secret`.
   - `AUTH_TRUST_HOST=true` (required for local, non-HTTPS dev).
   - `SEED_PRIMARY_EMAIL` / `SEED_PRIMARY_PASSWORD` - your login.
   - `SEED_SECOND_EMAIL` / `SEED_SECOND_PASSWORD` - your partner's login.

   The seed script **fails closed**: outside `NODE_ENV=development` it
   refuses to run without both passwords set, so no default credential can
   ever ship to production.

3. Apply the schema and seed the two users + sample workouts:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000 (or the port shown, if 3000 is already in use
   on your machine - Next.js reads the `PORT` env var).

## Scripts

| Command | Does |
|---|---|
| `npm run dev` / `build` / `start` | Next.js dev / production build / start |
| `npm run lint` | ESLint |
| `npm test` | Vitest (unit + integration; DB-dependent tests skip cleanly without `DATABASE_URL`) |
| `npm run test:e2e` | Playwright E2E (needs a seeded DB and `SEED_*` env vars - see below) |
| `npm run db:generate` | Generate a Drizzle migration from `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations to `DATABASE_URL` |
| `npm run db:seed` | Seed the two users + sample workouts (idempotent) |

## Testing

Unit tests (`npm test`) run without any external dependency. Tests that need
a real database (`src/db/schema.test.ts`, `src/lib/queries.test.ts`, part of
`src/lib/actions.test.ts`) are gated with `describe.skipIf(!process.env.DATABASE_URL)`
and skip cleanly when it's unset - point `DATABASE_URL` at a Neon `test`
branch to run them.

E2E tests (`npm run test:e2e`) need the dev server, a seeded database, and
`SEED_PRIMARY_EMAIL`/`SEED_PRIMARY_PASSWORD`/`SEED_SECOND_EMAIL`/`SEED_SECOND_PASSWORD`
in the environment (Playwright's `webServer` starts `npm run dev` for you).

## Deploying to Vercel

1. Push this repo to GitHub and import it in [Vercel](https://vercel.com/new).
2. In the Neon console, create a **production** branch (separate from your
   `dev`/`test` branches) and copy its connection string.
3. In the Vercel project's Environment Variables, set: `DATABASE_URL` (the
   production Neon branch), `AUTH_SECRET`, and the four `SEED_*` variables
   (needed once, to run `npm run db:seed` against production - see below).
4. Deploy. Then run the migration and seed once against production, e.g. via
   `vercel env pull` locally followed by `DATABASE_URL=... npm run db:migrate
   && DATABASE_URL=... npm run db:seed` (or from a one-off Vercel CLI shell).

No `vercel.json` is needed - Next.js on Vercel is auto-detected with sane
defaults for this project.

## Project structure

- `src/db/` - Drizzle schema, client, seed data/script.
- `src/lib/` - domain layer: user-scoped queries, server actions, analytics,
  i18n, Zod schemas, auth session helper.
- `src/components/` - shared UI (`AppShell`, `AppHeader`, `BottomNav`) and
  per-screen components (`journal/`, `logging/`, `plan/`, `analytics/`).
- `src/app/` - routes: `/login`, `/` (Journal), `/session/[id]`, `/log`,
  `/plan`, `/analytics`.
- `e2e/` - Playwright specs.
- `docs/plans/` - the implementation plan this app was built from.
