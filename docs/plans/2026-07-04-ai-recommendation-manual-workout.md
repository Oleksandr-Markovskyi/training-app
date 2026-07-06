# AI Next-Workout Recommendation + Manual Workout Logging Implementation Plan

Created: 2026-07-04
Author: alex@thaloxsphere.com
Agent: Claude Code
Status: VERIFIED
Approved: Yes
Iterations: 0
Worktree: No
Type: Feature

## Summary

**Goal:** Extend OVERLOAD with three capabilities on top of the existing VERIFIED MVP: (1) confirm/polish the training-history cards, (2) a rule-based AI recommendation of what the next workout should be, and (3) a manual/freeform workout flow — pick an exercise from the known list or type a brand-new one, add sets with weight & reps for each set, and write a per-set comment.

## Context for Implementer

The MVP is complete and live (Neon DB seeded, primary user `bnc@ukr.net`). This plan adds features; it does **not** rebuild the MVP.

Current state relevant to each capability:

- **History cards already exist.** `src/app/(app)/page.tsx:51` renders a `SessionCard` per completed session under the "История" header. `getSessions()` (`src/lib/queries.ts:72`) returns `status='completed'` rows newest-first. Manual workouts (saved as `completed`) will land here automatically — no new list is needed.
- **No recommendation logic exists.** `/plan` (`src/app/(app)/plan/page.tsx`) and the Journal "Next up" slot only show the static seeded `getPlanned()` row. The analytics engine (`src/lib/analytics.ts`) already exposes `volumeByMuscle`, `balance`, `progressiveOverload` — reusable to compute a recommendation.
- **No manual/blank logging flow exists.** `/log` only calls `startFromPlan()` or `repeatSession(id)` (`src/lib/actions.ts`). There is no blank-start, no exercise picker, no dynamic add-set.
- **Per-set comments are already plumbed at every layer except the UI.** `sets.note` (`src/db/schema.ts:95`), `finishSetSchema.note` (`src/lib/schemas.ts:8`), `finishWorkout`'s insert (`src/lib/actions.ts:143` — `note: set.note`), and `SessionDetail` rendering (`src/components/journal/SessionDetail.tsx:57`) all handle `note`. Only two gaps remain: no UI captures a note, and `LoggingScreen.handleFinish` (`src/components/logging/LoggingScreen.tsx:52`) never forwards it.
- **⚠️ Pre-existing gap — app-logged workouts have a blank title.** `finishWorkout` never sets `workouts.focus`, so every workout logged through the app renders with an empty focus string on its `SessionCard`. `focus` is nullable JSONB `LocalizedText` (`src/db/schema.ts:47`) and `toSession` falls back to `{ru:"",en:"",de:""}` (`src/lib/queries.ts:56`). Fixing this is the "polish history cards" deliverable and is shared by the template flow and the new manual flow.

**No database migration is required** — `sets.note`, `exercises.note`, and `workouts.focus` columns already exist.

## Approach

Four user-confirmed decisions (planning Q&A, 2026-07-04):

1. **Recommendation engine = rule-based on analytics** (no LLM, no API key, deterministic, offline).
2. **History cards** — already exist; confirm + light polish (populate the blank focus title).
3. **Custom manual exercise** — muscle group is **picked from the known list** (`CANONICAL_GROUP`), so analytics stays correct.
4. **Comments** — **per-set only** (matches the literal request).

Guiding principles: reuse the existing `finishWorkout` server action, the Zod schemas, and the analytics pure-functions; keep the recommendation engine **prose-free** (returns structured data; the UI composes localized sentences from the i18n dictionary, exactly like the rest of the app). No new runtime dependencies.

### Recommendation algorithm (pure, testable)

`recommendNextWorkout(sessions: Session[], today: string): WorkoutRecommendation`

