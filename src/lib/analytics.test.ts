import { describe, it, expect } from "vitest";
import { seedWorkouts, seedUserProfile } from "@/db/seed-data";
import {
  volumeByMuscle,
  balance,
  progressiveOverload,
  bodyweightProgress,
  sessionTonnage,
  sessionSetCount,
  latestWithField,
  deriveFocus,
  muscleGroupOptions,
} from "./analytics";
import type { Session } from "./types";

// Only completed sessions count toward analytics - matches the mockup's own
// `computeAnalytics()`, which only ever aggregates completed sessions, never
// a plan. Expected numbers below are hand-computed directly from these three
// completed seed workouts (A 06-28, B 06-30, C 07-03), not from the design
// mockup's separate hardcoded DATA object - see Task 5's DoD in the plan.
const completed = seedWorkouts.filter(
  (w) => w.status === "completed",
) as unknown as Session[];

describe("volumeByMuscle", () => {
  const result = volumeByMuscle(completed);

  it("sums weight x reps per raw muscle group across all completed sessions", () => {
    const chest = result.find((r) => r.group === "Chest")!;
    // A Chest Press (32x20 + 41x10 + 43x4 = 1222) + B Chest Press
    // (27x20 + 36x15 + 41x15 + 45x15 = 2370) = 3592.
    expect(chest.volume).toBe(3592);

    const shoulders = result.find((r) => r.group === "Shoulders")!;
    // 27x15 + 27x10 + 23x15 + 23x8 = 405 + 270 + 345 + 184 = 1204.
    expect(shoulders.volume).toBe(1204);
  });

  it("ranks the highest-volume group first and tags it high (>=75%)", () => {
    // A2 (2026-07-05) adds Seated Row (36x20+41x15+45x12=1875) and Lat
    // Pulldown (32x20+36x15+41x12=1672) to A's existing Back total (Seated
    // Row 1875 + Lat Pulldown (Behind Neck) 1590 = 3465), making Back
    // (3465+1875+1672=7012) the new highest-volume group, ahead of Chest's
    // unchanged 3592.
    expect(result[0].group).toBe("Back");
    expect(result[0].pct).toBe(100);
    expect(result[0].tag).toBe("high");
  });

  it("tags a bodyweight-only exercise's group as a gap (0 volume)", () => {
    // Back Extension Machine sets are all weight: 0 -> 0 volume.
    const lowerBack = result.find(
      (r) => r.group === "Lower Back / Glutes / Hamstrings",
    )!;
    expect(lowerBack.volume).toBe(0);
    expect(lowerBack.tag).toBe("gap");
  });

  it("tags an exercise with no sets performed as a gap (0 volume)", () => {
    // Dead Bug has sets: [] in the source.
    const core = result.find((r) => r.group === "Core")!;
    expect(core.volume).toBe(0);
    expect(core.tag).toBe("gap");
  });

  it("resolves a composite raw group label to its canonical localized name", () => {
    const rearDelts = result.find(
      (r) => r.group === "Rear Delts / Upper Back",
    )!;
    expect(rearDelts.name).toEqual({
      ru: "Задние дельты / Верх спины",
      en: "Rear Delts / Upper Back",
      de: "Hintere Schultern / Oberer Rücken",
    });
  });
});

describe("balance", () => {
  it("splits front/back and upper/lower volume, classifying composite groups correctly", () => {
    const result = balance(completed);
    // A2 (2026-07-05) adds volume to several groups (front: Adductors,
    // Quadriceps; back: Back, Hip Abductors), shifting the balance from the
    // pre-A2 67/33 front/back split. Grand total is now 36625; summed via
    // volumeByMuscle()'s per-group output (not hand-derived from source
    // data): front total 22047.5 / 36625 = 60.20% -> 60; upper total
    // 21661.5 / 36625 = 59.16% -> 59.
    expect(result).toEqual({
      frontPct: 60,
      backPct: 40,
      upperPct: 59,
      lowerPct: 41,
    });
  });
});

describe("progressiveOverload", () => {
  it("computes the weight delta oldest-to-newest for a lift trained in 2+ sessions", () => {
    const result = progressiveOverload(completed, "Chest Press");
    expect(result.points).toEqual([
      { letter: "A", date: "2026-06-28", weight: 43 },
      { letter: "B", date: "2026-06-30", weight: 45 },
    ]);
    expect(result.delta).toBe(2);
  });

  it("returns null delta ('need data') for a lift trained only once", () => {
    const result = progressiveOverload(completed, "Leg Press");
    expect(result.points).toHaveLength(1);
    expect(result.delta).toBeNull();
  });

  it("pools sets across multiple same-named exercise entries in one session, not just the first", () => {
    const twoEntriesSameSession: Session[] = [
      {
        date: "2026-07-10",
        letter: "D",
        week: null,
        status: "completed",
        focus: { ru: "-", en: "-", de: "-" },
        bodyWeightKg: null,
        exercises: [
          {
            name: "Chest Press",
            muscleGroup: "Chest",
            unit: "kg",
            sets: [{ setNo: 1, weight: 30, reps: 10, repsTarget: null }],
          },
          {
            name: "Chest Press",
            muscleGroup: "Chest",
            unit: "kg",
            sets: [{ setNo: 1, weight: 50, reps: 5, repsTarget: null }],
          },
        ],
      },
    ];
    const result = progressiveOverload(twoEntriesSameSession, "Chest Press");
    expect(result.points).toEqual([
      { letter: "D", date: "2026-07-10", weight: 50 },
    ]);
  });

  it("excludes a null-weight (not-yet-performed) set from the max, never treating it as 0", () => {
    const withPlannedSet: Session[] = [
      {
        date: "2026-07-10",
        letter: "D",
        week: 3,
        status: "completed",
        focus: { ru: "-", en: "-", de: "-" },
        bodyWeightKg: null,
        exercises: [
          {
            name: "Overhead Press",
            muscleGroup: "Shoulders",
            unit: "kg",
            sets: [
              { setNo: 1, weight: null, reps: null, repsTarget: 10 },
              { setNo: 2, weight: 40, reps: 8, repsTarget: null },
            ],
          },
        ],
      },
    ];
    const result = progressiveOverload(withPlannedSet, "Overhead Press");
    expect(result.points).toEqual([
      { letter: "D", date: "2026-07-10", weight: 40 },
    ]);
  });
});

