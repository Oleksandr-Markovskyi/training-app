import { describe, it, expect } from "vitest";
import { recommendNextWorkout } from "./recommendation";
import type { Session } from "./types";

const focusPlaceholder = { ru: "-", en: "-", de: "-" };

function session(
  date: string,
  exercises: Session["exercises"],
): Session {
  return {
    date,
    letter: "X",
    week: null,
    status: "completed",
    focus: focusPlaceholder,
    bodyWeightKg: null,
    exercises,
  };
}

function exercise(
  name: string,
  muscleGroup: string,
  weight: number,
  reps = 1,
): Session["exercises"][number] {
  return {
    name,
    muscleGroup,
    unit: "kg",
    sets: [{ setNo: 1, weight, reps, repsTarget: null }],
  };
}

describe("recommendNextWorkout - no history", () => {
  it("reports enoughData=false for an empty session list", () => {
    const result = recommendNextWorkout([], "2026-07-04");
    expect(result).toEqual({
      enoughData: false,
      focusGroups: [],
      suggestedExercises: [],
      balanceHint: null,
    });
  });
});

describe("recommendNextWorkout - focus group ranking and reasons", () => {
  // Chest last trained 06-20 (14 days ago, >=7 -> stale). Legs last trained
  // 06-29 (5 days ago, low relative volume -> gap -> low-volume). Back last
  // trained 07-02 (2 days ago, highest relative volume -> balance, the
  // catch-all reason for a recently-trained, non-gap group).
  const sessions = [
    session("2026-06-20", [exercise("Chest Press", "Chest", 40, 10)]), // 400
    session("2026-06-29", [exercise("Leg Curl", "Legs", 10, 5)]), // 50
    session("2026-07-02", [exercise("Deadlift", "Back", 100, 10)]), // 1000
  ];
  const result = recommendNextWorkout(sessions, "2026-07-04");

  it("ranks groups by days-since-trained, descending", () => {
    expect(result.enoughData).toBe(true);
    expect(result.focusGroups.map((g) => g.group)).toEqual([
      "Chest",
      "Legs",
      "Back",
    ]);
    expect(result.focusGroups.map((g) => g.daysSince)).toEqual([14, 5, 2]);
  });

  it("assigns stale/low-volume/balance reasons correctly", () => {
    expect(result.focusGroups.map((g) => g.reason)).toEqual([
      "stale",
      "low-volume",
      "balance",
    ]);
  });

  it("localizes each focus group's name via the canonical taxonomy", () => {
    expect(result.focusGroups[0].name.en).toBe("Chest");
    expect(result.focusGroups[0].name.ru).toBe("Грудь");
  });

  it("suggests each group's most recent exercise with a +2.5kg next-weight hint", () => {
    const byName = Object.fromEntries(
      result.suggestedExercises.map((e) => [e.name, e]),
    );
    expect(byName["Chest Press"]).toMatchObject({
      lastWeight: 40,
      suggestedWeight: 42.5,
    });
    expect(byName["Leg Curl"]).toMatchObject({
      lastWeight: 10,
      suggestedWeight: 12.5,
    });
    expect(byName["Deadlift"]).toMatchObject({
      lastWeight: 100,
      suggestedWeight: 102.5,
    });
  });
});

describe("recommendNextWorkout - daysSince clamping", () => {
  it("clamps daysSince to 0 instead of going negative when `today` predates the last-trained date", () => {
    // Simulates a server/client clock disagreement (see daysBetween's own
    // comment): a workout saved with tomorrow's client-local date, then
    // read back with today's server-local date already in the past.
    const sessions = [session("2026-07-05", [exercise("Chest Press", "Chest", 40, 10)])];
    const result = recommendNextWorkout(sessions, "2026-07-04");
    expect(result.focusGroups[0].daysSince).toBe(0);
  });
});

describe("recommendNextWorkout - suggestedExercises cap", () => {
  it("caps suggested exercises at 5 even when more focus-group lifts exist", () => {
    const sessions = [
      session("2026-07-01", [
        exercise("Chest Press", "Chest", 40),
        exercise("Incline Press", "Chest", 30),
        exercise("Pec Deck", "Chest", 20),
        exercise("Cable Fly", "Chest", 10),
        exercise("Push-up", "Chest", 0),
        exercise("Dip", "Chest", 5),
      ]),
    ];
    const result = recommendNextWorkout(sessions, "2026-07-04");
    expect(result.suggestedExercises.length).toBeLessThanOrEqual(5);
  });
});

describe("recommendNextWorkout - balanceHint", () => {
  it("suggests add-back when back volume is under 40%", () => {
    const sessions = [session("2026-07-01", [exercise("Bench", "Chest", 50)])];
    expect(recommendNextWorkout(sessions, "2026-07-04").balanceHint).toBe(
      "add-back",
    );
  });

  it("suggests add-front when front volume is under 40%", () => {
    const sessions = [session("2026-07-01", [exercise("Row", "Back", 50)])];
    expect(recommendNextWorkout(sessions, "2026-07-04").balanceHint).toBe(
      "add-front",
    );
  });

  it("suggests add-lower when lower-body volume is under 35%", () => {
    const sessions = [
      session("2026-07-01", [
        exercise("Bench", "Chest", 50), // front + upper
        exercise("Row", "Back", 34), // back + upper
        exercise("Hip Thrust", "Lower Back / Glutes / Hamstrings", 16), // back + lower
      ]),
    ];
    expect(recommendNextWorkout(sessions, "2026-07-04").balanceHint).toBe(
      "add-lower",
    );
  });

  it("suggests add-upper when upper-body volume is under 35%", () => {
    const sessions = [
      session("2026-07-01", [
        exercise("Squat", "Quadriceps", 50), // front + lower
        exercise("Hip Thrust", "Lower Back / Glutes / Hamstrings", 34), // back + lower
        exercise("Row", "Back", 16), // back + upper
      ]),
    ];
    expect(recommendNextWorkout(sessions, "2026-07-04").balanceHint).toBe(
      "add-upper",
    );
  });

  it("returns null when the body is already balanced", () => {
    const sessions = [
      session("2026-07-01", [
        exercise("Bench", "Chest", 50), // front + upper
        exercise("Hip Thrust", "Lower Back / Glutes / Hamstrings", 50), // back + lower
      ]),
    ];
    expect(recommendNextWorkout(sessions, "2026-07-04").balanceHint).toBeNull();
  });
});