- `enoughData = sessions.length >= 1`; when 0 completed sessions → empty recommendation, UI shows a "log a workout first" state.
- For every muscle group present in history: compute `daysSince` (from `today` to the most recent session containing it) and reuse `volumeByMuscle` for volume/`tag`.
- Rank groups by a deterministic score (`daysSince` desc, tie-break lower volume first); take the top ~3 as `focusGroups`, each tagged with a `reason` (`"stale"` when `daysSince >= 7`, else `"low-volume"` when `tag === "gap"`, else `"balance"`).
- `suggestedExercises`: the user's own exercises hitting those groups (from history), with `lastWeight` (latest top working weight via the same logic as `progressiveOverload`) and `suggestedWeight = lastWeight + 2.5` when known; capped ~5 total.
- `balanceHint`: from `balance(sessions)` — `"add-back"` when `backPct < 40`, `"add-front"` when `frontPct < 40`, `"add-lower"` when `lowerPct < 35`, `"add-upper"` when `upperPct < 35`, else `null`.

### Manual workout flow

- New route `src/app/(app)/log/manual/page.tsx` (server) loads the exercise catalog + lang + dict, renders `ManualLoggingScreen` (client).
- `manual-logging-reducer.ts`: state is a list of exercises `{key, name, muscleGroup, unit, sets:[{key, weight, reps, note}]}`; actions `ADD_EXERCISE`, `REMOVE_EXERCISE`, `ADD_SET`, `REMOVE_SET`, `SET_NAME`, `SET_GROUP`, `SET_UNIT`, `SET_WEIGHT`, `SET_REPS`, `SET_NOTE`. Keys via `crypto.randomUUID()` in handlers (client-only).
- Exercise picker: a text input backed by a `<datalist>` of the user's past exercise names; selecting a known name auto-fills its muscle group + unit; a new name leaves the muscle-group `<select>` (options = `CANONICAL_GROUP` keys, localized) for the user to pick, unit defaults to `kg`.
- Each set row: weight + reps number inputs (reuse the `VariantFields` styling) + a note input.
- Finish → reuse `finishWorkout` with **`date`** = client local today (`new Date().toISOString().slice(0,10)`, same as `LoggingScreen`), `letter: "M"`, `week: null`, no `sourcePlanId`, all sets marked done server-side, empty notes mapped to `undefined`. The payload mapping assigns each set a 1-based `setNo` (schema requires a positive int) and drops exercises with an empty name **or** no non-empty sets. Finish is disabled until ≥1 exercise has a non-empty name and ≥1 set with weight or reps entered.

### Shared backend polish (both flows)

Extend `finishWorkout` / `finishWorkoutSchema` to accept an optional `focus: LocalizedText`. When absent, derive it from the exercises' muscle groups via a new `deriveFocus(exercises, )` helper in `analytics.ts` (join up to 3 distinct localized `CANONICAL_GROUP` names). The template flow passes the source plan's real focus (carried through `WorkoutDraft`); the manual flow relies on derivation. Set `focus` on the insert. This populates history-card titles for **all** app-logged workouts.

## Runtime Environment

- Next.js 16 App Router (Turbopack), dev server: `PORT=3100 npm run dev` (port 3000 is occupied by an unrelated project on this machine).
- DB: Neon Postgres via `DATABASE_URL` (already in `.env`). No migration.
- Tests: `npm test` (Vitest, unit/integration) and `npm run test:e2e` (Playwright, `PORT` from env). Integration/E2E gated on `DATABASE_URL` / `SEED_PRIMARY_*`.
- Profile: **Full** (frontend + DB) — browser E2E required.

## Out of Scope

- LLM/API-based recommendation (explicitly deferred; engine returns structured data so an LLM can be layered on later without UI changes).
- Per-exercise and per-workout comments (only per-set was requested).
- Editing/deleting a completed workout after saving.
- Free-text muscle groups (user chose picking from the known list).
- Rebuilding the history list or session-detail screens (they already render notes and cards).

## Assumptions

