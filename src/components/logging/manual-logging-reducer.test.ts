import { describe, it, expect } from "vitest";
import {
  initialManualState,
  manualReducer,
  manualToPayload,
  type ManualState,
} from "./manual-logging-reducer";

function stateWithOneExercise(): ManualState {
  return {
    exercises: [
      {
        key: "ex-1",
        name: "Bench Press",
        muscleGroup: "Chest",
        unit: "kg",
        sets: [{ key: "set-1", weight: null, reps: null, note: "" }],
      },
    ],
  };
}

describe("initialManualState", () => {
  it("starts with exactly one empty exercise containing one empty set", () => {
    const state = initialManualState();
    expect(state.exercises).toHaveLength(1);
    expect(state.exercises[0].sets).toHaveLength(1);
    expect(state.exercises[0].name).toBe("");
    expect(state.exercises[0].unit).toBe("kg");
    expect(state.exercises[0].sets[0].weight).toBeNull();
  });
});

describe("manualReducer - exercises", () => {
  it("adds a new empty exercise with one empty set", () => {
    const state = stateWithOneExercise();
    const next = manualReducer(state, {
      type: "ADD_EXERCISE",
      exerciseKey: "ex-2",
      setKey: "set-2",
    });
    expect(next.exercises).toHaveLength(2);
    expect(next.exercises[1]).toMatchObject({ key: "ex-2", name: "" });
    expect(next.exercises[1].sets).toEqual([
      { key: "set-2", weight: null, reps: null, note: "" },
    ]);
  });

  it("removes an exercise by key", () => {
    const state = stateWithOneExercise();
    const next = manualReducer(state, {
      type: "REMOVE_EXERCISE",
      exerciseKey: "ex-1",
    });
    expect(next.exercises).toHaveLength(0);
  });

  it("sets the exercise name via SET_NAME", () => {
    const state = stateWithOneExercise();
    const next = manualReducer(state, {
      type: "SET_NAME",
      exerciseKey: "ex-1",
      name: "Squat",
    });
    expect(next.exercises[0].name).toBe("Squat");
  });

  it("sets the muscle group and unit", () => {
    const state = stateWithOneExercise();
    const withGroup = manualReducer(state, {
      type: "SET_GROUP",
      exerciseKey: "ex-1",
      muscleGroup: "Quadriceps",
    });
    expect(withGroup.exercises[0].muscleGroup).toBe("Quadriceps");
    const withUnit = manualReducer(withGroup, {
      type: "SET_UNIT",
      exerciseKey: "ex-1",
      unit: "lb",
    });
    expect(withUnit.exercises[0].unit).toBe("lb");
  });
});

describe("manualReducer - sets", () => {
  it("adds a new empty set to an exercise", () => {
    const state = stateWithOneExercise();
    const next = manualReducer(state, {
      type: "ADD_SET",
      exerciseKey: "ex-1",
      setKey: "set-2",
    });
    expect(next.exercises[0].sets).toHaveLength(2);
    expect(next.exercises[0].sets[1]).toEqual({
      key: "set-2",
      weight: null,
      reps: null,
      note: "",
    });
  });

  it("removes a set by key", () => {
    const state = stateWithOneExercise();
    const withTwo = manualReducer(state, {
      type: "ADD_SET",
      exerciseKey: "ex-1",
      setKey: "set-2",
    });
    const next = manualReducer(withTwo, {
      type: "REMOVE_SET",
      exerciseKey: "ex-1",
      setKey: "set-1",
    });
    expect(next.exercises[0].sets).toEqual([
      { key: "set-2", weight: null, reps: null, note: "" },
    ]);
  });

  it("updates weight, reps, and note independently", () => {
    let state = stateWithOneExercise();
    state = manualReducer(state, {
      type: "SET_WEIGHT",
      exerciseKey: "ex-1",
      setKey: "set-1",
      weight: 40,
    });
    state = manualReducer(state, {
      type: "SET_REPS",
      exerciseKey: "ex-1",
      setKey: "set-1",
      reps: 10,
    });
    state = manualReducer(state, {
      type: "SET_NOTE",
      exerciseKey: "ex-1",
      setKey: "set-1",
      note: "felt easy",
    });
    expect(state.exercises[0].sets[0]).toEqual({
      key: "set-1",
      weight: 40,
      reps: 10,
      note: "felt easy",
    });
  });
});

describe("manualToPayload", () => {
  it("maps a filled exercise/set to the finishWorkout shape with 1-based setNo", () => {
    const state: ManualState = {
      exercises: [
        {
          key: "ex-1",
          name: "Bench Press",
          muscleGroup: "Chest",
          unit: "kg",
          sets: [
            { key: "s1", weight: 40, reps: 10, note: "felt easy" },
            { key: "s2", weight: 42.5, reps: 8, note: "" },
          ],
        },
      ],
    };
    expect(manualToPayload(state)).toEqual([
      {
        name: "Bench Press",
        muscleGroup: "Chest",
        unit: "kg",
        sets: [
          { setNo: 1, weight: 40, reps: 10, note: "felt easy" },
          { setNo: 2, weight: 42.5, reps: 8, note: undefined },
        ],
      },
    ]);
  });

  it("drops an exercise with an empty name", () => {
    const state: ManualState = {
      exercises: [
        {
          key: "ex-1",
          name: "   ",
          muscleGroup: "Chest",
          unit: "kg",
          sets: [{ key: "s1", weight: 40, reps: 10, note: "" }],
        },
      ],
    };
    expect(manualToPayload(state)).toEqual([]);
  });

  it("keeps a note-only set (no weight/reps) instead of silently discarding it", () => {
    const state: ManualState = {
      exercises: [
        {
          key: "ex-1",
          name: "Stretching",
          muscleGroup: "Core",
          unit: "kg",
          sets: [
            { key: "s1", weight: null, reps: null, note: "bodyweight only" },
          ],
        },
      ],
    };
    expect(manualToPayload(state)).toEqual([
      {
        name: "Stretching",
        muscleGroup: "Core",
        unit: "kg",
        sets: [{ setNo: 1, weight: null, reps: null, note: "bodyweight only" }],
      },
    ]);
  });

  it("drops a named exercise whose sets are all empty", () => {
    const state: ManualState = {
      exercises: [
        {
          key: "ex-1",
          name: "Bench Press",
          muscleGroup: "Chest",
          unit: "kg",
          sets: [{ key: "s1", weight: null, reps: null, note: "" }],
        },
      ],
    };
    expect(manualToPayload(state)).toEqual([]);
  });

  it("drops only the empty sets within an otherwise-filled exercise, renumbering what remains", () => {
    const state: ManualState = {
      exercises: [
        {
          key: "ex-1",
          name: "Bench Press",
          muscleGroup: "Chest",
          unit: "kg",
          sets: [
            { key: "s1", weight: 40, reps: 10, note: "" },
            { key: "s2", weight: null, reps: null, note: "" },
            { key: "s3", weight: 42.5, reps: 8, note: "" },
          ],
        },
      ],
    };
    expect(manualToPayload(state)[0].sets).toEqual([
      { setNo: 1, weight: 40, reps: 10, note: undefined },
      { setNo: 2, weight: 42.5, reps: 8, note: undefined },
    ]);
  });
});
