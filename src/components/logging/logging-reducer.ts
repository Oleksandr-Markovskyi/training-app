import type { WorkoutDraft } from "@/lib/actions";

export type Variant = "steppers" | "fields" | "chips";

export interface LoggingSet {
  setNo: number;
  target: number;
  lastWeight: number | null;
  lastReps: number | null;
  weight: number | null;
  reps: number | null;
  done: boolean;
}

export interface LoggingExercise {
  name: string;
  muscleGroup: string;
  unit: string;
  sets: LoggingSet[];
}

export interface LoggingState {
  sourceId: string;
  letter: string;
  week: number | null;
  isFromPlan: boolean;
  variant: Variant;
  exercises: LoggingExercise[];
}

export function initialLoggingState(draft: WorkoutDraft): LoggingState {
  return {
    sourceId: draft.sourceId,
    letter: draft.letter,
    week: draft.week,
    isFromPlan: draft.isFromPlan,
    variant: "steppers",
    exercises: draft.exercises.map((exercise) => ({
      ...exercise,
      sets: exercise.sets.map((set) => ({ ...set })),
    })),
  };
}

export type LoggingAction =
  | { type: "SET_VARIANT"; variant: Variant }
  | {
      type: "SET_WEIGHT";
      exerciseIndex: number;
      setIndex: number;
      weight: number | null;
    }
  | {
      type: "SET_REPS";
      exerciseIndex: number;
      setIndex: number;
      reps: number | null;
    }
  | { type: "TOGGLE_DONE"; exerciseIndex: number; setIndex: number }
  | { type: "PREFILL"; exerciseIndex: number; setIndex: number };

function updateSet(
  state: LoggingState,
  exerciseIndex: number,
  setIndex: number,
  patch: Partial<LoggingSet>,
): LoggingState {
  return {
    ...state,
    exercises: state.exercises.map((exercise, ei) =>
      ei !== exerciseIndex
        ? exercise
        : {
            ...exercise,
            sets: exercise.sets.map((set, si) =>
              si !== setIndex ? set : { ...set, ...patch },
            ),
          },
    ),
  };
}

export function loggingReducer(
  state: LoggingState,
  action: LoggingAction,
): LoggingState {
  switch (action.type) {
    case "SET_VARIANT":
      return { ...state, variant: action.variant };
    case "SET_WEIGHT":
      return updateSet(state, action.exerciseIndex, action.setIndex, {
        weight: action.weight,
      });
    case "SET_REPS":
      return updateSet(state, action.exerciseIndex, action.setIndex, {
        reps: action.reps,
      });
    case "TOGGLE_DONE": {
      const set =
        state.exercises[action.exerciseIndex].sets[action.setIndex];
      return updateSet(state, action.exerciseIndex, action.setIndex, {
        done: !set.done,
      });
    }
    case "PREFILL": {
      const set =
        state.exercises[action.exerciseIndex].sets[action.setIndex];
      return updateSet(state, action.exerciseIndex, action.setIndex, {
        weight: set.lastWeight,
        reps: set.lastReps,
      });
    }
    default:
      return state;
  }
}

export interface LoggingProgress {
  done: number;
  total: number;
  pct: number;
}

export function loggingProgress(state: LoggingState): LoggingProgress {
  let done = 0;
  let total = 0;
  for (const exercise of state.exercises) {
    for (const set of exercise.sets) {
      total++;
      if (set.done) done++;
    }
  }
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}
