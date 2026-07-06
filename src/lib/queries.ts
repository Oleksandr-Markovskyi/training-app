import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { exercises, sets, users, workouts } from "@/db/schema";
import type { Session, SessionExercise, SessionSet } from "./types";

function toSet(row: typeof sets.$inferSelect): SessionSet {
  return {
    setNo: row.setNo,
    weight: row.weight === null ? null : Number(row.weight),
    reps: row.reps,
    repsTarget: row.repsTarget,
    note: row.note,
    done: row.done,
  };
}

/** Loads every exercise (with its sets) for a batch of workouts in exactly
 * two queries total, instead of one query per workout plus one per exercise
 * (an N+1 pattern that scaled linearly with history size). A single
 * `orderBy` over the combined result still preserves each workout's/
 * exercise's own relative order: sorting the whole set by one key keeps any
 * per-group subsequence (grouped by workoutId/exerciseId here) in the same
 * relative order it had in the globally sorted list. */
async function loadExercisesForWorkouts(
  workoutIds: string[],
): Promise<Map<string, SessionExercise[]>> {
  const exercisesByWorkout = new Map<string, SessionExercise[]>();
  if (workoutIds.length === 0) return exercisesByWorkout;

  const exerciseRows = await db
    .select()
    .from(exercises)
    .where(inArray(exercises.workoutId, workoutIds))
    .orderBy(exercises.orderIndex);

  const exerciseIds = exerciseRows.map((e) => e.id);
  const setRows = exerciseIds.length
    ? await db
        .select()
        .from(sets)
        .where(inArray(sets.exerciseId, exerciseIds))
        .orderBy(sets.setNo)
    : [];

  const setsByExercise = new Map<string, SessionSet[]>();
  for (const row of setRows) {
    const list = setsByExercise.get(row.exerciseId) ?? [];
    list.push(toSet(row));
    setsByExercise.set(row.exerciseId, list);
  }

  for (const exercise of exerciseRows) {
    const list = exercisesByWorkout.get(exercise.workoutId) ?? [];
    list.push({
      name: exercise.name,
      muscleGroup: exercise.muscleGroup,
      unit: exercise.unit,
      feedback: exercise.feedback,
      nextTarget: exercise.nextTarget,
      note: exercise.note,
      sets: setsByExercise.get(exercise.id) ?? [],
    });
    exercisesByWorkout.set(exercise.workoutId, list);
  }
  return exercisesByWorkout;
}

function toSession(
  row: typeof workouts.$inferSelect,
  exercisesWithSets: SessionExercise[],
): Session {
  return {
    id: row.id,
    date: row.date,
    letter: row.letter,
    week: row.week,
    status: row.status,
    focus: (row.focus as Session["focus"]) ?? { ru: "", en: "", de: "" },
    bodyWeightKg: row.bodyWeightKg === null ? null : Number(row.bodyWeightKg),
    preworkout: row.preworkout,
    warmup: row.warmup,
    nutrition: row.nutrition,
    activity: row.activity,
    recovery: row.recovery,
    summary: row.summary,
    coachNotes: row.coachNotes as string[] | null,
    rules: row.rules as string[] | null,
    exercises: exercisesWithSets,
  };
}

/** All completed sessions for a user, newest first. Never trust a
 * client-supplied id alone - every query here filters by userId. Tie-broken
 * by createdAt - two workouts logged on the same calendar date (e.g. a
 * template session in the morning, a manual one in the evening) would
 * otherwise sort in an unspecified order (see getExerciseCatalog's same fix
 * for the same underlying issue). */
export async function getSessions(userId: string): Promise<Session[]> {
  const rows = await db
    .select()
    .from(workouts)
    .where(and(eq(workouts.userId, userId), eq(workouts.status, "completed")))
    .orderBy(desc(workouts.date), desc(workouts.createdAt));

  const exercisesByWorkout = await loadExercisesForWorkouts(
    rows.map((row) => row.id),
  );
  return rows.map((row) =>
    toSession(row, exercisesByWorkout.get(row.id) ?? []),
  );
}

/** A single completed session by id, scoped to the owning user - returns
 * null if it doesn't exist, belongs to a different user, or is still
 * planned (this is "look up one item from completed history", the same
 * scope as getSessions - a planned workout is only ever reached via
 * getPlanned, never by guessing/copying a session-detail URL). */
export async function getSession(
  userId: string,
  id: string,
): Promise<Session | null> {
  const [row] = await db
    .select()
    .from(workouts)
    .where(
      and(
        eq(workouts.id, id),
        eq(workouts.userId, userId),
        eq(workouts.status, "completed"),
      ),
    )
    .limit(1);
  if (!row) return null;
  const exercisesByWorkout = await loadExercisesForWorkouts([row.id]);
  return toSession(row, exercisesByWorkout.get(row.id) ?? []);
}

/** The user's latest planned workout, or null if none exists. Tie-broken by
 * createdAt for the same reason as getSessions. */
export async function getPlanned(userId: string): Promise<Session | null> {
  const [row] = await db
    .select()
    .from(workouts)
    .where(and(eq(workouts.userId, userId), eq(workouts.status, "planned")))
    .orderBy(desc(workouts.date), desc(workouts.createdAt))
    .limit(1);
  if (!row) return null;
  const exercisesByWorkout = await loadExercisesForWorkouts([row.id]);
  return toSession(row, exercisesByWorkout.get(row.id) ?? []);
}

export interface ExerciseCatalogEntry {
  name: string;
  muscleGroup: string;
  unit: string;
}

/** Every distinct exercise name the user has ever logged, with its most
 * recent muscle group/unit - backs the manual-logging autocomplete so a
 * known exercise auto-fills its group instead of asking the user to pick it
 * again. */
export async function getExerciseCatalog(
  userId: string,
): Promise<ExerciseCatalogEntry[]> {
  const rows = await db
    .select({
      name: exercises.name,
      muscleGroup: exercises.muscleGroup,
      unit: exercises.unit,
      date: workouts.date,
    })
    .from(exercises)
    .innerJoin(workouts, eq(exercises.workoutId, workouts.id))
    .where(eq(workouts.userId, userId))
    // Tie-broken by createdAt: two workouts logged on the same calendar date
    // (e.g. a template session in the morning, a manual one in the evening)
    // would otherwise sort in an unspecified order, making "most recent"
    // group/unit for a same-named exercise flip nondeterministically between
    // requests even though nothing changed.
    .orderBy(desc(workouts.date), desc(workouts.createdAt));

  const byName = new Map<string, ExerciseCatalogEntry>();
  for (const row of rows) {
    // Rows arrive newest-workout-first, so the first occurrence of a name is
    // already its most recent group/unit - later duplicates are skipped.
    if (!byName.has(row.name)) {
      byName.set(row.name, {
        name: row.name,
        muscleGroup: row.muscleGroup,
        unit: row.unit,
      });
    }
  }
  return [...byName.values()];
}

export interface UserProfile {
  heightCm: number | null;
  goalWeightKg: number | null;
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const [row] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!row) return null;
  return {
    heightCm: row.heightCm,
    goalWeightKg: row.goalWeightKg === null ? null : Number(row.goalWeightKg),
  };
}
