"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { exercises, sets, workouts } from "@/db/schema";
import { getSessionUserId } from "./session";
import { finishWorkoutSchema, type FinishWorkoutPayload } from "./schemas";
import { getSession, getPlanned } from "./queries";
import { deriveFocus } from "./analytics";
import type { LocalizedText, Session } from "./types";

export interface DraftSet {
  setNo: number;
  target: number;
  lastWeight: number | null;
  lastReps: number | null;
  weight: number | null;
  reps: number | null;
  done: boolean;
}

export interface DraftExercise {
  name: string;
  muscleGroup: string;
  unit: string;
  sets: DraftSet[];
}

export interface WorkoutDraft {
  sourceId: string;
  letter: string;
  week: number | null;
  /** True when this draft came from the user's current plan - finishWorkout
   * deletes that planned row on save so it doesn't linger forever. */
  isFromPlan: boolean;
  /** The source session's focus, carried through so a repeated/planned
   * workout keeps its title. finishWorkout derives one when this is absent
   * or blank (e.g. a manual workout, or a source with no focus recorded). */
  focus: LocalizedText;
  exercises: DraftExercise[];
}

/** Builds a logging draft from a source session. `isPlan` sets no prefill
 * hints (a plan has no "last time" - every first set is diagnostic). */
function buildDraft(source: Session, isPlan: boolean): WorkoutDraft {
  return {
    sourceId: source.id!,
    letter: source.letter,
    week: source.week,
    isFromPlan: isPlan,
    focus: source.focus,
    exercises: source.exercises.map((exercise) => ({
      name: exercise.name,
      muscleGroup: exercise.muscleGroup,
      unit: exercise.unit,
      sets: exercise.sets.map((set, i) => ({
        // A falsy-OR fallback (`set.setNo || i + 1`) would treat a
        // legitimate setNo of 0 as missing; setNo is only ever meant to be
        // a positive ordinal (finishSetSchema enforces `.positive()` on
        // write), so the fallback triggers on any non-positive value.
        setNo: set.setNo > 0 ? set.setNo : i + 1,
        target: set.reps ?? set.repsTarget ?? 12,
        lastWeight: isPlan ? null : set.weight,
        lastReps: isPlan ? null : set.reps,
        weight: null,
        reps: null,
        done: false,
      })),
    })),
  };
}

/** Starts a logging session from the user's planned workout, or null if the
 * user has no current plan (see /log's empty state for this case). */
export async function startFromPlan(): Promise<WorkoutDraft | null> {
  const userId = await getSessionUserId();
  const planned = await getPlanned(userId);
  if (!planned) return null;
  return buildDraft(planned, true);
}

/** Starts a logging session pre-filled from a past session. `isFromPlan` is
 * derived from the session's own status rather than hardcoded - today this
 * is always `false` in practice, since getSession() only ever returns
 * `status: "completed"` rows (a planned workout is reached via
 * getPlanned()/startFromPlan() instead, never via this function). The
 * status check is kept as the semantically correct condition, so this
 * function stays correct if getSession()'s scope is ever widened, rather
 * than baking in today's incidental behavior. */
export async function repeatSession(id: string): Promise<WorkoutDraft | null> {
  const userId = await getSessionUserId();
  const session = await getSession(userId, id);
  if (!session) return null;
  return buildDraft(session, session.status === "planned");
}

export interface FinishWorkoutResult {
  ok: boolean;
  /** Machine-readable reason, not user-facing text - this server action has
   * no access to the caller's UI language. LoggingScreen maps this to a
   * localized message via the i18n dictionary. */
  errorReason?: "invalid_payload" | "save_failed";
}

/** Persists a completed logging session for the current user. */
export async function finishWorkout(
  payload: FinishWorkoutPayload,
): Promise<FinishWorkoutResult> {
  // Validate before touching the session/DB - malformed input is rejected
  // the same way regardless of who's calling, and it keeps this path free
  // of the request-scoped auth() context that getSessionUserId() needs.
  const parsed = finishWorkoutSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, errorReason: "invalid_payload" };
  }
  const data = parsed.data;

  const userId = await getSessionUserId();

  // A source session's focus can itself be blank (e.g. an unfinished seed
  // row) - `??` alone only guards null/undefined, so an explicit blank
  // triple must also fall through to derivation, or the history-card title
  // stays empty for exactly the workouts this feature set out to fix. All
  // three languages must be present - a partially-filled triple (one
  // language present, others blank) is not "has a focus", it's a partial
  // one that would render an empty title on the missing languages, so it
  // is discarded in favor of a fully-derived (all 3 languages) fallback.
  const hasFocus =
    data.focus != null &&
    Boolean(data.focus.ru) &&
    Boolean(data.focus.en) &&
    Boolean(data.focus.de);
  const focus: LocalizedText = hasFocus
    ? (data.focus as LocalizedText)
    : deriveFocus(data.exercises);

  try {
    // Wrapped in a transaction: a failure partway through (e.g. exercise 3
    // of 5) must not leave a workout row with only some exercises persisted.
    await db.transaction(async (tx) => {
      const [workout] = await tx
        .insert(workouts)
        .values({
          userId,
          date: data.date,
          letter: data.letter,
          week: data.week ?? null,
          status: "completed",
          focus,
          bodyWeightKg:
            data.bodyWeightKg == null ? null : data.bodyWeightKg.toFixed(2),
        })
        .returning();

      // Batched instead of one insert-exercise + insert-sets pair per
      // exercise: a single multi-row INSERT ... RETURNING returns rows in
      // input order (a Postgres/Drizzle guarantee for one INSERT
      // statement), so `insertedExercises[i]` reliably corresponds to
      // `data.exercises[i]` for building the second batched insert.
      const insertedExercises = await tx
        .insert(exercises)
        .values(
          data.exercises.map((exercise, orderIndex) => ({
            workoutId: workout.id,
            name: exercise.name,
            muscleGroup: exercise.muscleGroup,
            unit: exercise.unit,
            orderIndex,
          })),
        )
        .returning();

      const allSets = data.exercises.flatMap((exercise, i) =>
        exercise.sets.map((set) => ({
          exerciseId: insertedExercises[i].id,
          setNo: set.setNo,
          weight: set.weight == null ? null : set.weight.toFixed(2),
          reps: set.reps,
          repsTarget: set.repsTarget ?? null,
          note: set.note,
          done: true,
        })),
      );
      if (allSets.length > 0) {
        await tx.insert(sets).values(allSets);
      }

      // The plan just completed must stop being "the current plan" -
      // otherwise getPlanned() keeps returning it forever (scoped by userId
      // and status so a forged id can never delete another user's row or a
      // non-planned one).
      if (data.sourcePlanId) {
        await tx
          .delete(workouts)
          .where(
            and(
              eq(workouts.id, data.sourcePlanId),
              eq(workouts.userId, userId),
              eq(workouts.status, "planned"),
            ),
          );
      }
    });
  } catch (err) {
    console.error("finishWorkout failed", err);
    return { ok: false, errorReason: "save_failed" };
  }

  revalidatePath("/");
  revalidatePath("/analytics");
  // The plan just completed may have been deleted above - /plan reads the
  // exact same getPlanned() data and must not keep showing a stale cache.
  revalidatePath("/plan");
  return { ok: true };
}
