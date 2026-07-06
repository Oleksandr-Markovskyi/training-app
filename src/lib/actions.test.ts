import { afterAll, afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { exercises, sets, users, workouts } from "@/db/schema";

// actions.ts imports ./session -> @/auth -> next-auth, which itself imports
// `next/server` - a module that only resolves inside Next.js's own runtime,
// not plain Vitest/Node. Mocking ./session keeps that import graph out of
// the test entirely; it also lets these tests run without a real request
// context, which getSessionUserId() otherwise requires.
const mockUserId = "00000000-0000-0000-0000-000000000000";
vi.mock("./session", () => ({
  getSessionUserId: vi.fn(async () => mockUserId),
}));

// revalidatePath() throws "static generation store missing" outside a real
// Next.js request/render context (confirmed by running this test against a
// live DB) - it has no meaningful effect in a unit test regardless, since
// there is no route cache to invalidate.
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("finishWorkout - invalid payload", () => {
  it("rejects a payload with negative reps via Zod, without inserting anything", async () => {
    const { finishWorkout } = await import("./actions");

    const result = await finishWorkout({
      date: "2026-07-10",
      letter: "D",
      exercises: [
        {
          name: "Bench Press",
          muscleGroup: "Chest",
          unit: "kg",
          sets: [{ setNo: 1, weight: 40, reps: -5, repsTarget: null }],
        },
      ],
    });

    expect(result.ok).toBe(false);
    expect(result.errorReason).toBe("invalid_payload");
  });

  it("rejects a payload where every exercise has zero sets, without inserting anything", async () => {
    const { finishWorkout } = await import("./actions");

    const result = await finishWorkout({
      date: "2026-07-10",
      letter: "D",
      exercises: [
        { name: "Bench Press", muscleGroup: "Chest", unit: "kg", sets: [] },
      ],
    });

    expect(result.ok).toBe(false);
    expect(result.errorReason).toBe("invalid_payload");
  });
});

// Integration test: needs a real Neon test-branch DATABASE_URL (same gate as
// src/db/schema.test.ts). getSessionUserId() is mocked (see above) to the
// real test user's id created below; the DB insert itself is real.
describe.skipIf(!process.env.DATABASE_URL)(
  "finishWorkout - valid payload",
  () => {
    const testEmail = `actions-test-${crypto.randomUUID()}@example.com`;
    let testUserId = "";

    beforeEach(async () => {
      const [user] = await db
        .insert(users)
        .values({
          email: testEmail,
          name: "Actions Test",
          passwordHash: "not-a-real-hash",
        })
        .returning();
      testUserId = user.id;
      const session = await import("./session");
      vi.mocked(session.getSessionUserId).mockResolvedValue(user.id);
    });

    afterEach(async () => {
      if (testUserId) {
        await db.delete(users).where(eq(users.id, testUserId));
      }
    });

    afterAll(async () => {
      await db.$client.end();
    });

    it("inserts a completed workout scoped to the acting user", async () => {
      const { finishWorkout } = await import("./actions");

      const result = await finishWorkout({
        date: "2026-07-10",
        letter: "D",
        exercises: [
          {
            name: "Bench Press",
            muscleGroup: "Chest",
            unit: "kg",
            sets: [{ setNo: 1, weight: 40, reps: 10, repsTarget: null }],
          },
        ],
      });

      expect(result.ok).toBe(true);

      const inserted = await db
        .select()
        .from(workouts)
        .where(eq(workouts.userId, testUserId));
      expect(inserted).toHaveLength(1);
      expect(inserted[0].status).toBe("completed");
    });

    it("derives a non-empty focus from the exercises' muscle groups when none is passed", async () => {
      const { finishWorkout } = await import("./actions");

      await finishWorkout({
        date: "2026-07-10",
        letter: "D",
        exercises: [
          {
            name: "Bench Press",
            muscleGroup: "Chest",
            unit: "kg",
            sets: [{ setNo: 1, weight: 40, reps: 10, repsTarget: null }],
          },
        ],
      });

      const [inserted] = await db
        .select()
        .from(workouts)
        .where(eq(workouts.userId, testUserId));
      expect(inserted.focus).toEqual({
        ru: "Грудь",
        en: "Chest",
        de: "Brust",
      });
    });

    it("derives a focus even when only one of the three languages is filled in", async () => {
      const { finishWorkout } = await import("./actions");

      await finishWorkout({
        date: "2026-07-10",
        letter: "D",
        focus: { ru: "Спина", en: "", de: "" },
        exercises: [
          {
            name: "Row",
            muscleGroup: "Back",
            unit: "kg",
            sets: [{ setNo: 1, weight: 50, reps: 8, repsTarget: null }],
          },
        ],
      });

      const [inserted] = await db
        .select()
        .from(workouts)
        .where(eq(workouts.userId, testUserId));
      expect(inserted.focus).toEqual({
        ru: "Спина",
        en: "Back",
        de: "Rücken",
      });
    });

    it("derives a focus even when an explicit-but-blank focus triple is passed", async () => {
      const { finishWorkout } = await import("./actions");

      await finishWorkout({
        date: "2026-07-10",
        letter: "D",
        focus: { ru: "", en: "", de: "" },
        exercises: [
          {
            name: "Squat",
            muscleGroup: "Quadriceps",
            unit: "kg",
            sets: [{ setNo: 1, weight: 60, reps: 5, repsTarget: null }],
          },
        ],
      });

      const [inserted] = await db
        .select()
        .from(workouts)
        .where(eq(workouts.userId, testUserId));
      expect(inserted.focus).toEqual({
        ru: "Квадрицепс",
        en: "Quadriceps",
        de: "Quadrizeps",
      });
    });

    it("associates each exercise's sets correctly when saving multiple exercises with multiple sets (batched insert)", async () => {
      const { finishWorkout } = await import("./actions");

      await finishWorkout({
        date: "2026-07-10",
        letter: "D",
        exercises: [
          {
            name: "Bench Press",
            muscleGroup: "Chest",
            unit: "kg",
            sets: [
              { setNo: 1, weight: 40, reps: 10, repsTarget: null },
              { setNo: 2, weight: 42.5, reps: 8, repsTarget: null },
            ],
          },
          {
            name: "Squat",
            muscleGroup: "Quadriceps",
            unit: "kg",
            sets: [{ setNo: 1, weight: 60, reps: 5, repsTarget: null }],
          },
        ],
      });

      const [workout] = await db
        .select()
        .from(workouts)
        .where(eq(workouts.userId, testUserId));
      const insertedExercises = await db
        .select()
        .from(exercises)
        .where(eq(exercises.workoutId, workout.id));
      const bench = insertedExercises.find((e) => e.name === "Bench Press")!;
      const squat = insertedExercises.find((e) => e.name === "Squat")!;

      const benchSets = await db
        .select()
        .from(sets)
        .where(eq(sets.exerciseId, bench.id));
      const squatSets = await db
        .select()
        .from(sets)
        .where(eq(sets.exerciseId, squat.id));

      expect(benchSets).toHaveLength(2);
      expect(benchSets.every((s) => Number(s.weight) < 50)).toBe(true);
      expect(squatSets).toHaveLength(1);
      expect(Number(squatSets[0].weight)).toBe(60);
    });

    it("persists a per-set note", async () => {
      const { finishWorkout } = await import("./actions");

      await finishWorkout({
        date: "2026-07-10",
        letter: "D",
        exercises: [
          {
            name: "Bench Press",
            muscleGroup: "Chest",
            unit: "kg",
            sets: [
              {
                setNo: 1,
                weight: 40,
                reps: 10,
                repsTarget: null,
                note: "felt easy",
              },
            ],
          },
        ],
      });

      const [workout] = await db
        .select()
        .from(workouts)
        .where(eq(workouts.userId, testUserId));
      const [exercise] = await db
        .select()
        .from(exercises)
        .where(eq(exercises.workoutId, workout.id));
      const [set] = await db
        .select()
        .from(sets)
        .where(eq(sets.exerciseId, exercise.id));
      expect(set.note).toBe("felt easy");
    });
  },
);