- The exercise catalog for autocomplete is derived from the user's own completed exercises (personal app, tiny data volume — fetch + dedupe in JS is fine).
- `today` for "days since" is computed server-side at day granularity (`new Date().toISOString().slice(0,10)`); UTC day boundary is acceptable for a recency heuristic.
- Manual workouts use `letter: "M"` (language-neutral marker); the derived focus label carries the descriptive text on the card.
- Progressive-overload step for suggested weight is `2.5` (same as `SetCard`'s `WEIGHT_STEP`).

## Autonomous Decisions

- **Recommendation placement:** full `RecommendationCard` on the `/plan` screen (always), and reused on the Journal home **only when no plan exists** (fills the "Next up" void after a plan is finished). Both pages already fetch `getSessions`, so computing the recommendation is nearly free. Not added to a third surface.
- **Manual entry points:** the `/log` empty state gets a prominent "Start manual workout" button; when a plan does exist, `/log` gets a small "or log freely" link; the `RecommendationCard` has a "Start manual workout" CTA. All routes lead to `/log/manual`.
- **No pre-seeding of the manual screen from the recommendation** — suggested exercises are advisory text; they already appear in the picker's autocomplete (they come from history). Avoids query-string plumbing.
- **Per-set note UI is manual-flow only** — the template (plan/repeat) `SetCard` is not changed, matching the literal request and keeping the templated flow uncluttered. (Backend already persists notes if ever needed there.)

## Risks and Mitigations

| Risk | Mitigation |
|------|------------|
| Manual exercise with an unknown muscle group breaks analytics grouping | Group is chosen from `CANONICAL_GROUP` keys only (select, not free text) → always canonical. |
| `finishWorkout` schema/behavior change regresses the existing template flow | `focus` is optional & additive; template flow keeps working with derived-or-passed focus. Existing `actions.test.ts` re-run; add coverage for focus + note persistence. |
| Empty-note strings stored as `""` instead of `null` | Map empty/whitespace notes to `undefined` before building the payload. |
| E2E manual test pollutes the real user's live data | Same documented hygiene as the MVP: re-run `npm run db:seed` after destructive E2E to restore the seed state. Note in the E2E scenario. |
| Recommendation with too little history shows nonsense | `enoughData` gate + graceful "log a workout first" state; thresholds chosen so a single session still yields a sane focus. |
| Duplicate React keys / unstable keys in the dynamic manual list | Stable `crypto.randomUUID()` keys per exercise/set created at add-time, never index-based. |

## Goal Verification (truths that must hold when done)

1. A user with completed history sees, on `/plan` (and on the home screen when no plan exists), a recommendation naming ≥1 focus muscle group with a reason, and (when data allows) suggested exercises with a next-weight hint — all in the active UI language.
2. A user can start a manual workout, pick an existing exercise (group auto-filled) OR type a new one and pick its muscle group, add multiple sets with weight/reps, write a comment on a set, finish, and then see that workout as a history card with a non-empty title; opening it shows the set comment.
3. No regression: the plan→log→finish template flow still works, analytics still compute, and existing tests pass.

## E2E Test Scenarios

- **TS-008 — Manual workout end-to-end:** login → `/log/manual` → add exercise via datalist pick (assert group auto-filled) → add a set, enter weight + reps → write a set comment → "Add exercise", type a NEW name → pick a muscle group → add a set → Finish → redirected to `/` with the saved toast → new card appears in "История" with a non-empty title **and today's date** → open it → the set comment is visible. *(Restore with `npm run db:seed` afterward.)*
- **TS-009 — Recommendation visible:** login → `/plan` → recommendation card shows ≥1 focus group + reason; "Start manual workout" navigates to `/log/manual`. With no plan, the home screen shows the same recommendation.

## File Structure

```
NEW  src/lib/recommendation.ts                         # rule-based engine (pure)
NEW  src/lib/recommendation.test.ts
NEW  src/components/plan/RecommendationCard.tsx         # localized display of a WorkoutRecommendation
NEW  src/components/logging/manual-logging-reducer.ts
NEW  src/components/logging/manual-logging-reducer.test.ts
NEW  src/components/logging/ManualLoggingScreen.tsx
NEW  src/components/logging/ManualExerciseCard.tsx
NEW  src/components/logging/ManualSetRow.tsx
NEW  src/app/(app)/log/manual/page.tsx
EDIT src/lib/analytics.ts                              # deriveFocus() + muscleGroupOptions()
EDIT src/lib/analytics.test.ts                         # deriveFocus coverage
EDIT src/lib/schemas.ts                                # optional focus on finishWorkoutSchema
EDIT src/lib/actions.ts                                # set focus on insert; carry focus through draft
EDIT src/lib/actions.test.ts                           # focus + note persistence
EDIT src/lib/queries.ts                                # getExerciseCatalog()
EDIT src/lib/queries.test.ts                           # catalog coverage
EDIT src/lib/i18n.ts                                   # recommendation + manual dict keys (ru/en/de)
EDIT src/app/(app)/plan/page.tsx                       # render RecommendationCard
EDIT src/app/(app)/page.tsx                            # RecommendationCard when no plan
EDIT src/app/(app)/log/page.tsx                        # manual entry points
NEW  e2e/manual-workout.spec.ts                        # TS-008
NEW  e2e/recommendation.spec.ts                        # TS-009
```

## Progress Tracking

- Completed: 7 / 7
- Remaining: 0

- [x] Task 1 — Backend: derive focus + persist per-set notes + carry focus through the template draft
- [x] Task 2 — Recommendation engine (`recommendation.ts` + tests)
- [x] Task 3 — Exercise catalog query (`getExerciseCatalog` + test)
- [x] Task 4 — Recommendation UI: dict keys + `RecommendationCard` + wire into `/plan` and home
- [x] Task 5 — Manual logging reducer (`manual-logging-reducer.ts` + tests)
- [x] Task 6 — Manual logging UI: dict keys + screen + exercise card + set row + `/log/manual` route
- [x] Task 7 — Entry points + history-card polish verification

## Implementation Tasks

### Task 1 — Backend: derive focus, persist notes, carry focus through draft

**Objective:** Populate `workouts.focus` for every app-logged workout and forward per-set notes.

**Files:** `src/lib/analytics.ts`, `src/lib/analytics.test.ts`, `src/lib/schemas.ts`, `src/lib/actions.ts`, `src/lib/actions.test.ts`.

**Steps:**
1. Add `deriveFocus(exercises: { muscleGroup: string }[], ): LocalizedText` to `analytics.ts` — dedupe muscle groups in order, map each to `CANONICAL_GROUP[g].name` (fallback to the raw string), join up to 3 per language with `", "`. Also add `muscleGroupOptions(lang): { value: string; label: string }[]` (keys of `CANONICAL_GROUP` → localized labels) for reuse in Task 6.
2. `schemas.ts`: add `localizedTextSchema = z.object({ ru: z.string(), en: z.string(), de: z.string() })`; add `focus: localizedTextSchema.optional()` to `finishWorkoutSchema`.
3. `actions.ts`: add optional `focus` to `WorkoutDraft` and set it in `buildDraft` from `source.focus`; in `LoggingScreen` payload (Task 7 touch) pass `state`-carried focus. In `finishWorkout`, **derive when focus is absent OR an empty LocalizedText** (not just null — `??` alone would keep a non-null `{ru:"",en:"",de:""}` and leave the title blank): `const hasFocus = data.focus && (data.focus.ru || data.focus.en || data.focus.de); const focus = hasFocus ? data.focus : deriveFocus(data.exercises);`. Set `focus` on the `workouts` insert. (Note forwarding already exists at line 143.)
4. **TDD:** unit-test `deriveFocus` (multi-group join, dedupe, fallback, per-language) in `analytics.test.ts`; extend the DB-gated `actions.test.ts` "valid payload" test to assert the inserted workout has a non-null, non-empty `focus` and that a set `note` round-trips — **including a case where the passed focus is a blank LocalizedText, which must still yield a derived non-empty title**.

**DoD:** `deriveFocus` unit tests pass; `Session.focus` confirmed present (`src/lib/types.ts:32`); a workout saved with no/blank focus gets a derived non-empty focus; a set note persists; existing tests green.

### Task 2 — Recommendation engine

**Objective:** Pure, deterministic `recommendNextWorkout`.

**Files:** `src/lib/recommendation.ts`, `src/lib/recommendation.test.ts`.

**Steps:**
1. Define types (`RecReason`, `RecFocusGroup`, `RecExercise`, `WorkoutRecommendation`) and implement per the **Approach → Recommendation algorithm**. Reuse `volumeByMuscle`, `balance`, and the top-weight logic from `analytics.ts` (import; do not duplicate).
2. **TDD:** unit tests for: `enoughData=false` on empty input; focus group ordering by recency then volume; `reason` assignment; `suggestedWeight = lastWeight + 2.5`; each `balanceHint` branch. Use plain `Session` fixtures (mirror `analytics.test.ts` style), passing a fixed `today`.

**DoD:** engine is pure (no `Date.now()` inside — `today` is a param), fully unit-tested, no prose in the output.

### Task 3 — Exercise catalog query

**Objective:** Distinct past exercises for the manual picker autocomplete.

**Files:** `src/lib/queries.ts`, `src/lib/queries.test.ts`.

**Steps:**
1. `getExerciseCatalog(userId): Promise<{ name: string; muscleGroup: string; unit: string }[]>` — join `exercises` to the user's `workouts`, order by workout date desc, dedupe by name keeping the most recent group/unit.
2. **TDD:** DB-gated test (same `skipIf(!DATABASE_URL)` gate as `queries.test.ts`) asserting dedupe + user scoping.

**DoD:** returns user-scoped, name-deduped catalog; other users' exercises excluded.

### Task 4 — Recommendation UI

**Objective:** Show the recommendation on `/plan` and on the home screen when no plan exists.

**Files:** `src/lib/i18n.ts`, `src/components/plan/RecommendationCard.tsx`, `src/app/(app)/plan/page.tsx`, `src/app/(app)/page.tsx`.

**Steps:**
1. `i18n.ts`: add recommendation keys to `Dictionary` + all three languages: `rec_title`, `rec_based_on`, `rec_focus`, `rec_reason_stale`, `rec_reason_low`, `rec_reason_balance`, `rec_suggested`, `rec_try`, `rec_days_ago`, `rec_need_data`, `rec_bal_back`, `rec_bal_front`, `rec_bal_lower`, `rec_bal_upper`, `rec_start_manual`. (German primary/secondary copy per global UI-copy rule; app default stays `ru`.)
2. `RecommendationCard.tsx` (server component): props = `{ rec: WorkoutRecommendation; lang: Lang; t: Dictionary }`. Renders focus groups (localized name + reason), suggested exercises (name + `rec_try {suggestedWeight} {unit}`), a balance hint when present, or the `rec_need_data` state; includes a `Link` to `/log/manual` (`rec_start_manual`). Match the dark/lime card styling used in `PlanView`/analytics cards. Verify contrast on the elevated surface.
3. `plan/page.tsx`: compute `today` + `recommendNextWorkout(sessions, today)` (fetch `getSessions`); render `RecommendationCard` above `PlanView` (or as the primary content in the no-plan branch, replacing the bare `no_plan` text).
4. `page.tsx` (Journal): when `planned` is null, render `RecommendationCard` in place of the absent "Next up" block (reuse the already-fetched `sessions`).

**DoD:** browser shows a localized recommendation card on `/plan` and on home (no-plan case); language toggle switches copy; no layout/contrast issues.

### Task 5 — Manual logging reducer

**Objective:** State machine for the dynamic manual workout.

**Files:** `src/components/logging/manual-logging-reducer.ts`, `src/components/logging/manual-logging-reducer.test.ts`.

**Steps:**
1. Implement state/actions per **Approach → Manual workout flow**, plus `initialManualState()` (one empty exercise with one empty set) and a `manualToPayload(state)`-style selector (or keep mapping in the screen) that builds `finishWorkout` exercises. The mapping: assign each kept set a **1-based `setNo`** within its exercise (schema requires a positive int); map empty/whitespace notes to `undefined`; drop exercises with an empty name **or** whose non-empty set list is empty (a named-but-setless exercise otherwise passes `finishExerciseSchema`, which has no `.min(1)` on `sets`, and persists an empty exercise).
2. **TDD:** unit tests for add/remove exercise, add/remove set, set weight/reps/note, and the payload mapping — asserting: empty note → `undefined`; empty-name exercise dropped; named-but-setless exercise dropped; kept sets get sequential `setNo` starting at 1.

**DoD:** reducer is pure and fully unit-tested; keys are stable and unique.

### Task 6 — Manual logging UI + route

**Objective:** The manual workout screen.

**Files:** `src/lib/i18n.ts` (manual keys), `src/components/logging/ManualLoggingScreen.tsx`, `src/components/logging/ManualExerciseCard.tsx`, `src/components/logging/ManualSetRow.tsx`, `src/app/(app)/log/manual/page.tsx`.

**Steps:**
1. `i18n.ts`: add `manual_title`, `manual_start`, `log_freely`, `add_exercise`, `add_set`, `exercise_name`, `exercise_placeholder`, `muscle_group`, `unit_label`, `note_label`, `note_placeholder`, `remove`, `empty_exercise_hint` (ru/en/de).
2. `ManualSetRow.tsx`: weight + reps number inputs (reuse `VariantFields` classes) + a note text input + a remove-set button (`aria-label` from `t.remove`).
3. `ManualExerciseCard.tsx`: name input with a shared `<datalist>` (catalog names) that auto-fills group+unit on a known pick; muscle-group `<select>` from `muscleGroupOptions(lang)`; unit input (default `kg`); its `ManualSetRow`s; "Add set"; remove-exercise button.
4. `ManualLoggingScreen.tsx` (client): `useReducer` over the manual reducer + catalog prop; renders exercise cards, "Add exercise", and a sticky Cancel/Finish footer mirroring `LoggingScreen`. Finish (via `useTransition`) calls `finishWorkout` with **`date` = local today** (`new Date().toISOString().slice(0,10)`), `letter:"M"`, `week:null`, no `sourcePlanId`, focus derived server-side, sets from `manualToPayload` (sequential `setNo`, mapped notes); disabled until valid; on success `router.push("/?saved=1")`; on failure shows the localized error (reuse `error_*` keys).
5. `log/manual/page.tsx` (server): load `getExerciseCatalog(userId)`, `getLang`, `dict`; render inside `AppShell`/`AppHeader` (title `manual_title`, `showBack`).

**DoD:** browser E2E (TS-008) passes: known-pick auto-fills group, new exercise takes a picked group, sets + comment save, workout appears in history with a title.

### Task 7 — Entry points + history-card polish verification

**Objective:** Make the manual flow reachable and confirm history cards (incl. manual) render well.

**Files:** `src/app/(app)/log/page.tsx`, plus the `LoggingScreen` payload focus pass-through from Task 1.

**Steps:**
1. `log/page.tsx`: empty state gets a prominent "Start manual workout" button (`manual_start` → `/log/manual`) alongside the existing Journal link; when a draft exists, add a small "or log freely" link (`log_freely` → `/log/manual`) at the top of the plan flow.
2. Ensure `LoggingScreen.handleFinish` passes the draft's carried `focus` in the payload (completes Task 1's template-flow path).
3. **Verify (not new code):** log a template workout and a manual workout; confirm both appear as history cards with non-empty titles and that `SessionDetail` shows the set comment. Covered by browser E2E; no new unit test needed (behavior asserted by TS-008 + existing card tests).

