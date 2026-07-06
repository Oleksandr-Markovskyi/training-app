export interface ManualSet {
  key: string;
  weight: number | null;
  reps: number | null;
  note: string;
}

export interface ManualExercise {
  key: string;
  name: string;
  muscleGroup: string;
  unit: string;
  sets: ManualSet[];
}

export interface ManualState {
  exercises: ManualExercise[];
}

function emptySet(key: string): ManualSet {
  return { key, weight: null, reps: null, note: "" };
}

function emptyExercise(exerciseKey: string, setKey: string): ManualExercise {
  return {
    key: exerciseKey,
    name: "",
    muscleGroup: "Chest",
    unit: "kg",
    sets: [emptySet(setKey)],
  };
}

/** Client calls this via useReducer's lazy-init form. The mount-time
 * exercise/set use fixed keys, not crypto.randomUUID() - this initializer
 * runs once during SSR and again during client hydration, and a random key
 * would differ between the two passes, causing a hydration mismatch (the
 * `list`/`id` attributes are derived from this key). Every exercise/set
 * added later comes from a user click (ADD_EXERCISE/ADD_SET), which only
 * ever happens client-side after hydration, so crypto.randomUUID() there is
 * safe. */
export function initialManualState(): ManualState {
  return { exercises: [emptyExercise("initial-exercise", "initial-set")] };
}

export type ManualAction =
  | { type: "ADD_EXERCISE"; exerciseKey: string; setKey: string }
  | { type: "REMOVE_EXERCISE"; exerciseKey: string }
  | { type: "ADD_SET"; exerciseKey: string; setKey: string }
  | { type: "REMOVE_SET"; exerciseKey: string; setKey: string }
  | { type: "SET_NAME"; exerciseKey: string; name: string }
  | { type: "SET_GROUP"; exerciseKey: string; muscleGroup: string }
  | { type: "SET_UNIT"; exerciseKey: string; unit: string }
  | {
      type: "SET_WEIGHT";
      exerciseKey: string;
      setKey: string;
      weight: number | null;
    }
  | {
      type: "SET_REPS";
      exerciseKey: string;
      setKey: string;
      reps: number | null;
    }
  | { type: "SET_NOTE"; exerciseKey: string; setKey: string; note: string };

function updateExercise(
  state: ManualState,
  exerciseKey: string,
  patch: Partial<ManualExercise>,
): ManualState {
  return {
    exercises: state.exercises.map((exercise) =>
      exercise.key !== exerciseKey ? exercise : { ...exercise, ...patch },
    ),
  };
}

function updateSet(
  state: ManualState,
  exerciseKey: string,
  setKey: string,
  patch: Partial<ManualSet>,
): ManualState {
  return {
    exercises: state.exercises.map((exercise) =>
      exercise.key !== exerciseKey
        ? exercise
        : {
            ...exercise,
            sets: exercise.sets.map((set) =>
              set.key !== setKey ? set : { ...set, ...patch },
            ),
          },
    ),
  };
}

export function manualReducer(
  state: ManualState,
  action: ManualAction,
): ManualState {
  switch (action.type) {
    case "ADD_EXERCISE":
      return {
        exercises: [
          ...state.exercises,
          emptyExercise(action.exerciseKey, action.setKey),
        ],
      };
    case "REMOVE_EXERCISE":
      return {
        exercises: state.exercises.filter((e) => e.key !== action.exerciseKey),
      };
    case "SET_NAME":
      return updateExercise(state, action.exerciseKey, { name: action.name });
    case "SET_GROUP":
      return updateExercise(state, action.exerciseKey, {
        muscleGroup: action.muscleGroup,
      });
    case "SET_UNIT":
      return updateExercise(state, action.exerciseKey, { unit: action.unit });
    case "ADD_SET":
      return {
        exercises: state.exercises.map((exercise) =>
          exercise.key !== action.exerciseKey
            ? exercise
            : { ...exercise, sets: [...exercise.sets, emptySet(action.setKey)] },
        ),
      };
    case "REMOVE_SET":
      return {
        exercises: state.exercises.map((exercise) =>
          exercise.key !== action.exerciseKey
            ? exercise
            : {
                ...exercise,
                sets: exercise.sets.filter((set) => set.key !== action.setKey),
              },
        ),
      };
    case "SET_WEIGHT":
      return updateSet(state, action.exerciseKey, action.setKey, {
        weight: action.weight,
      });
    case "SET_REPS":
      return updateSet(state, action.exerciseKey, action.setKey, {
        reps: action.reps,
      });
    case "SET_NOTE":
      return updateSet(state, action.exerciseKey, action.setKey, {
        note: action.note,
      });
    default:
      return state;
  }
}

export interface ManualPayloadSet {
  setNo: number;
  weight: number | null;
  reps: number | null;
  note?: string;
}

export interface ManualPayloadExercise {
  name: string;
  muscleGroup: string;
  unit: string;
  sets: ManualPayloadSet[];
}

/** Maps manual-logging state to finishWorkout's exercise payload shape:
 * drops exercises with a blank name or with no non-empty sets, assigns each
 * kept set a 1-based setNo (finishSetSchema requires a positive int), and
 * maps a blank note to undefined (matching sets.note's nullable column). A
 * set counts as non-empty if it has weight, reps, OR a note - a note-only
 * set (e.g. "bodyweight only, skipped weight") is meaningful data that
 * finishSetSchema already accepts (weight/reps are both nullable), so it
 * must not be silently discarded here. */
export function manualToPayload(state: ManualState): ManualPayloadExercise[] {
  const result: ManualPayloadExercise[] = [];
  for (const exercise of state.exercises) {
    const name = exercise.name.trim();
    if (!name) continue;

    const nonEmptySets = exercise.sets.filter(
      (set) => set.weight != null || set.reps != null || set.note.trim() !== "",
    );
    if (nonEmptySets.length === 0) continue;

    result.push({
      name,
      muscleGroup: exercise.muscleGroup,
      unit: exercise.unit,
      sets: nonEmptySets.map((set, index) => ({
        setNo: index + 1,
        weight: set.weight,
        reps: set.reps,
        note: set.note.trim() ? set.note.trim() : undefined,
      })),
    });
  }
  return result;
}
