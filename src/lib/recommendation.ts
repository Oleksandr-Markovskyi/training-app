import type { LocalizedText, Session } from "./types";
import { volumeByMuscle, balance } from "./analytics";

const RECENT_THRESHOLD_DAYS = 7;
const MAX_FOCUS_GROUPS = 3;
const MAX_SUGGESTED_EXERCISES = 5;
// Mirrors SetCard's WEIGHT_STEP - the same increment a user would reach for
// manually, used here as the "try a bit more next time" suggestion.
const WEIGHT_STEP = 2.5;

export type RecReason = "stale" | "low-volume" | "balance";

export interface RecFocusGroup {
  group: string;
  name: LocalizedText;
  daysSince: number;
  reason: RecReason;
}

export interface RecExercise {
  name: string;
  muscleGroup: string;
  unit: string;
  lastWeight: number | null;
  suggestedWeight: number | null;
}

export type BalanceHint =
  | "add-back"
  | "add-front"
  | "add-lower"
  | "add-upper"
  | null;

export interface WorkoutRecommendation {
  /** False when there is no completed history to base a recommendation on. */
  enoughData: boolean;
  focusGroups: RecFocusGroup[];
  suggestedExercises: RecExercise[];
  balanceHint: BalanceHint;
}

/** `from`/`to` are each computed via localDateString() at their own call
 * site (a Server Component's clock for `today`, a browser's clock for a
 * just-saved workout's `date`) - those can disagree by up to a day when the
 * two run in different timezones, which would otherwise surface here as a
 * nonsensical negative "days ago". Clamped to 0: a lift trained "just now"
 * is a safe, honest degenerate case, but a negative number is never one. */
function daysBetween(from: string, to: string): number {
  const a = new Date(`${from}T00:00:00Z`).getTime();
  const b = new Date(`${to}T00:00:00Z`).getTime();
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

/** The most recent date a group was trained. Only ever called for a group
 * that volumeByMuscle(sessions) already reported as present in `sessions`,
 * so a match always exists. */
function lastTrainedDate(sessions: Session[], group: string): string {
  let latest = "";
  for (const session of sessions) {
    if (
      session.date > latest &&
      session.exercises.some((e) => e.muscleGroup === group)
    ) {
      latest = session.date;
    }
  }
  return latest;
}

/** Rule-based "what should I train next" recommendation, built entirely from
 * the user's own history via the existing analytics engine - no LLM, no
 * network call, fully deterministic given `sessions` and `today`. */
export function recommendNextWorkout(
  sessions: Session[],
  today: string,
): WorkoutRecommendation {
  if (sessions.length === 0) {
    return {
      enoughData: false,
      focusGroups: [],
      suggestedExercises: [],
      balanceHint: null,
    };
  }

  const ranked = volumeByMuscle(sessions)
    .map((v) => {
      const daysSince = daysBetween(lastTrainedDate(sessions, v.group), today);
      const reason: RecReason =
        daysSince >= RECENT_THRESHOLD_DAYS
          ? "stale"
          : v.tag === "gap"
            ? "low-volume"
            : "balance";
      return { group: v.group, name: v.name, daysSince, reason, volume: v.volume };
    })
    // Most-neglected group first: longest since trained, ties broken toward
    // the lower-volume group (more deserving of attention).
    .sort((a, b) => b.daysSince - a.daysSince || a.volume - b.volume);

  const focusGroups: RecFocusGroup[] = ranked
    .slice(0, MAX_FOCUS_GROUPS)
    .map(({ group, name, daysSince, reason }) => ({
      group,
      name,
      daysSince,
      reason,
    }));

  const focusGroupSet = new Set(focusGroups.map((g) => g.group));
  const seenExercise = new Set<string>();
  const suggestedExercises: RecExercise[] = [];
  const byDateDesc = [...sessions].sort((a, b) => b.date.localeCompare(a.date));

  outer: for (const session of byDateDesc) {
    for (const exercise of session.exercises) {
      if (!focusGroupSet.has(exercise.muscleGroup)) continue;
      if (seenExercise.has(exercise.name)) continue;
      seenExercise.add(exercise.name);

      const weights = exercise.sets
        .map((s) => s.weight)
        .filter((w): w is number => w !== null);
      const lastWeight = weights.length ? Math.max(...weights) : null;

      suggestedExercises.push({
        name: exercise.name,
        muscleGroup: exercise.muscleGroup,
        unit: exercise.unit,
        lastWeight,
        suggestedWeight:
          lastWeight === null
            ? null
            : Math.round((lastWeight + WEIGHT_STEP) * 10) / 10,
      });

      if (suggestedExercises.length >= MAX_SUGGESTED_EXERCISES) break outer;
    }
  }

  const bal = balance(sessions);
  let balanceHint: BalanceHint = null;
  if (bal.backPct < 40) balanceHint = "add-back";
  else if (bal.frontPct < 40) balanceHint = "add-front";
  else if (bal.lowerPct < 35) balanceHint = "add-lower";
  else if (bal.upperPct < 35) balanceHint = "add-upper";

  return { enoughData: true, focusGroups, suggestedExercises, balanceHint };
}
