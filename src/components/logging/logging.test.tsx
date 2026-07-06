import { describe, it, expect } from "vitest";
import {
  initialLoggingState,
  loggingReducer,
  loggingProgress,
} from "./logging-reducer";
import type { WorkoutDraft } from "@/lib/actions";

const draft: WorkoutDraft = {
  sourceId: "plan-1",
  letter: "C",
  week: 2,
  isFromPlan: true,
  focus: { ru: "Спина", en: "Back", de: "Rücken" },
  exercises: [
    {
      name: "Reverse Pec Deck",
      muscleGroup: "Rear Delts / Upper Back",
      unit: "kg",
      sets: [
        { setNo: 1, target: 20, lastWeight: null, lastReps: null, weight: null, reps: null, done: false },
        { setNo: 2, target: 15, lastWeight: 33, lastReps: 12, weight: null, reps: null, done: false },
      ],
    },
    {
      name: "Face Pull",
      muscleGroup: "Rear Delts / Rotator Cuff / Traps",
      unit: "kg",
      sets: [
        { setNo: 1, target: 20, lastWeight: 14, lastReps: 20, weight: null, reps: null, done: false },
      ],
    },
  ],
};

describe("initialLoggingState", () => {
  it("defaults to the steppers variant with no sets marked done", () => {
    const state = initialLoggingState(draft);
    expect(state.variant).toBe("steppers");
    expect(state.exercises[0].sets[0].done).toBe(false);
  });

  it("carries week and isFromPlan through from the draft", () => {
    const state = initialLoggingState(draft);
    expect(state.week).toBe(2);
    expect(state.isFromPlan).toBe(true);
  });
});

describe("loggingReducer", () => {
  it("updates a set's weight without touching other sets", () => {
    const state = initialLoggingState(draft);
    const next = loggingReducer(state, {
      type: "SET_WEIGHT",
      exerciseIndex: 0,
      setIndex: 1,
      weight: 33,
    });
    expect(next.exercises[0].sets[1].weight).toBe(33);
    expect(next.exercises[0].sets[0].weight).toBeNull();
    expect(next.exercises[1].sets[0].weight).toBeNull();
  });

  it("updates a set's reps independently of weight", () => {
    const state = initialLoggingState(draft);
    const next = loggingReducer(state, {
      type: "SET_REPS",
      exerciseIndex: 0,
      setIndex: 1,
      reps: 12,
    });
    expect(next.exercises[0].sets[1].reps).toBe(12);
    expect(next.exercises[0].sets[1].weight).toBeNull();
  });

  it("toggles a set's done flag", () => {
    const state = initialLoggingState(draft);
    const next = loggingReducer(state, {
      type: "TOGGLE_DONE",
      exerciseIndex: 0,
      setIndex: 0,
    });
    expect(next.exercises[0].sets[0].done).toBe(true);

    const toggledBack = loggingReducer(next, {
      type: "TOGGLE_DONE",
      exerciseIndex: 0,
      setIndex: 0,
    });
    expect(toggledBack.exercises[0].sets[0].done).toBe(false);
  });

  it("prefills weight/reps from the set's last-time values", () => {
    const state = initialLoggingState(draft);
    const next = loggingReducer(state, {
      type: "PREFILL",
      exerciseIndex: 0,
      setIndex: 1,
    });
    expect(next.exercises[0].sets[1].weight).toBe(33);
    expect(next.exercises[0].sets[1].reps).toBe(12);
  });

  it("preserves entered values when switching variants", () => {
    let state = initialLoggingState(draft);
    state = loggingReducer(state, {
      type: "SET_WEIGHT",
      exerciseIndex: 0,
      setIndex: 0,
      weight: 25,
    });
    state = loggingReducer(state, { type: "SET_VARIANT", variant: "fields" });
    expect(state.variant).toBe("fields");
    expect(state.exercises[0].sets[0].weight).toBe(25);

    state = loggingReducer(state, { type: "SET_VARIANT", variant: "chips" });
    expect(state.variant).toBe("chips");
    expect(state.exercises[0].sets[0].weight).toBe(25);
  });
});

describe("loggingProgress", () => {
  it("computes done/total/pct across all exercises", () => {
    let state = initialLoggingState(draft);
    expect(loggingProgress(state)).toEqual({ done: 0, total: 3, pct: 0 });

    state = loggingReducer(state, {
      type: "TOGGLE_DONE",
      exerciseIndex: 0,
      setIndex: 0,
    });
    // 1/3 = 33.33... -> 33.
    expect(loggingProgress(state)).toEqual({ done: 1, total: 3, pct: 33 });

    state = loggingReducer(state, {
      type: "TOGGLE_DONE",
      exerciseIndex: 1,
      setIndex: 0,
    });
    state = loggingReducer(state, {
      type: "TOGGLE_DONE",
      exerciseIndex: 0,
      setIndex: 1,
    });
    expect(loggingProgress(state)).toEqual({ done: 3, total: 3, pct: 100 });
  });
});
