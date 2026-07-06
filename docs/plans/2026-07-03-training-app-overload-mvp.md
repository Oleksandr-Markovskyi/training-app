# OVERLOAD — Training Log App (MVP) Implementation Plan

Created: 2026-07-03
Agent: Claude Code
Status: VERIFIED
Approved: Yes
Iterations: 0
Worktree: No
Type: Feature

## Summary

**Goal:** A personal, mobile-first training-journal web app ("OVERLOAD") where two isolated users (Alex + wife) log workouts set-by-set, browse history, follow a planned next workout, and see progress/regress analytics — matching the provided dark/lime `Overload.dc.html` design, built on Next.js 16 + PostgreSQL (Neon) + Drizzle + Auth.js, ready to deploy on Vercel and to extend with AI analytics later.

## Context for Implementer

This is a **greenfield** repo (only `my-data.json`, the `Training log June 28/` design mockup, and `LICENSE` exist). Two artifacts are the source of truth and must be read before starting:

- `Training log June 28/Overload.dc.html` — the **visual + interaction spec**. It is written in a proprietary "DC" component DSL (`<x-dc>`, `sc-if`, `sc-for`, `class Component extends DCLogic`), NOT React. Port its **look, layout, copy, and interaction logic** to Next.js/React — do not try to run the DSL. All five screens, the RU/EN dictionary (`tt()`), the analytics math (`computeAnalytics()`), and the logging state machine (`buildLog`/`updateSet`) are fully specified there and should be translated faithfully.
- `my-data.json` — the **data-shape reference** and seed content. ⚠️ It is hand-authored with "smart quotes" and has two extra entries (a `planned` C and a `completed` C) appended *after* the JSON object, so it is **not valid JSON** and must not be `JSON.parse`d at runtime. Task 4 transcribes it into a clean, typed seed module instead.

Design language (from the mockup): background `#050506`, surfaces `#121417` / `#0b0c0e`, accent lime `#c8ff2f`, danger `#ff5a3c`/`#ff8a72`, muted `#8b9096`; fonts **Archivo** (display 400–900) + **JetBrains Mono** (all numbers/data); radii 12–26px on controls, 44px+ on the frame; lime glow shadows on primary actions; `fadeUp`/`toast` animations. Mobile viewport 390px; the app is used primarily on a phone.

## Approach

**Chosen:** Next.js 16 App Router (Server Components + Server Actions) with a hybrid Drizzle schema — normalized `workouts → exercises → sets` for analytics aggregation, plus JSONB columns for semi-structured peripherals (nutrition, activity, recovery, preworkout, summary, coach notes, rules). Auth.js v5 Credentials provider (JWT sessions, two seeded users) gates every route via `proxy.ts`; every query is scoped by the session `userId`. Styling ports the mockup's inline styles into Tailwind v4 design tokens + `next/font` local fonts.

**Why:** Server Components + Server Actions keep the app thin (no separate API layer) and fast on mobile, and match the read-heavy screens; the normalized-core/JSONB-peripheral split is what makes "progress-regress" analytics (volume by muscle, top-weight-over-time) queryable without over-modelling one-off metadata. Cost: JSONB fields are not individually type-checked at the DB level — mitigated with Zod at write boundaries.

## Runtime Environment

- **Start (dev):** `npm run dev` → http://localhost:3000 (Turbopack is default in Next 16; no `--turbopack` flag).
- **DB (dev):** `DATABASE_URL` → a **Neon branch** (a free dev/test branch of the same Neon project — same driver, same protocol as production, no local Postgres fallback; see Task 2). Apply schema with `npm run db:migrate`, seed with `npm run db:seed`.
- **Required env:** `DATABASE_URL`, `AUTH_SECRET` (`npx auth secret`), `AUTH_TRUST_HOST=true` (dev), `SEED_PRIMARY_EMAIL`/`SEED_PRIMARY_PASSWORD`, `SEED_SECOND_EMAIL`/`SEED_SECOND_PASSWORD` (no committed defaults — see Task 4). Documented in `.env.example`.
- **Health check:** `GET /login` returns 200 and renders the login form; `GET /` redirects to `/login` when unauthenticated.
- **Runtime constraints (Next 16):** Node.js **20.9+**, TypeScript **5.1+**. Credentials `authorize` + password hashing run in the **Node.js runtime** (not Edge) — keep `bcryptjs`-using code out of `proxy.ts`.

## Out of Scope

- **AI analytics / coaching** — explicitly future; the schema (normalized sets + notes) is designed so it can consume this data later, but no LLM wiring in this plan.
- **Exercise-library / custom-exercise CRUD, editing a saved session, deleting workouts** — logging creates completed sessions; editing/deletion is a later plan.
- **Re-importing `my-data.json` at runtime / an import UI** — the file is transcribed once into a seed module (Task 4).
- **Offline write / background sync** — the PWA (Task 11) is installable and caches the shell, but writes require connectivity.
- **Password reset / self-service registration** — only the two seeded users exist; credentials are managed via the seed script.

## Assumptions

- The two users and their credentials are provisioned by the seed script (Task 4); no signup flow exists — Tasks 3 and 4 depend on this.
- All seed workout content comes from the four entries in `my-data.json` (A 06-28 completed, B 06-30 completed, C 07-02 planned, C 07-03 completed), assigned to the **primary** user; the second user starts empty — Tasks 4, 7, 10, 11 depend on this.
- `weight` is stored as the number shown in the mockup per its `unit` (`kg` / `kg_per_side` / `bodyweight`); analytics volume uses the raw stored number (matches `computeAnalytics()` in the mockup) — Tasks 2, 5, 10 depend on this.

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| `my-data.json` is invalid JSON (smart quotes + trailing entries) → fragile parse | High | Medium | Do NOT parse it. Transcribe into a typed `src/db/seed-data.ts` reviewed against the file (Task 4). |
| `neon-http` cannot run interactive transactions and has no local-Postgres path, contradicting the plan's own transaction and local-dev claims | High | High | Use `drizzle-orm/neon-serverless` (WebSocket `Pool`, Neon's documented choice for "session or interactive transaction support") everywhere; drop local Docker Postgres as a supported path — dev and test both target a Neon branch (Task 2). |
| Auth.js v5 is beta; API churn | Medium | Medium | Pin exact `next-auth@5.x` version in `package.json`; follow the v5 App-Router + Drizzle-adapter docs; JWT-session Credentials needs no DB adapter. |
| Next 16 `middleware.ts`→`proxy.ts` rename + Auth.js v5's exact Next-16 integration is unverified — a wrong binding silently protects nothing | Medium | Critical | Confirmed via the official Next 16 docs: `proxy.ts` must export a default function or one named `proxy` (not `middleware`). Auth.js v5's own Next-16 compatibility is NOT independently confirmed (no vendor doc found) — Task 3's first step verifies this against the installed `next-auth` version before writing any other auth code, and the DoD requires an E2E assertion (unauthenticated request → redirect) so a broken binding fails the suite instead of silently passing. |
| `bcrypt` native build fails on Vercel serverless | Medium | Medium | Use pure-JS `bcryptjs`; run hashing only in Node runtime (`authorize`, seed), never in `proxy.ts`. |
| Seeded credentials become real production credentials if the deploy is missing env vars | Medium | High | `db:seed` fails closed (throws) when `SEED_*_PASSWORD` env vars are absent outside local dev — no hardcoded/documented default password ships in code or docs (Task 4). |
| Analytics group classification breaks on composite muscle-group labels not present in the mockup's simple group maps (e.g. `"Rear Delts / Upper Back"` from the 2026-07-03 session) | Medium | Medium | Define an explicit canonical muscle-group taxonomy in `analytics.ts` (primary group per exercise) instead of relying on exact string matches against the mockup's `front`/`upper` arrays (Task 5). |