**DoD:** manual flow reachable from `/log` in both plan-present and no-plan states; history cards show titles for app-logged workouts.

## Deferred Verification Notes

- Full E2E suite (8 specs, including new TS-008/TS-009) run against the live Neon DB — all passed. TS-003 and TS-008 each commit real data for the primary user (`bnc@ukr.net`); `npm run db:seed` was re-run after each destructive run to restore the original 4 seed workouts. Current DB state as of hand-off: seeded/clean.
- Full unit suite: 118/118 passing (20 files), including DB-gated tests against the live Neon connection.
- Production build (`next build`) succeeds with zero errors, including the new `/log/manual` route.

## Deviations During Implementation

- **Extracted `src/lib/date.ts` (`localDateString`)**: Task 6 was about to introduce a 4th copy of the local-calendar-day helper (already duplicated in `LoggingScreen.tsx`, `plan/page.tsx`, `page.tsx`). Consolidated into one shared, unit-tested util and updated all four call sites. In-scope consolidation, not a "while I'm here" cleanup — directly triggered by this task's own need.
- **Bug caught before commit: SSR/CSR hydration mismatch in `ManualLoggingScreen`.** `initialManualState()` originally called `crypto.randomUUID()` for the mount-time exercise/set keys; since this initializer runs once during SSR and again during client hydration, the two passes produced different random keys, breaking hydration (visible as a live React warning during the first E2E run). Fixed by using fixed keys (`"initial-exercise"`/`"initial-set"`) for the initial state only — every exercise/set added afterward comes from a user click, which only ever happens client-side post-hydration, so `crypto.randomUUID()` there remains safe.
- **Test-infra bug caught during re-verification: `playwright.config.ts` set `workers: 1`.** Running the full E2E suite in parallel (the pre-existing default) intermittently showed the wrong "newest" history card in TS-008, because TS-003 and TS-008 both commit real completed workouts for the one shared seeded account and can race. Serializing the suite (~20s total either way) removes the whole class of flake; this uncovered the next finding.
- **Bug caught during re-verification: `getSessions`/`getPlanned` had the same missing-tiebreak defect as `getExerciseCatalog` (see Code Review Fixes, finding #5).** Two workouts sharing a calendar date sorted in an unspecified order because `.orderBy(desc(workouts.date))` had no secondary key. Reproduced live by the serialized E2E run itself (TS-003 and TS-008 both log a workout dated "today"); fixed by adding `desc(workouts.createdAt)` as a tiebreaker to both queries, with a new regression test (`queries.test.ts` → "getSessions - same-date ordering").

## Code Review Fixes

An xhigh-effort workflow-backed code review ran against this plan's full file set. The first attempt stalled (5 of 8 agents timed out after repeated internal retries); a resume via the same run ID completed cleanly (27/27 agents, 0 errors) and reused the 3 already-cached results. Verified findings, all addressed:

| # | File:Line | Severity | Finding | Fix |
|---|-----------|----------|---------|-----|
| 1 | `LoggingScreen.tsx:44` | must_fix | Finish callable with 0 done sets — silently persists a zero-set workout and deletes the source plan | Client: Finish disabled until `progress.done > 0` (via new shared `FinishActionBar`). Server: `finishWorkoutSchema` now `.refine()`s that at least one exercise has ≥1 set (defense-in-depth) |
| 2 | `manual-logging-reducer.ts:180` | must_fix | `manualToPayload` silently dropped note-only sets (weight/reps null, note filled) | Non-empty-set predicate now includes a non-blank note; new test asserts a note-only set is kept |
| 3 | `actions.ts:117` | must_fix | Partial `{ru,en,de}` focus triple (one language filled) treated as valid, stored as-is instead of derived | `hasFocus` now requires all three languages non-empty; new DB-gated test covers the partial-triple case |
| 4/5 | `date.ts:3` / `plan/page.tsx:21` | must_fix | Server (today) vs. client (saved date) clock/timezone mismatch can yield a negative "days ago" in the recommendation | `daysBetween` clamped to `Math.max(0, ...)`; new unit test covers the clamp |
| 6 | `queries.ts:145` | must_fix | `getExerciseCatalog` had no secondary sort key — same-date workouts tie nondeterministically, flipping autofill data | Added `desc(workouts.createdAt)` tiebreak; new DB-gated test. **Re-verification found the identical defect in `getSessions`/`getPlanned`** (see Deviations) — fixed the same way |
| 7 | `analytics.ts:275` | must_fix | `progressiveOverload` used `.find()`, silently ignoring a 2nd same-named exercise within one session | Changed to `.filter()` + pooled sets across all matches; new unit test with two same-session entries |
| 8 | `actions.ts:86` | should_fix | `repeatSession`'s `isFromPlan` comment claimed a code path that `getSession`'s own filter makes unreachable | Comment corrected to state current behavior accurately; code kept as the semantically-correct (if currently moot) check |
| 9 | `actions.ts:58` (PLAUSIBLE) | should_fix | `set.setNo \|\| i + 1` would treat a legitimate `setNo === 0` as missing | Changed to `set.setNo > 0 ? set.setNo : i + 1` |
| 10 | `queries.ts:27` | should_fix | N+1 queries: one per exercise, one per workout | Batched into `loadExercisesForWorkouts()` — 2 queries total regardless of workout/exercise count; ordering-preservation reasoning documented + regression test |
| 11 | `actions.ts:140` | should_fix | N+1 inserts: one exercise-insert + one sets-insert per exercise | Batched into 2 inserts total per `finishWorkout` call; new multi-exercise/multi-set regression test |
| 12 | `analytics.ts:216` | should_fix | `balance()` re-traversed all sessions/exercises/sets already summed by `volumeByMuscle()` | `balance()` now derives from `volumeByMuscle()`'s output; existing test confirms equivalent output |
| 13 | `manual-logging-reducer.ts:124` | should_fix | `ADD_SET`/`REMOVE_SET` scanned `state.exercises` twice (find, then map) | Single-pass `.map()`, matching `SET_WEIGHT`/`SET_REPS`/`SET_NOTE`'s existing pattern |
| 14 | `ManualSetRow.tsx:3` | should_fix | `parseNumberOrNull` duplicated verbatim from `VariantFields.tsx` | Extracted to `src/lib/format.ts` (shared), both call sites updated, small unit test added |
| 15 | `LoggingScreen.tsx:54` / `ManualLoggingScreen.tsx` | suggestion (implemented) | Finish-result handling, error banner, and bottom action bar duplicated near-verbatim between the two screens | Extracted `ErrorBanner.tsx`, `FinishActionBar.tsx`, and `resolveFinishErrorMessage()` (`finish-error.ts`); both screens now share all three |
| 16 | `actions.ts:13` | suggestion (pushback) | `DraftSet`/`DraftExercise` duplicate `LoggingSet`/`LoggingExercise` field-for-field | **Not merged.** These sit in different layers — `actions.ts`'s types describe the server action's data contract, `logging-reducer.ts`'s describe client UI state. They're identical today by coincidence, not design; forcing a shared type would couple a data-layer contract to a UI-state shape that may legitimately diverge (e.g. a future UI-only field). Left as two independent, currently-identical interfaces. |

Also fixed opportunistically while in the same files (not from the report, caught during my own read of the code): `ManualLoggingScreen`'s unused `lang` prop (type-required but never referenced) removed from the component and its one caller.

All fixes verified: 118/118 unit tests pass, `tsc --noEmit` clean, `eslint` clean, production build clean, full E2E suite (8/8) passes.

## E2E Results

| Scenario | Priority | Result | Fix Attempts | Notes |
|----------|----------|--------|--------------|-------|
| TS-001 | Critical | PASS | 0 | Pre-existing, no regression |
| TS-003 | Critical | PASS | 0 | Pre-existing template flow, no regression from focus/finish-guard/batched-insert changes |
| TS-005 | Critical | PASS | 0 | Pre-existing, no regression |
| TS-008 | Critical | PASS | 1 | Fixed: SSR/CSR hydration mismatch in `ManualLoggingScreen`'s initial state keys (see Deviations) |
| TS-009 | High | PASS | 0 | Recommendation card verified on `/plan`; home-screen (no-plan) branch additionally verified live via a manual DB-state check (see Not Verified below) |

**Design Notes:** `impeccable` was not on PATH in this environment — design-quality detector skipped (advisory-only, non-blocking).

## Not Verified

| Item | Reason |
|------|--------|
| Recommendation card on the Journal home screen when no plan exists | Not covered by an automated E2E spec (the seeded primary user always has a plan at spec start) — instead verified live: dev server started, the primary user's planned workout was temporarily deleted via a one-off script, both `/` and `/plan` were checked with playwright-cli (tier 3, after Chrome DevTools MCP's profile was found locked by an unrelated stale process) and confirmed the `RecommendationCard` renders with real focus groups, suggested exercises, and a balance hint; DB state was then restored via `npm run db:seed`. Not automated into a permanent spec because it requires deleting the seed user's real plan, which a repeatable CI spec shouldn't do to shared fixture data. |
| Non-English/German UI copy for the new dict keys, in a live browser | RU strings were exercised live (default `lang=ru`, confirmed in the manual check above); EN was exercised via the E2E specs (`lang` cookie pinned to `en`); DE was translated consistently with the existing three-language pattern but not opened in a browser — same risk profile as the rest of the app's DE strings, none of which get dedicated per-language E2E coverage |

---

_Recommendation and manual-logging engines are pure and unit-tested; UI verified via browser E2E (TS-008/TS-009) against the live seeded DB, plus a live manual check of the home-screen no-plan branch._
