import { afterAll, describe, it, expect } from "vitest";
import { db } from "./index";
import { users, workouts, exercises, sets } from "./schema";

// Sentinel thrown to roll back the test transaction deliberately - distinct
// from tx.rollback() (whose internal error type isn't a public drizzle-orm
// export) so cleanup here doesn't swallow a genuine DB/assertion failure.
class TestRollback extends Error {}

// Integration test: needs a real Neon test-branch DATABASE_URL (Task 2 of the
// plan). Skips cleanly - not a false pass - until that connection exists.
describe.skipIf(!process.env.DATABASE_URL)("schema round-trip", () => {
  afterAll(async () => {
    await db.$client.end();
  });

  it("writes and reads back a user + workout + exercise + set, including JSONB", async () => {
    await expect(
      db.transaction(async (tx) => {
        const [user] = await tx
          .insert(users)
          .values({
            email: `schema-test-${crypto.randomUUID()}@example.com`,
            name: "Schema Test",
            passwordHash: "not-a-real-hash",
            heightCm: 183,
            goalWeightKg: "86.00",
          })
          .returning();

        const [workout] = await tx
          .insert(workouts)
          .values({
            userId: user.id,
            date: "2026-06-28",
            letter: "A",
            week: 1,
            status: "completed",
            coachNotes: [
              "Back, legs and triceps received the highest volume.",
            ],
          })
          .returning();

        const [exercise] = await tx
          .insert(exercises)
          .values({
            workoutId: workout.id,
            name: "Seated Row",
            muscleGroup: "Back",
            unit: "kg",
            orderIndex: 0,
          })
          .returning();

        const [set] = await tx
          .insert(sets)
          .values({
            exerciseId: exercise.id,
            setNo: 1,
            weight: "36.00",
            reps: 20,
          })
          .returning();

        expect(user.email).toContain("@example.com");
        expect(workout.letter).toBe("A");
        expect(workout.coachNotes).toEqual([
          "Back, legs and triceps received the highest volume.",
        ]);
        expect(exercise.name).toBe("Seated Row");
        expect(set.weight).toBe("36.00");
        expect(set.reps).toBe(20);

        // Roll back deliberately - this is a read/write correctness check,
        // not seed data that should persist.
        throw new TestRollback();
      }),
    ).rejects.toThrow(TestRollback);
  });
});