describe("bodyweightProgress", () => {
  it("uses the earliest and latest recorded bodyweight among completed sessions", () => {
    // A has no bodyweight recorded (null); B=92.8kg is the earliest reading,
    // C-2026-07-03=92.0kg is the latest. goal=86kg from the user profile.
    const result = bodyweightProgress(completed, seedUserProfile.goalWeightKg);
    expect(result.start).toBe(92.8);
    expect(result.now).toBe(92.0);
    expect(result.goal).toBe(86);
    // (92.8 - 92.0) / (92.8 - 86) * 100 = 11.76... -> 12.
    expect(result.pct).toBe(12);
  });

  it("reports 100% when start already equals goal and the user stayed there", () => {
    const atGoal: Session[] = [
      { ...completed[0], date: "2026-08-01", bodyWeightKg: 86 },
      { ...completed[0], date: "2026-08-05", bodyWeightKg: 86 },
    ];
    expect(bodyweightProgress(atGoal, 86).pct).toBe(100);
  });

  it("reports 0% (not a stale 100%) when start equals goal but the user has since drifted away", () => {
    const driftedAway: Session[] = [
      { ...completed[0], date: "2026-08-01", bodyWeightKg: 86 },
      { ...completed[0], date: "2026-08-05", bodyWeightKg: 90 },
    ];
    expect(bodyweightProgress(driftedAway, 86).pct).toBe(0);
  });
});

describe("sessionTonnage / sessionSetCount", () => {
  it("matches the source's own summary.totalWorkingSets for session B (16 sets)", () => {
    const b = completed.find((s) => s.date === "2026-06-30")!;
    // 2370 (Chest Press) + 757.5 (Incline) + 1204 (Shoulder Press) + 1147.5
    // (Calf Raise) = 5479; 4 sets each x 4 exercises = 16 (cross-checked
    // against my-data.json's own summary.total_working_sets: 16 for B).
    expect(sessionTonnage(b)).toBe(5479);
    expect(sessionSetCount(b)).toBe(16);
  });
});

describe("deriveFocus", () => {
  it("joins up to 3 distinct canonical muscle-group names, in first-seen order, per language", () => {
    const result = deriveFocus([
      { muscleGroup: "Chest" },
      { muscleGroup: "Shoulders" },
      { muscleGroup: "Chest" },
      { muscleGroup: "Triceps" },
      { muscleGroup: "Back" },
    ]);
    expect(result).toEqual({
      ru: "Грудь, Плечи, Трицепс",
      en: "Chest, Shoulders, Triceps",
      de: "Brust, Schultern, Trizeps",
    });
  });

  it("falls back to the raw group string in every language when a group has no canonical entry", () => {
    const result = deriveFocus([{ muscleGroup: "Forearms" }]);
    expect(result).toEqual({ ru: "Forearms", en: "Forearms", de: "Forearms" });
  });

  it("returns an empty triple for an empty exercise list", () => {
    expect(deriveFocus([])).toEqual({ ru: "", en: "", de: "" });
  });
});

describe("muscleGroupOptions", () => {
  it("returns one option per canonical group, localized to the requested language", () => {
    const options = muscleGroupOptions("en");
    const chest = options.find((o) => o.value === "Chest");
    expect(chest).toEqual({ value: "Chest", label: "Chest" });
    const back = options.find((o) => o.value === "Rear Delts / Upper Back");
    expect(back?.label).toBe("Rear Delts / Upper Back");
  });

  it("localizes labels to Russian", () => {
    const options = muscleGroupOptions("ru");
    const chest = options.find((o) => o.value === "Chest");
    expect(chest?.label).toBe("Грудь");
  });
});

describe("latestWithField", () => {
  it("returns the chronologically newest match regardless of input order", () => {
    // A has nutrition: null, B and C-completed both have non-null nutrition
    // objects; C-completed (07-03) is chronologically newest.
    const newestFirst = [...completed].sort((a, b) =>
      b.date.localeCompare(a.date),
    );
    const oldestFirst = [...newestFirst].reverse();

    const fromNewestFirst = latestWithField(newestFirst, "recovery");
    const fromOldestFirst = latestWithField(oldestFirst, "recovery");
    expect(fromOldestFirst).toEqual(fromNewestFirst);
  });
});
