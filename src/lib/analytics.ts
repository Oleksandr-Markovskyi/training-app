import type { LocalizedText, Session } from "./types";

/**
 * Canonical muscle-group taxonomy.
 *
 * The design mockup (Overload.dc.html) classifies front/back and upper/lower
 * by exact string match against a short list of simple group names (Back,
 * Chest, Shoulders, ...). The real seed data (2026-07-03 session) introduces
 * composite labels like "Rear Delts / Upper Back" that don't match any entry
 * in the mockup's arrays - see the plan's Task 5 fix. Every muscleGroup
 * value that appears in seed-data.ts must have an entry here; extend this
 * map whenever a new exercise/group is added.
 */
export const CANONICAL_GROUP: Record<
  string,
  { name: LocalizedText; isFront: boolean; isUpper: boolean }
> = {
  Back: {
    name: { ru: "Спина", en: "Back", de: "Rücken" },
    isFront: false,
    isUpper: true,
  },
  Quadriceps: {
    name: { ru: "Квадрицепс", en: "Quadriceps", de: "Quadrizeps" },
    isFront: true,
    isUpper: false,
  },
  Triceps: {
    name: { ru: "Трицепс", en: "Triceps", de: "Trizeps" },
    isFront: true,
    isUpper: true,
  },
  Adductors: {
    name: { ru: "Приводящие", en: "Adductors", de: "Adduktoren" },
    isFront: true,
    isUpper: false,
  },
  Legs: {
    name: { ru: "Ноги (жим)", en: "Legs", de: "Beine" },
    isFront: true,
    isUpper: false,
  },
  Chest: {
    name: { ru: "Грудь", en: "Chest", de: "Brust" },
    isFront: true,
    isUpper: true,
  },
  "Upper Chest": {
    name: { ru: "Верх груди", en: "Upper Chest", de: "Obere Brust" },
    isFront: true,
    isUpper: true,
  },
  Shoulders: {
    name: { ru: "Плечи", en: "Shoulders", de: "Schultern" },
    isFront: true,
    isUpper: true,
  },
  Calves: {
    name: { ru: "Икры", en: "Calves", de: "Waden" },
    isFront: false,
    isUpper: false,
  },
  "Rear Delts / Upper Back": {
    name: {
      ru: "Задние дельты / Верх спины",
      en: "Rear Delts / Upper Back",
      de: "Hintere Schultern / Oberer Rücken",
    },
    isFront: false,
    isUpper: true,
  },
  "Rear Delts / Rotator Cuff / Traps": {
    name: {
      ru: "Задние дельты / Ротаторы / Трапеции",
      en: "Rear Delts / Rotator Cuff / Traps",
      de: "Hintere Schultern / Rotatorenmanschette / Trapezmuskel",
    },
    isFront: false,
    isUpper: true,
  },
  "Lower Back / Glutes / Hamstrings": {
    name: {
      ru: "Поясница / Ягодицы / Бицепс бедра",
      en: "Lower Back / Glutes / Hamstrings",
      de: "Unterer Rücken / Gesäß / Beinbeuger",
    },
    isFront: false,
    isUpper: false,
  },
  Abs: {
    name: { ru: "Пресс", en: "Abs", de: "Bauch" },
    isFront: true,
    isUpper: true,
  },
  Biceps: {
    name: { ru: "Бицепс", en: "Biceps", de: "Bizeps" },
    isFront: false,
    isUpper: true,
  },
  // Not in the mockup's original taxonomy (Dead Bug/2026-07-03 session).
  // Judgment call: core/anti-rotation work is anterior-torso, so front=true;
  // it stabilizes both halves so upper=true is the closer-fit bucket.
  Core: {
    name: { ru: "Кор", en: "Core", de: "Rumpf" },
    isFront: true,
    isUpper: true,
  },
  // Not in the mockup's original taxonomy (Abductor Machine/2026-07-05
  // session). Judgment call: gluteus medius/minimus and TFL are lateral/
  // posterior hip muscles, grouped with the other lower-body posterior-chain
  // entries here (front=false, upper=false), mirroring Adductors' opposite
  // (medial/anterior-ish) classification.
  "Hip Abductors": {
    name: {
      ru: "Отводящие мышцы бедра",
      en: "Hip Abductors",
      de: "Hüftabduktoren",
    },
    isFront: false,
    isUpper: false,
  },
};