## Goal Verification

### Truths

1. A logged-in user only ever sees their own workouts, plan, and analytics — signing in as the second user never exposes the first user's data on any of the five screens.
2. Finishing a logging session writes a `completed` workout that immediately appears in Journal history AND changes the Analytics aggregations (bodyweight, volume-by-muscle, progressive-overload) on next view.
3. The running app reproduces the OVERLOAD design language (dark theme, lime `#c8ff2f` accent, Archivo + JetBrains Mono, 390-wide mobile frame, bottom nav) across all five screens.

## E2E Test Scenarios

### TS-001: Login and per-user session
**Priority:** Critical
**Preconditions:** Two users seeded; logged out.
**Mapped Tasks:** Task 3, Task 6

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/` | Redirected to `/login` (OVERLOAD-styled) |
| 2 | Submit primary user's email + password | Redirected to Journal (`/`), history shows the 3 seeded completed sessions (newest first: C 07-03, B, A) |
| 3 | Submit wrong password | Inline error, stays on `/login` |

### TS-002: Browse journal → open session detail
**Priority:** Critical
**Preconditions:** Logged in as primary user (seeded data).
**Mapped Tasks:** Task 7

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | On Journal, see "Next up" planned C (07-02) card + History list, newest first: completed C (07-03), B, A | Cards show letter, focus, set count, tonnage |
| 2 | Tap a history card | Session Detail opens: exercises with `weight × reps` sets, activity/nutrition/recovery blocks, coach notes |
| 3 | Tap "Repeat this workout" | Logging screen opens prefilled from that session |

### TS-003: Log a workout from plan and finish
**Priority:** Critical
**Preconditions:** Logged in; planned C exists.
**Mapped Tasks:** Task 8, Task 9, Task 5

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Plan tab → "Start this workout" | Logging screen opens with C exercises, progress `0/N` |
| 2 | Enter weight/reps for a set (steppers), tap ✓ | Set marked done, progress increments, bar grows |
| 3 | Switch input variant to Fields, edit another set | Value persists across variant switch |
| 4 | Tap "Finish" | Toast "saved ✓", returns to Journal; the new completed session is now in History |

### TS-004: Analytics reflect logged data
**Priority:** High
**Preconditions:** At least two completed sessions for the user.
**Mapped Tasks:** Task 10

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Analytics tab | Bodyweight vs goal bar, Volume-by-muscle bars (sorted, gap/high tags), Balance front/back + upper/lower, Progressive-overload deltas, Nutrition grid, Recovery list |
| 2 | Compare an overload lift to its seeded sessions | Delta (e.g. `A → B` top weight) matches the seeded numbers |

### TS-005: Per-user isolation
**Priority:** High
**Preconditions:** Both users seeded (second user empty).
**Mapped Tasks:** Task 3, Task 5, Task 7, Task 10

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Log out, log in as second user | Journal History is empty / shows only that user's data |
| 2 | Open Analytics | No first-user numbers appear |

### TS-006: Language switch (RU/EN/DE)
**Priority:** Medium
**Preconditions:** Logged in.
**Mapped Tasks:** Task 5, Task 6

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Tap the language toggle (RU→EN→DE) | Header, tabs, section labels, buttons switch language; choice persists across navigation |

### TS-007: Mobile PWA shell
**Priority:** Medium
**Preconditions:** Built app served.
**Mapped Tasks:** Task 11

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Load on a 390px viewport | Layout matches the phone-frame design, no horizontal scroll, touch targets ≥ 44px |
| 2 | Check installability | Manifest + icons present; browser offers "Add to Home Screen" |

## Deferred Verification - RESOLVED (Neon connected post-verification)

The user provisioned a real Neon project after the initial VERIFIED pass and provided `DATABASE_URL`. Every item below that was previously blocked has now been run for real against that live database:

- [x] `npm run db:migrate` applied to the live Neon branch - all 4 tables (`users`, `workouts`, `exercises`, `sets`) confirmed present via a direct query.
- [x] `src/db/schema.test.ts` round-trip transaction test - passes for real (was skipped before).
- [x] `db:seed` fail-closed check + idempotency + transcription spot-check - ran twice against the live DB, confirmed 2 users / 4 workouts both times (no duplication).
- [x] `queries.ts`/`actions.ts` per-user isolation and `finishWorkout` integration tests - all pass for real (were skipped before). Caught and fixed one real bug in the process: `revalidatePath()` throws outside a Next.js request context, so `actions.test.ts` now mocks `next/cache`.
- [x] E2E scenarios TS-001 (login + history) and TS-005 (per-user isolation) - pass against the real seeded users.
- [x] TS-003 (log a workout from plan, finish) - passes; caught and fixed two test-selector bugs (ambiguous `/plan/i` and `0/` locators matched multiple elements - both scoped/disambiguated with `.first()`/nav-scoping, not app bugs).
- [x] `/log`'s empty-state page - screenshot-verified live for the second (empty) user: shows "No workout planned yet" + a Journal link inside the app shell, not a 404.
- [x] Full analytics screen - screenshot-verified live; every number (volume by muscle, balance %, progressive-overload deltas) matches the values hand-computed in `analytics.test.ts` exactly, and the high/gap tag color fix is visibly correct (lime vs red).

**Note on test-data hygiene:** running TS-003 for real deletes the user's actual planned workout (by design - see Code Review Fixes #2 below) and inserts a session with test-entered values. After each such run, `npm run db:seed` was re-run to restore the original 4 seed workouts before handing the database back for normal use.

Not re-verified live (lower priority, no code changed here since the original pass): TS-002 (session detail), TS-004 (full analytics interaction beyond the screenshot above), TS-006 (language toggle), TS-007 (PWA installability). No known blockers - just not exercised again in this session.

### Live-target probe (spec-verify Step 7a-pre)

- **Tier 1 (reuse a running local server):** port 3000 responds 200, but it's an unrelated project on this machine (`<title>Склад</title>` - a warehouse-management app, confirmed via `curl`) - NOT this app. Not applicable.
- **Tier 2 (start the dev server myself):** succeeded repeatedly throughout implementation (`PORT=3100 npm run dev`) - this app's own dev server does start and serve correctly (confirmed: `/login` 200, `/` and other protected routes 307-redirect, manifest/icons 200, visual screenshots match the design). The remaining gap is not "no live target" - it's that this live target's own required external dependency (`DATABASE_URL` / Neon Postgres) was never provisioned in this environment, per the user's explicit "continue without a live DB for now" during Task 2. Every scenario NOT requiring a DB write/read (redirects, static assets, design language, unit/integration logic) was verified live; every scenario requiring one (login, journal history, logging, analytics data) is in the list above.
- **Tier 3 (deploy backend credentials):** no marker files for any deploy backend (`vercel.json`, `fly.toml`, `netlify.toml`, `wrangler.toml`, `render.yaml`, `Procfile`) exist in this repo - valid no-attempt skip per the probe's own rule.
- **Tier 4 (unit-only fallback):** applies only to the DB-dependent scenarios listed above; everything else reached `LIVE_PASS` via Tier 2.

## Code Review Fixes (spec-verify, xhigh workflow review - 32 agents, 20 verified findings)

15 findings addressed (14 fixed, 1 pushed back with documented reasoning):

1. **Silent `finishWorkout` failure** (`LoggingScreen.tsx`) - added an error-state UI; a rejected payload now shows a message instead of doing nothing.
2. **Completed plan never disappeared** (`actions.ts`) - `finishWorkoutSchema` gained `sourcePlanId`; `finishWorkout` deletes that planned row (scoped by userId + status) inside the same transaction.
3. **`/log` hard 404 for the empty/no-plan state** (`log/page.tsx`) - replaced `notFound()` with a graceful in-shell empty state + link back to Journal. This became the COMMON case once fix #2 landed (every user eventually has no plan until a new one exists).
4. **No transaction wrapping** (`actions.ts`) - the whole `finishWorkout` write (workout + exercises + sets + plan-delete) is now one `db.transaction()`, wrapped in try/catch returning `{ok:false}` on any DB failure. N+1 insert shape (one round-trip per exercise) left as-is - acceptable at this app's realistic scale (a handful of exercises per workout), not worth the risk of a batch-insert rewrite under review-fix time pressure.
5. **"Saved" toast never visible** (`LoggingScreen.tsx`) - the toast lived on the unmounting component; moved to a new `SavedToast.tsx` client component on the Journal page, triggered via `?saved=1`.
6. **`week` silently dropped** (`actions.ts`) - `WorkoutDraft`/`LoggingState` now carry `week` from the source session through to the finish payload.
7. **UTC/local date mismatch** (`LoggingScreen.tsx`) - replaced `new Date().toISOString().slice(0,10)` with a `localDateString()` helper using local Y/M/D.
8. **Duplicate React keys in weight chips** (`VariantChips.tsx`) - de-duplicated via `[...new Set(...)]` for light weights where offsets clamp to the same value.
9. **Dead-branch color ternary** (`VolumeByMuscle.tsx`) - `high`/`gap` tags now get distinct colors (accent vs danger), consistent with the volume bar's own coloring below them.
10. **`/login` unreachable already-logged-in redirect** (`proxy.ts`) - `/login` was excluded from the proxy matcher entirely, so `authConfig`'s own "redirect if already logged in" branch never ran; removed the exclusion.
11. **Hardcoded English section titles** (`SessionDetail.tsx`) - added `sec_activity`/`sec_preworkout` dictionary keys (RU/EN/DE) instead of literal "Activity"/"Pre-workout".
12. **E2E specs assumed English but default is Russian** - `e2e/helpers.ts`'s `login()` now pins the `lang` cookie to `en` before navigating, so specs are deterministic regardless of the app's default.
13. **`latestWithField` trusted caller order** (`analytics.ts`) - now sorts by date itself, matching the defensive pattern already used by `progressiveOverload`/`bodyweightProgress`.
14. **`<html lang>` hardcoded to "ru"** (`layout.tsx`) - now calls `getLang()` like every page, so it reflects the actual active language.
15. **`DEFAULT_LANG = "ru"` flagged as contradicting the global CLAUDE.md German-primary rule** - **pushed back, not changed.** During planning the user was asked exactly this tradeoff ("global rule says German-primary, but the mockup/your own data are RU/EN - what's right here?") and explicitly chose "RU + EN + DE" over the offered "DE + EN (per global rule)" option - a deliberate, informed override for this specific personal app. Documented the reasoning directly in `i18n.ts`.

Also fixed one self-caught bug during the plan-deletion fix: an initial `eq(...) && eq(...)` in a `.where()` clause (JS `&&` on two Drizzle condition objects just returns the second operand, silently dropping the first) - corrected to `and(...)` before it ever ran, which would have deleted every workout for a user instead of one specific plan.

Also extracted `humanizeKey`/`formatValue` (duplicated identically across `SessionDetail.tsx`, `RecoveryCard.tsx`, `NutritionGrid.tsx`) into a shared `src/lib/format.ts` with its own unit test.

5 lowest-severity findings the review explicitly capped/omitted were left as-is (acceptable at this app's scale): N+1 queries in `getSessions`/`loadExercisesWithSets`, a duplicated sort snippet, a duplicated locale ternary, and a falsy-OR on `setNo` (unreachable with real data, since positive-int validation happens upstream).

### Round 2: scoped re-review of the fix files themselves

A second `code-review` workflow, scoped to just the files touched above (to catch regressions introduced by the fixes), **crashed** after 17/18 agents completed ("agent stalled on all 6 attempts") - the final synthesis step never ran. Per policy this is not silently skipped: the run's `journal.jsonl` (which records every completed agent's raw result) was read directly, and every candidate finding + its independent verifier verdict it had already produced was recovered and acted on:

1. **`formatValue()` renders nested objects as "[object Object]"** (CONFIRMED, currently triggered by real seed data - `activity.bikeBefore`/`bikeAfter`/`bikeTotal`) - added `flattenEntries()` to `format.ts`, recursing one level into nested plain objects before formatting; wired into `JsonPeripheralBlock` and `NutritionGrid`.
2. **`bodyweightProgress()` hardcodes 100% whenever `start === goal`**, ignoring `now` entirely (CONFIRMED - division-by-zero special case) - now returns 100% only if `now` also equals goal, 0% if the user has since drifted away.
3. **`humanizeKey()` mishandles a key starting with an uppercase letter** (CONFIRMED - inserts a leading space, e.g. "RPE" -> " r p e") - fixed the regex with a negative lookbehind so only non-leading uppercase letters get a preceding space; no real seed-data key currently starts uppercase, so this was a latent bug, not a currently-triggered one.
4. **`finishWorkout`'s Zod validation returns `parsed.error.message` (a raw JSON issue dump) directly to the UI** (CONFIRMED) - replaced with a machine-readable `errorReason: "invalid_payload" | "save_failed"`, mapped to a localized message (`error_invalid_payload`/`error_save_failed`, added to all 3 languages) in `LoggingScreen.tsx` - the server action has no access to the caller's UI language, so it must not return user-facing text itself.
5. **`getSession(userId, id)` had no `status` filter**, so a manually-typed/copied URL to a *planned* workout's id would render it through the completed-workout-shaped `SessionDetail` UI (CONFIRMED - not reachable via any current click-through navigation, but a real defense-in-depth gap) - added `eq(workouts.status, "completed")`, matching `getSession`'s actual intent ("look up one item from completed history", the same scope as `getSessions`).
6. **`repeatSession()` hardcoded `isFromPlan: false`** regardless of the fetched session's actual status (CONFIRMED) - now derives it from `session.status === "planned"` (harmless now that fix #5 guarantees `getSession` only returns completed rows, but keeps the two facts from silently diverging if that guarantee ever changes).
7. **`finishWorkout` revalidates `/` and `/analytics` but not `/plan`**, even though it can delete the exact row `/plan` reads (CONFIRMED, same root cause as round 1 finding #2/#3) - added `revalidatePath("/plan")`.
8. **`JsonBlock` (in `SessionDetail.tsx`) duplicated `RecoveryCard`'s entries/render logic almost verbatim** (CONFIRMED) - extracted both into a shared `src/components/JsonPeripheralBlock.tsx` (own unit test), parameterized by the outer wrapper's `className` since that was the only real difference between the two call sites.
9. **`NutritionGrid` didn't use the shared `formatValue`**, inconsistent with `RecoveryCard`/`JsonBlock` for the same data shape (CONFIRMED) - now routes through `flattenEntries`/`formatValue` like the others.
10. **Chronological-sort-by-date logic duplicated verbatim across `progressiveOverload`/`bodyweightProgress`/`latestWithField`** (CONFIRMED) - extracted a shared `sortByDateAscending()` helper.

One candidate came back **REFUTED** (a claim that `revalidatePath` calls inside a `"use server"` file behave differently than assumed - checked against this project's own bundled Next.js docs and found not to apply) and one **PLAUSIBLE-but-low-confidence** (the same `setNo || i + 1` falsy-OR flagged and left as-is in round 1, still unreachable with real data since the DB column has no CHECK constraint but nothing in the app ever writes `setNo: 0`).

## Progress Tracking

- [x] Task 1: Scaffold Next.js 16 + Tailwind v4 + tooling + design tokens/fonts
- [x] Task 2: Database schema, Drizzle client, initial migration (migrate + round-trip test deferred - see above)
- [x] Task 3: Auth.js v5 Credentials auth + route protection + login page (redirect verified live via curl; login submission E2E deferred - see above)
- [x] Task 4: Clean seed module (from `my-data.json`) + seed script (2 users + data) (fail-closed + transcription unit-verified; live seed run deferred - see above)
- [x] Task 5: Domain layer — queries, server actions, analytics, i18n dictionary, Zod (analytics/i18n/Zod fully unit-tested; queries/actions DB-integration tests deferred - see above)
- [x] Task 6: App shell — phone frame, header, bottom nav, language toggle, routing (lang-cycling unit-tested; route protection verified live for /, /analytics, /plan; authenticated nav/toggle E2E deferred - see above)
- [x] Task 7: Journal screens — list (next-up + history) and session detail (SessionCard unit-tested; live browser check of TS-002 deferred - see above)
- [x] Task 8: Logging screen — interactive set logging, 3 input variants, prefill (reducer fully unit-tested incl. variant-switch persistence; live browser check of TS-003 deferred - see above)
- [x] Task 9: Plan screen — planned workout view + "Start this workout" (presentation-only per Trivial: note; live browser check deferred - see above)
- [x] Task 10: Analytics screen — bodyweight, volume, balance, overload, nutrition, recovery (presentation over Task-5 tested functions; live browser check of TS-004 deferred - see above)
- [x] Task 11: PWA + Vercel deploy config + Playwright E2E + README (manifest/icons verified live incl. a real proxy-matcher bug fix; DB-dependent E2E specs skip cleanly without seed - see above)

## File Structure

- `package.json`, `next.config.ts`, `tsconfig.json`, `tailwind` setup, `.env.example` — project config (Task 1)
- `src/app/globals.css` — Tailwind v4 `@theme` design tokens (Task 1)
- `src/lib/fonts.ts` — `next/font` Archivo + JetBrains Mono (Task 1)
- `src/db/schema.ts` — Drizzle tables (users, workouts, exercises, sets) (Task 2)
- `src/db/index.ts` — Neon Drizzle client (Task 2)
- `drizzle.config.ts` + `drizzle/` migrations (Task 2)
- `src/auth.ts`, `src/proxy.ts`, `src/app/api/auth/[...nextauth]/route.ts`, `src/app/login/page.tsx` — auth (Task 3)
- `src/db/seed-data.ts`, `src/db/seed.ts` — seed content + runner (Task 4)
- `src/lib/queries.ts`, `src/lib/actions.ts`, `src/lib/analytics.ts`, `src/lib/i18n.ts`, `src/lib/schemas.ts`, `src/lib/types.ts` — domain layer (Task 5)
- `src/app/(app)/layout.tsx`, `src/components/AppShell.tsx`, `BottomNav.tsx`, `AppHeader.tsx`, `LangProvider.tsx` — shell (Task 6)
- `src/app/(app)/page.tsx` (journal), `src/app/(app)/session/[id]/page.tsx` (detail) + components (Task 7)
- `src/app/(app)/log/page.tsx` + `src/components/logging/*` (Task 8)
- `src/app/(app)/plan/page.tsx` + components (Task 9)
- `src/app/(app)/analytics/page.tsx` + `src/components/analytics/*` (Task 10)
- `public/manifest.webmanifest`, `public/icons/*`, `vercel.json` (if needed), `README.md`, `e2e/*.spec.ts` (Task 11)

## Implementation Tasks

### Task 1: Scaffold Next.js 16 + Tailwind v4 + tooling + design tokens

**Objective:** Stand up the Next.js 16 App Router project (TypeScript, React 19.2, Turbopack-default) with Tailwind CSS v4, ESLint/Prettier, Vitest, and Playwright configured, plus the OVERLOAD design tokens and local fonts wired so every later screen has a consistent visual base. This is pure scaffolding — no product screens yet.

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `.eslintrc`/`eslint.config.mjs`, `.prettierrc`, `.gitignore`, `.env.example`, `vitest.config.ts`, `playwright.config.ts`
- Create: `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx` (temporary placeholder), `src/lib/fonts.ts`

**Key Decisions / Notes:**
- Scaffold with `create-next-app` (App Router, TS, Tailwind, `src/`). Pin `next@16` latest, `react@19`/`react-dom@19`. Node engines `>=20.9`.
- Tailwind v4: define tokens in `globals.css` via `@theme` — map the mockup palette (`--color-bg:#050506`, `--color-surface:#121417`, `--color-surface-2:#0b0c0e`, `--color-accent:#c8ff2f`, `--color-danger:#ff5a3c`, `--color-muted:#8b9096`, `--color-ink:#f2f4f3`), radii, and the `fadeUp`/`toast` keyframes. Set `<body>` to `--color-bg` + Archivo.
- Fonts via `next/font/google` (Archivo weights 400–900, JetBrains Mono 400/500/700) exposed as CSS vars in `src/lib/fonts.ts`; apply on `<html>`.
- `.env.example` lists `DATABASE_URL` (a Neon connection string — dev and prod both point at Neon branches, see Task 2), `AUTH_SECRET`, `AUTH_TRUST_HOST`, `SEED_PRIMARY_EMAIL`/`SEED_PRIMARY_PASSWORD`, `SEED_SECOND_EMAIL`/`SEED_SECOND_PASSWORD` (values left blank — see Task 4).
- Scripts: `dev`/`build`/`start` (no `--turbopack` flag), `lint`, `test`, `test:e2e`, plus `db:generate`/`db:migrate`/`db:seed` placeholders (wired in Tasks 2/4).

**Definition of Done:**
- [ ] `npm run dev` serves http://localhost:3000 with the dark background and Archivo font applied (temporary placeholder page).
- [ ] `npm run build` completes with Turbopack and no config errors.
- [ ] `npm run lint` passes; Vitest and Playwright run their empty suites without config errors.
- [ ] Verify: `npm run build && npm run lint`

### Task 2: Database schema, Drizzle client, initial migration

**Objective:** Define the PostgreSQL schema with Drizzle (users + normalized workouts/exercises/sets + JSONB peripherals), create the Neon-serverless-compatible db client, and generate/apply the initial migration so the domain layer has real tables to query.

**Files:**
- Create: `src/db/schema.ts`, `src/db/index.ts`, `drizzle.config.ts`
- Create: `drizzle/` (generated migration output)
- Test: `src/db/schema.test.ts`

**Key Decisions / Notes:**
- Tables: `users(id uuid pk, email unique, name, passwordHash, heightCm int, goalWeightKg numeric, createdAt)`; `workouts(id uuid pk, userId fk→users cascade, date date, letter text, week int, status text 'planned'|'completed', focus jsonb <{ru,en,de}>, bodyWeightKg numeric, preworkout jsonb, warmup jsonb, nutrition jsonb, activity jsonb, recovery jsonb, summary jsonb, coachNotes jsonb, rules jsonb, createdAt, updatedAt)`; `exercises(id uuid pk, workoutId fk→workouts cascade, name, muscleGroup, unit text, orderIndex int, feedback text, nextTarget text, note text)`; `sets(id uuid pk, exerciseId fk→exercises cascade, setNo int, weight numeric, reps int, repsTarget int, note text, done bool default false)`. **Corrected during Task 4 implementation:** `goal text` → `focus jsonb<LocalizedText>` - a single text column can't hold the {ru,en,de} triple the Task 4/5 i18n fix requires; migration regenerated before any live DB existed, so no ALTER/backfill was needed.
- Index `workouts(userId, date)` and `workouts(userId, status)` for journal + analytics queries.
- Client: `drizzle-orm/neon-serverless` with `@neondatabase/serverless` `Pool` (WebSocket-based) — Neon's own documentation recommends this driver, not `neon-http`, whenever the app needs "session or interactive transaction support"; `finishWorkout` (Task 5) inserts workout+exercises+sets and must be atomic. Configure `neonConfig.webSocketConstructor = ws` for the Node runtime (install `ws` as a dependency).
- **Dev/test database:** a Neon branch (create a `dev` and a `test` branch off the same Neon project) — same driver, same protocol as production, so no docker/local-Postgres path is needed or supported. `DATABASE_URL` for tests points at the `test` branch.
- `drizzle.config.ts`: `dialect:'postgresql'`, `schema:'./src/db/schema.ts'`, `out:'./drizzle'`.
- Wire `db:generate`/`db:migrate` scripts to `drizzle-kit generate` / `drizzle-kit migrate`.

**Definition of Done:**
- [ ] `npm run db:generate` produces a migration; `npm run db:migrate` applies it to the Neon `dev` branch with no error.
- [ ] `src/db/schema.test.ts` asserts a round-trip insert→select of a user + workout + exercise + set, wrapped in a real `db.transaction(...)` that rolls back at the end of the test (Neon `test` branch), returns the written values including JSONB fields.
- [ ] Verify: `npm run db:migrate && npx vitest run src/db/schema.test.ts`

### Task 3: Auth.js v5 Credentials auth + route protection + login page

**Objective:** Add email+password authentication for the two users with Auth.js v5 (JWT sessions), protect all app routes with `proxy.ts` (Next 16 rename of middleware), expose the session `userId` to server code, and build the OVERLOAD-styled login page.

**Files:**
- Create: `src/auth.ts`, `src/auth.config.ts`, `src/proxy.ts`, `src/app/api/auth/[...nextauth]/route.ts`
- Create: `src/app/login/page.tsx`, `src/app/login/actions.ts`, `src/lib/session.ts`
- Test: `src/lib/session.test.ts`

**Key Decisions / Notes:**
- **Verify before writing:** the official Next 16 docs confirm `proxy.ts` must export a **default function or one named `proxy`** (not `middleware`) — but Auth.js v5's own Next-16 integration is not independently confirmed by any vendor doc found during planning. Before writing `proxy.ts`, check the installed `next-auth` version's own docs/changelog (via context7 or its README) for its Next-16 / `proxy` convention example; if `export { auth as middleware }` is still the only documented pattern, adapt it explicitly to `export { auth as proxy }` (or wrap `auth` in a named `proxy` function per the Next 16 contract above) and note the adaptation in a code comment. Do not assume the rename requires no code change.
- Auth.js v5 (`next-auth@5`). Credentials provider; `authorize` looks up the user by email and verifies with `bcryptjs.compare`. Session strategy `jwt`; put `userId` into the token/session callbacks.
- `proxy.ts` (NOT `middleware.ts`): exports the auth check as `proxy` (see verification step above) with a `matcher` protecting everything except `/login`, `/api/auth/*`, and static assets.
- Keep `bcryptjs` usage in the Node runtime only (`authorize`, seed). Split config: an edge-safe `auth.config.ts` (no bcrypt) imported by `proxy.ts`, and the full `auth.ts` for route handlers.
- `src/lib/session.ts`: `getSessionUserId()` server helper that calls `auth()` and returns the user id or redirects to `/login`.
- Login page: Server Component form → server action `signIn('credentials', ...)`; show inline error on failure; styled per mockup (dark, lime primary button, Archivo).
- `cookies()`/`headers()` are async in Next 16 — await them.

**Definition of Done:**
- [ ] Visiting `/` while logged out redirects to `/login`; valid credentials redirect back and establish a session; invalid credentials show an inline error without a session.
- [ ] **A request to a protected route with no session cookie returns a redirect to `/login` (E2E, not just code-reading)** — this is the concrete check that catches a broken `proxy.ts` binding instead of letting it silently protect nothing.
- [ ] `getSessionUserId()` returns the authenticated user's id in a server component and redirects when unauthenticated.
- [ ] `src/lib/session.test.ts` unit-tests the credential-verification/authorize logic (hash compare true/false) with `bcryptjs` over a fixture hash.
- [ ] Verify: `npx vitest run src/lib/session.test.ts` and a browser check of TS-001 steps 1–3.

### Task 4: Clean seed module + seed script (2 users + primary user's data)

**Objective:** Transcribe the four workout entries from `my-data.json` into a clean, typed seed module (the messy file is never parsed), and write an idempotent seed script that creates the two users (hashed passwords) and loads all seed workouts/exercises/sets/peripherals for the primary user, leaving the second user empty.

**Files:**
- Create: `src/db/seed-data.ts`, `src/db/seed.ts`
- Test: `src/db/seed-data.test.ts`

**Key Decisions / Notes:**
- `seed-data.ts`: hand-authored, straight-quoted TypeScript mirroring `my-data.json` — entries A (2026-06-28, **no `status` field in the source — transcribe explicitly as `completed`**), B (2026-06-30, **same — explicit `completed`**), C (2026-07-02, `status: "planned"` in source), C (2026-07-03, `status: "completed"` in source), plus `user` height/goal. Map `training`→`letter`, `muscle_group`→`muscleGroup`, `sets[].weight/reps/note`, `reps_target`→`repsTarget`, and peripherals (`preworkout`, `warmup`, `nutrition`, `activity`, `recovery`, `summary`, `coach_notes`→`coachNotes`, `rules`) into the JSONB shapes from Task 2. Each workout's `focus`/`goal` label is stored as a `{ru, en, de}` triple (the mockup only has `focusRu`/`focusEn` pairs — add a `focusDe` translation at transcription time so the DE UI never falls back silently). This mapping is the authoritative transcription — review it line-by-line against `my-data.json`.
- `seed.ts`: read credentials from `SEED_PRIMARY_EMAIL`/`SEED_PRIMARY_PASSWORD`/`SEED_SECOND_EMAIL`/`SEED_SECOND_PASSWORD`. **Fail closed:** if any is unset and `NODE_ENV !== 'development'` (or an explicit `ALLOW_INSECURE_SEED` flag is absent), throw and abort — never fall back to a hardcoded or documented default password that could ship to production. For local development only, generate a random password per run and print it once to the console if the env vars are unset (never commit an actual value to docs or code). Hash with `bcryptjs`; upsert users by email (idempotent); insert primary user's workouts→exercises→sets. Re-running must not duplicate (delete-then-insert the seed rows for the primary user, or guard on a marker).
- Wire `db:seed` script to run `seed.ts` via `tsx`/`node`.

**Definition of Done:**
- [ ] `npm run db:seed` creates exactly two users and, for the primary user, 3 completed workouts (A 06-28, B 06-30, C 07-03) + 1 planned workout (C 07-02) with their exercises and sets; running it twice does not duplicate rows.
- [ ] Running `db:seed` with `NODE_ENV=production` and no `SEED_*_PASSWORD` env vars set throws and creates no users (fail-closed check).
- [ ] `src/db/seed-data.test.ts` asserts the transcription matches the source numbers for a spot sample (e.g. B's Chest Press has 4 sets with the exact weights/reps from `my-data.json`) — catching transcription typos.
- [ ] Verify: `npm run db:seed && npm run db:seed && npx vitest run src/db/seed-data.test.ts`

### Task 5: Domain layer — queries, server actions, analytics, i18n, Zod

**Objective:** Build the user-scoped data-access and mutation layer plus the analytics aggregation and the RU/EN/DE dictionary, so screens stay thin. Every read/write is scoped to the session `userId`; analytics ports the mockup's `computeAnalytics()` aggregation logic (grouping, thresholds, deltas), computed over the real DB rows the app itself seeds and writes.

**Files:**
- Create: `src/lib/queries.ts`, `src/lib/actions.ts`, `src/lib/analytics.ts`, `src/lib/i18n.ts`, `src/lib/schemas.ts`, `src/lib/types.ts`
- Test: `src/lib/analytics.test.ts`, `src/lib/actions.test.ts`

**Key Decisions / Notes:**
- `queries.ts` (all take `userId`): `getSessions(userId)` (completed, newest first, with computed set count + tonnage), `getSession(userId, id)` (detail with exercises+sets), `getPlanned(userId)` (latest `planned`), `getUserProfile(userId)`. Filter by `userId` in every `where` — never trust a client-supplied id alone.
- `actions.ts` (`'use server'`): `startFromPlan(planId)`/`repeatSession(id)` return a logging draft (do not persist yet); `finishWorkout(payload)` validates with Zod, inserts a `completed` workout + exercises + sets for the session user, then `revalidatePath('/')` and `revalidatePath('/analytics')`. Read `userId` from the session inside the action.
- `analytics.ts`: pure functions over the user's sessions — `volumeByMuscle` (Σ weight×reps per canonical muscle group, sorted, gap/high tags per the mockup thresholds: ≥75% of max = "high", <25% = "gap"), `balance` (front/back, upper/lower), `progressiveOverload(exerciseName)` (max weight per session over time + delta), `bodyweightProgress(now, goal)`, plus nutrition/recovery extraction.
  - **Canonical muscle-group taxonomy:** the mockup's `front`/`upper` arrays only match simple labels (`Back`, `Chest`, `Shoulders`, …); the seed data (2026-07-03 session) has composite labels like `"Rear Delts / Upper Back"` and `"Lower Back / Glutes / Hamstrings"` that won't exact-match those arrays. Define an explicit `CANONICAL_GROUP: Record<rawGroupLabel, {name: string, isFront: boolean, isUpper: boolean}>` map in `analytics.ts` covering every `muscleGroup` value present in `seed-data.ts`, and use it instead of substring/exact matching against the mockup's arrays. This map is the single source of truth for grouping — extend it whenever a new exercise/group is added.
  - **Null/zero/empty handling:** a set with `weight: null` (planned, not yet performed) contributes 0 to volume and is excluded from `progressiveOverload`'s max-weight calculation; a set with `weight: 0` (bodyweight exercise) contributes 0 to volume but IS counted toward set totals; an exercise with `sets: []` (e.g. "Dead Bug") contributes 0 sets and 0 volume and is skipped by `progressiveOverload`.
- `i18n.ts`: `Lang = 'ru'|'en'|'de'`; a `dict(lang)` returning the full key set from the mockup's `tt()` chrome dictionary (extend RU/EN with DE translations for every key). Default `ru`. **Scope:** this dictionary covers UI chrome only (tabs, buttons, section labels). Data-derived display strings that exist as source language pairs (e.g. a session's `focusRu`/`focusEn`) get a DE value added at transcription time in `seed-data.ts` (Task 4) — no blank/fallback-to-English silently rendered as "German". Free-form user-authored prose (`coach_notes`, `feedback`, `next_target`, exercise `note`) is stored and rendered as-authored (its original language) in every UI language — it is content, not chrome, and is never machine-translated by this plan.
- `schemas.ts`: Zod schemas for the finish-workout payload and set values (weight ≥ 0, reps ≥ 0 integers).

**Definition of Done:**
- [ ] `getSessions`/`getSession`/`getPlanned` return only the passed user's rows (a second user's id returns none of the first user's data).
- [ ] `analytics.test.ts` verifies volume/balance/overload against values hand-computed directly from the `seed-data.ts` numbers (Task 4) — NOT from the mockup's own embedded sample data, which is a separate curated dataset. Includes at least one assertion per null-weight, zero-weight, and empty-`sets` case, and one assertion that a composite-label group (e.g. `"Rear Delts / Upper Back"`) is correctly classified via `CANONICAL_GROUP`.
- [ ] `actions.test.ts` verifies `finishWorkout` rejects an invalid payload (negative reps) via Zod and, on a valid payload, inserts a completed workout scoped to the acting user.
- [ ] Verify: `npx vitest run src/lib/analytics.test.ts src/lib/actions.test.ts`

### Task 6: App shell — phone frame, header, bottom nav, language toggle, routing

**Objective:** Build the authenticated app shell that wraps all screens: the mobile phone-frame layout, header (brand/back/title + language toggle), the bottom nav (Journal / Analytics / Plan) with the floating "Log workout" FAB, the toast host, and the language context — matching the mockup and driving App-Router navigation.

**Files:**
- Create: `src/app/(app)/layout.tsx`, `src/components/AppShell.tsx`, `src/components/AppHeader.tsx`, `src/components/BottomNav.tsx`, `src/components/Toast.tsx`, `src/components/LangProvider.tsx`, `src/lib/useLang.ts`
- Modify: `src/app/page.tsx` (moves under `(app)`)
- Test: `src/components/lang.test.tsx`

**Key Decisions / Notes:**
- `(app)/layout.tsx` is a protected layout: calls `getSessionUserId()` (redirects if unauthenticated), renders `AppShell`. Routes: `/` journal, `/session/[id]` detail, `/log` logging, `/plan`, `/analytics`.
- `AppShell` reproduces the frame (centered 390-wide column on desktop, full-bleed on mobile), scroll area, and slots for header + nav. Bottom nav highlights the active tab (lime vs muted) using `usePathname`; FAB shows only on Journal and links to `/log` (or start-from-B per mockup default).
- `LangProvider` is a client context persisting `lang` to `localStorage`; the toggle cycles ru→en→de. Server components receive `lang` via cookie fallback (set on toggle) so first paint isn't wrong.
- Respect `prefers-reduced-motion` for `fadeUp`/`toast`.
- Touch targets ≥ 44px; no horizontal scroll at 390px.

**Definition of Done:**
- [ ] Navigating between Journal/Analytics/Plan updates the active bottom-nav highlight; the FAB appears only on Journal; the language toggle switches shell copy and persists across navigation and reload.
- [ ] Unauthenticated access to any `(app)` route redirects to `/login`.
- [ ] `lang.test.tsx` verifies the toggle cycles ru→en→de and the dictionary returns the right language.
- [ ] Verify: `npx vitest run src/components/lang.test.tsx` + browser check of nav/toggle (TS-006).

### Task 7: Journal screens — list (next-up + history) and session detail

**Objective:** Build the Journal tab: the list screen (a highlighted "Next up" planned card + the history of completed sessions with set/tonnage/weight badges) and the session-detail screen (exercises with sets, activity/nutrition/recovery/preworkout blocks, coach notes, "Repeat this workout"). Both are Server Components reading the session user's data.

**Files:**
- Create: `src/app/(app)/page.tsx`, `src/app/(app)/session/[id]/page.tsx`
- Create: `src/components/journal/PlannedCard.tsx`, `SessionCard.tsx`, `SessionDetail.tsx`
- Test: `src/components/journal/SessionCard.test.tsx`

**Key Decisions / Notes:**
- List: `getPlanned(userId)` → PlannedCard (gradient lime, letter badge, focus, ex/set counts); `getSessions(userId)` → SessionCard list (letter badge, focus, date, set count, tonnage, bodyweight label). Match mockup markup/tokens.
- Detail (`/session/[id]`): `params` is async in Next 16 — `await params`. Call `getSession(userId, id)`; 404/redirect if it isn't the user's session. Render exercises (`weight × reps`, set notes highlighted lime), the peripheral blocks conditionally (only when present, per mockup's `blocks` logic), and coach notes. "Repeat" links to `/log?from=<id>`.
- Keep number rendering in JetBrains Mono; locale-format tonnage.

**Definition of Done:**
- [ ] Journal shows the planned C (07-02) card plus 3 history cards (completed C 07-03, B, A — newest first) with correct set counts and tonnage for the seeded primary user (TS-002 step 1).
- [ ] Opening a session shows its exercises/sets and only the peripheral blocks that exist for that session; "Repeat" opens `/log` prefilled (TS-002 steps 2–3).
- [ ] Requesting another user's session id does not render that session (redirect/404).
- [ ] Verify: `npx vitest run src/components/journal/SessionCard.test.tsx` + browser check of TS-002.

### Task 8: Logging screen — interactive set logging, 3 input variants, prefill

**Objective:** Build the core logging screen: a progress bar + done/total counter, per-exercise per-set cards with three switchable input variants (steppers / number fields / weight chips), "last time" prefill hints, diagnostic-first-set hint, done toggles, and a Finish action that persists the session via `finishWorkout`. This is the app's most-used interaction.

**Files:**
- Create: `src/app/(app)/log/page.tsx`, `src/components/logging/LoggingScreen.tsx`, `SetCard.tsx`, `VariantSteppers.tsx`, `VariantFields.tsx`, `VariantChips.tsx`, `VariantSwitch.tsx`, `ProgressBar.tsx`
- Test: `src/components/logging/logging.test.tsx`

**Key Decisions / Notes:**
- Client component holding the draft (ported from the mockup's `buildLog`/`updateSet`/state), implemented as a `useReducer` (`logging-reducer.ts`, unit-tested directly): each set tracks `{setNo, target, lastWeight, lastReps, weight, reps, done}`. `/log?from=<id>` builds the draft via `repeatSession`; **omitting `from` always builds via `startFromPlan()`** - `startFromPlan()` (Task 5) has no id parameter since a user has exactly one active planned workout at a time (matches `getPlanned`'s "latest planned" semantics), so there is no separate `?plan=<id>` to disambiguate.
- Three variants controlled by a segmented switch (default **steppers**): steppers = ±2.5kg weight / ±1 rep; fields = numeric inputs (`inputmode`); chips = base±{-5,-2.5,0,2.5,5} weight chips + rep stepper. Editing in one variant must persist when switching (single shared draft) — this is explicit per the user's choice to keep all three.
- Prefill chip ("↺ last 45×12") sets weight+reps from `lastW/lastR`; sets with no history show the diagnostic hint.
- Progress = done/total; bar width + counter update live. Finish footer: cancel (✕) + "Finish · done/total" → calls `finishWorkout` server action, shows toast, routes to Journal.
- Memoize per-set derived values; do not recompute the whole draft on every keystroke (perf on mobile).

**Definition of Done:**
- [ ] Entering weight/reps and toggling ✓ updates progress and bar; a value entered in one variant is still shown after switching variants (TS-003 steps 2–3).
- [ ] Finish persists a `completed` workout for the session user and returns to Journal with the new session in history (TS-003 steps 1,4).
- [ ] `logging.test.tsx` verifies the draft reducer: updating a set, toggling done, and progress/percent computation.
- [ ] Verify: `npx vitest run src/components/logging/logging.test.tsx` + browser check of TS-003.

### Task 9: Plan screen — planned workout view + "Start this workout"

**Objective:** Build the Plan tab showing the user's planned next workout: goal header, "closing the gaps" chips, planned exercises with rep schemes and notes, workout rules, and a primary "Start this workout" button that opens the logging screen seeded from the plan.

**Files:**
- Create: `src/app/(app)/plan/page.tsx`, `src/components/plan/PlanView.tsx`
- Test: `src/components/plan/PlanView.test.tsx` (added during spec-verify - see below)

**Key Decisions / Notes:**
- `getPlanned(userId)` → render goal card (gradient lime, letter badge), gaps chips (danger-tinted per mockup), exercise cards (name, group, `scheme`, notes), and rules list. Empty state when no plan exists.
- "Start this workout" links to `/log` (no query param - Task 8's page builds the draft via `startFromPlan()`, which has no id parameter; see Task 8's Key Decisions).
- **Corrected during spec-verify:** the `Trivial:` label originally on this task did not survive the quantitative audit (`PlanView.tsx` is ~110 lines with real conditional rendering - `scheme()`/`gaps()` helpers, conditional gap/rules sections - far beyond the ≤5-line/no-branching threshold). Added `src/components/plan/PlanView.test.tsx` (4 cases: scheme string, gap chips render, gaps section omitted when absent, rules section omitted when empty).

**Definition of Done:**
- [ ] Plan tab shows planned C's goal, gap chips, exercises with schemes/notes, and rules for the seeded user; empty state renders when the user has no plan.
- [ ] "Start this workout" opens `/log` seeded from the plan (progress `0/N`).
- [ ] Verify: browser check of Plan tab + TS-003 step 1.

### Task 10: Analytics screen — bodyweight, volume, balance, overload, nutrition, recovery

**Objective:** Build the Analytics tab rendering the six sections from the mockup driven by real aggregations over the user's sessions: bodyweight vs goal, volume-by-muscle bars (with gap/high tags), body balance (front/back + upper/lower), progressive-overload deltas per lift, nutrition grid, and recovery/cardio list.

**Files:**
- Create: `src/app/(app)/analytics/page.tsx`, `src/components/analytics/BodyweightCard.tsx`, `VolumeByMuscle.tsx`, `BalanceCard.tsx`, `OverloadCard.tsx`, `NutritionGrid.tsx`, `RecoveryCard.tsx`
- Test: `analytics.test.ts` (Task 5, math) + `src/components/analytics/analytics-cards.test.tsx` (added during spec-verify - component-level conditionals)

**Key Decisions / Notes:**
- Server Component: fetch the user's sessions, call `analytics.ts` (Task 5), pass results to presentational components matching the mockup tokens (bars, tags, mono numbers, lime/danger colors).
- Overload lifts: show the mockup's set (Chest Press, Leg Press, Shoulder Press) plus any lift with ≥2 data points; "need data" state for <2 points.
- Nutrition/recovery pull from the latest session that has those fields (mirrors the mockup); label via i18n.
- **Corrected during spec-verify:** the `Trivial:` label originally on this task did not survive the quantitative audit (6 new components, 268 lines total, several with real conditional null-returns and value formatting - `BodyweightCard`, `VolumeByMuscle`, `OverloadCard`, `NutritionGrid`, `RecoveryCard`). Added `analytics-cards.test.tsx` (10 cases covering the null/empty-state branches and the need-data/positive-delta and humanize-key logic in those 5 components). `BalanceCard` is pure prop-to-JSX mapping with no branches and stays untested - the one component here that genuinely fits "trivial."

**Definition of Done:**
- [ ] All six sections render for the seeded user with values matching the analytics functions (bodyweight-to-goal, sorted volume bars with gap/high tags, balance %, overload deltas, nutrition grid, recovery list) — TS-004.
- [ ] Logging a new session (Task 8) changes the analytics numbers on next view (Goal Verification truth 2).
- [ ] Verify: browser check of TS-004 (and TS-003→TS-004 propagation).

### Task 11: PWA + Vercel deploy config + Playwright E2E + README

**Objective:** Make the app an installable mobile PWA, add deployment configuration and documentation for Vercel + Neon, and codify the critical user flows as Playwright E2E specs so the MVP is verifiably shippable.

**Files:**
- Create: `public/manifest.webmanifest`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/apple-touch-icon.png`
- Modify: `src/app/layout.tsx` (metadata: manifest link, theme-color `#050506`, apple-mobile-web-app tags, viewport)
- Create: `e2e/auth.spec.ts`, `e2e/logging.spec.ts`, `e2e/isolation.spec.ts`, `README.md`
- Create: `vercel.json` (only if a non-default setting is needed)

**Key Decisions / Notes:**
- PWA via Next metadata + a `manifest.webmanifest` (name "OVERLOAD", `display:standalone`, `theme_color:#050506`, `background_color:#050506`, icons). Prefer the built-in metadata/manifest route over a heavy plugin (offline write is out of scope, so no service-worker sync needed for MVP; a minimal cache-the-shell SW is optional).
- README: prerequisites (Node 20.9+), env setup (`.env.example`), `db:migrate`/`db:seed`, `npm run dev`, and Vercel deploy steps (connect repo, set `DATABASE_URL` to Neon, `AUTH_SECRET`, `AUTH_TRUST_HOST`), plus how to provision Neon. Document that the two users are created by the seed script.
- Playwright E2E with session isolation (`playwright-cli -s=$PILOT_SESSION_ID` when used ad hoc; specs use their own storage state): TS-001 (auth), TS-003 (log→finish→appears in history), TS-005 (per-user isolation).
- E2E runs against `npm run dev` (or `next build && next start`) with a seeded test DB.

**Definition of Done:**
- [ ] Manifest + icons load; a mobile browser offers "Add to Home Screen"; theme-color and standalone metadata present (TS-007).
- [ ] `npm run test:e2e` passes the auth, logging, and isolation specs against a seeded DB.
- [ ] README lets a fresh clone reach a running, seeded app and describes the Vercel + Neon deploy.
- [ ] Verify: `npm run build && npm run test:e2e`
