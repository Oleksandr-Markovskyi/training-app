import { describe, it, expect } from "vitest";
import { seedWorkouts, seedUserProfile } from "./seed-data";

describe("seed-data transcription", () => {
  it("has exactly 5 workouts: 4 completed + 1 planned", () => {
    expect(seedWorkouts).toHaveLength(5);
    const completed = seedWorkouts.filter((w) => w.status === "completed");
    const planned = seedWorkouts.filter((w) => w.status === "planned");
    expect(completed).toHaveLength(4);
    expect(planned).toHaveLength(1);
  });

  it("transcribes B's Chest Press with the exact source weights/reps", () => {
    const b = seedWorkouts.find((w) => w.date === "2026-06-30")!;
    const chestPress = b.exercises.find((e) => e.name === "Chest Press")!;
    expect(chestPress.sets).toEqual([
      { setNo: 1, weight: 27, reps: 20, repsTarget: null },
      { setNo: 2, weight: 36, reps: 15, repsTarget: null },
      { setNo: 3, weight: 41, reps: 15, repsTarget: null },
      {
        setNo: 4,
        weight: 45,
        reps: 15,
        repsTarget: null,
        note: "15th rep slightly dirty",
      },
    ]);
  });

  it("assigns A and B an explicit completed status (absent in the source)", () => {
    const a = seedWorkouts.find((w) => w.date === "2026-06-28")!;
    const b = seedWorkouts.find((w) => w.date === "2026-06-30")!;
    expect(a.status).toBe("completed");
    expect(b.status).toBe("completed");
  });

  it("transcribes A2's source status 'completed_partial' as completed (schema has no partial status)", () => {
    const a2 = seedWorkouts.find((w) => w.date === "2026-07-05")!;
    expect(a2.status).toBe("completed");
    expect(a2.summary).toMatchObject({
      status: "Workout shortened due to time limitations.",
    });
  });

  it("keeps the source status for both C entries (planned 07-02, completed 07-03)", () => {
    const cPlanned = seedWorkouts.find((w) => w.date === "2026-07-02")!;
    const cCompleted = seedWorkouts.find((w) => w.date === "2026-07-03")!;
    expect(cPlanned.status).toBe("planned");
    expect(cCompleted.status).toBe("completed");
  });

  it("preserves the planned C bodyweight Hyperextension set (weight 0, no reps yet)", () => {
    const cPlanned = seedWorkouts.find((w) => w.date === "2026-07-02")!;
    const hyperextension = cPlanned.exercises.find(
      (e) => e.name === "Hyperextension",
    )!;
    expect(hyperextension.sets[0]).toEqual({
      setNo: 1,
      weight: 0,
      reps: null,
      repsTarget: 15,
    });
  });

  it("preserves the completed C empty-sets exercise (Dead Bug)", () => {
    const cCompleted = seedWorkouts.find((w) => w.date === "2026-07-03")!;
    const deadBug = cCompleted.exercises.find((e) => e.name === "Dead Bug")!;
    expect(deadBug.sets).toEqual([]);
  });

  it("gives every workout a DE focus/goal translation alongside RU/EN", () => {
    for (const workout of seedWorkouts) {
      expect(workout.focus.de.length).toBeGreaterThan(0);
    }
  });

  it("carries the user profile from the source (height 183cm, goal 86kg)", () => {
    expect(seedUserProfile).toEqual({ heightCm: 183, goalWeightKg: 86 });
  });
});