function canonicalGroup(rawGroup: string) {
  return (
    CANONICAL_GROUP[rawGroup] ?? {
      name: { ru: rawGroup, en: rawGroup, de: rawGroup },
      isFront: false,
      isUpper: false,
    }
  );
}

const MAX_FOCUS_GROUPS = 3;

/** Derives a workout's display title from its exercises' muscle groups -
 * used when a completed workout (template or manual) has no explicit focus.
 * Dedupes in first-seen order and joins up to MAX_FOCUS_GROUPS canonical
 * names per language. */
export function deriveFocus(
  exercises: { muscleGroup: string }[],
): LocalizedText {
  const seen: string[] = [];
  for (const exercise of exercises) {
    if (!seen.includes(exercise.muscleGroup)) seen.push(exercise.muscleGroup);
  }
  const top = seen.slice(0, MAX_FOCUS_GROUPS);
  const join = (lang: keyof LocalizedText) =>
    top.map((group) => canonicalGroup(group).name[lang]).join(", ");
  return { ru: join("ru"), en: join("en"), de: join("de") };
}

export interface MuscleGroupOption {
  value: string;
  label: string;
}

/** The canonical muscle-group taxonomy as a localized picker option list -
 * used by the manual logging flow when the user types a brand-new exercise
 * name and must pick its group from the known list (not free text). */
export function muscleGroupOptions(
  lang: keyof LocalizedText,
): MuscleGroupOption[] {
  return Object.entries(CANONICAL_GROUP).map(([value, info]) => ({
    value,
    label: info.name[lang],
  }));
}

/** Total weight x reps for one exercise's sets. Null/0 weight contributes 0. */
function exerciseVolume(sets: Session["exercises"][number]["sets"]): number {
  return sets.reduce((sum, s) => sum + (s.weight ?? 0) * (s.reps ?? 0), 0);
}

/** Total tonnage (weight x reps summed over every set) for one session. */
export function sessionTonnage(session: Session): number {
  return session.exercises.reduce(
    (sum, exercise) => sum + exerciseVolume(exercise.sets),
    0,
  );
}

/** Total number of sets across all exercises in one session. */
export function sessionSetCount(session: Session): number {
  return session.exercises.reduce(
    (sum, exercise) => sum + exercise.sets.length,
    0,
  );
}

export interface MuscleVolume {
  group: string;
  name: LocalizedText;
  volume: number;
  pct: number;
  tag: "high" | "gap" | null;
}

/** Volume by raw muscle group, sorted descending, with high/gap tags. */
export function volumeByMuscle(sessions: Session[]): MuscleVolume[] {
  const byGroup = new Map<string, number>();
  for (const session of sessions) {
    for (const exercise of session.exercises) {
      const current = byGroup.get(exercise.muscleGroup) ?? 0;
      byGroup.set(
        exercise.muscleGroup,
        current + exerciseVolume(exercise.sets),
      );
    }
  }

  const entries = [...byGroup.entries()].sort((a, b) => b[1] - a[1]);
  const max = entries.length ? entries[0][1] : 1;

  return entries.map(([group, volume]) => {
    const pct = max ? Math.round((volume / max) * 100) : 0;
    const tag = pct >= 75 ? "high" : pct < 25 ? "gap" : null;
    return { group, name: canonicalGroup(group).name, volume, pct, tag };
  });
}

export interface Balance {
  frontPct: number;
  backPct: number;
  upperPct: number;
  lowerPct: number;
}

/** Front/back and upper/lower volume split across all sessions. Derived from
 * volumeByMuscle()'s per-group totals rather than re-traversing every
 * session/exercise/set a second time - both functions need the same
 * underlying weight*reps sums, just grouped differently. */
export function balance(sessions: Session[]): Balance {
  let front = 0;
  let upper = 0;
  let total = 0;

  for (const { group, volume } of volumeByMuscle(sessions)) {
    const info = canonicalGroup(group);
    total += volume;
    if (info.isFront) front += volume;
    if (info.isUpper) upper += volume;
  }

  const pct = (x: number) => (total ? Math.round((x / total) * 100) : 0);
  const frontPct = pct(front);
  const upperPct = pct(upper);
  return {
    frontPct,
    backPct: 100 - frontPct,
    upperPct,
    lowerPct: 100 - upperPct,
  };
}

/** Sorts sessions oldest-to-newest by date - shared by every function here
 * that needs chronological order rather than trusting caller order (date is
 * ISO YYYY-MM-DD, so string comparison sorts correctly). */
function sortByDateAscending(sessions: Session[]): Session[] {
  return [...sessions].sort((a, b) => a.date.localeCompare(b.date));
}

export interface OverloadPoint {
  letter: string;
  date: string;
  weight: number;
}

export interface OverloadResult {
  exerciseName: string;
  points: OverloadPoint[];
  /** null when fewer than 2 data points exist ("need data" state). */
  delta: number | null;
}

/**
 * Top working weight for one exercise across sessions, oldest to newest.
 * Sets with a null weight (not yet performed) are excluded from the max, not
 * treated as 0 - a planned set must never masquerade as a 0kg lift.
 */
export function progressiveOverload(
  sessions: Session[],
  exerciseName: string,
): OverloadResult {
  const chronological = sortByDateAscending(sessions);
  const points: OverloadPoint[] = [];

  for (const session of chronological) {
    // A session can legitimately log the same exercise name twice (e.g. a
    // manual workout with a straight-set block and a separate drop-set
    // block) - .find() would silently ignore every match after the first,
    // so every matching entry's sets are pooled before taking the max.
    const matches = session.exercises.filter((e) => e.name === exerciseName);
    if (matches.length === 0) continue;
    const weights = matches
      .flatMap((e) => e.sets)
      .map((s) => s.weight)
      .filter((w): w is number => w !== null);
    if (weights.length === 0) continue;
    points.push({
      letter: session.letter,
      date: session.date,
      weight: Math.max(...weights),
    });
  }

  const delta =
    points.length >= 2 ? points[points.length - 1].weight - points[0].weight : null;

  return { exerciseName, points, delta };
}

export interface BodyweightProgress {
  /** null when no completed session has recorded a bodyweight yet. */
  start: number | null;
  now: number | null;
  goal: number;
  pct: number;
}

/** Earliest and latest recorded bodyweight across sessions, oldest to newest. */
export function bodyweightProgress(
  sessions: Session[],
  goalWeightKg: number,
): BodyweightProgress {
  const chronological = sortByDateAscending(sessions);
  const withWeight = chronological.filter((s) => s.bodyWeightKg !== null);

  if (withWeight.length === 0) {
    return { start: null, now: null, goal: goalWeightKg, pct: 0 };
  }

  const start = withWeight[0].bodyWeightKg as number;
  const now = withWeight[withWeight.length - 1].bodyWeightKg as number;
  // When start === goal (the (start-now)/(start-goal) formula divides by
  // zero), there's no "distance traveled toward the goal" to measure - the
  // user started there. Report 100% only if still at goal, 0% if they've
  // since drifted away from it, rather than always claiming 100%.
  const pct =
    start === goalWeightKg
      ? now === goalWeightKg
        ? 100
        : 0
      : Math.max(
          0,
          Math.min(100, Math.round(((start - now) / (start - goalWeightKg)) * 100)),
        );

  return { start, now, goal: goalWeightKg, pct };
}

/** The most recent session (chronologically) that has a non-null value for
 * `key`. Sorts by date itself rather than trusting caller order - the same
 * defensive pattern as progressiveOverload/bodyweightProgress, since a
 * future caller could pass sessions in a different order than today's sole
 * caller (analytics/page.tsx's desc(date) query result). */
export function latestWithField<K extends keyof Session>(
  sessions: Session[],
  key: K,
): Session[K] | null {
  const newestFirst = sortByDateAscending(sessions).reverse();
  for (const session of newestFirst) {
    if (session[key] != null) return session[key];
  }
  return null;
}
