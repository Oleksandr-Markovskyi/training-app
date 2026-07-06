import { afterAll, afterEach, describe, it, expect } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { exercises, sets, users, workouts } from "@/db/schema";
import {
  getSessions,
  getSession,
  getPlanned,
  getExerciseCatalog,
} from "./queries";

// Integration test: needs a real Neon test-branch DATABASE_URL (same gate as
// src/db/schema.test.ts - see the plan's Deferred Verification section).
//
// getSessions/getSession/getPlanned always query through the shared pooled
// `db` (not a transaction handle), so an uncommitted tx.insert() would never
// be visible to them - unlike schema.test.ts's self-contained round-trip,
// this test commits real rows and cleans them up in afterEach instead of
// relying on a rollback.
// Single file-level afterAll: db.$client.end() must run once, after every
// describe block's tests are done - a per-describe afterAll would close the
// shared pool before a later describe block in this file gets to use it.
afterAll(async () => {
  await db.$client.end();
});

describe.skipIf(!process.env.DATABASE_URL)("per-user query isolation", () => {
  const testEmails: string[] = [];

  afterEach(async () => {
    for (const email of testEmails.splice(0)) {
      await db.delete(users).where(eq(users.email, email));
    }
  });

  it("never returns another user's sessions, session detail, or plan", async () => {
    const emailA = `query-test-a-${crypto.randomUUID()}@example.com`;
    const emailB = `query-test-b-${crypto.randomUUID()}@example.com`;
    testEmails.push(emailA, emailB);

    const [userA] = await db
      .insert(users)
      .values({ email: emailA, name: "User A", passwordHash: "not-a-real-hash" })
      .returning();
    const [userB] = await db
      .insert(users)
      .values({ email: emailB, name: "User B", passwordHash: "not-a-real-hash" })
      .returning();

    const [workoutA] = await db
      .insert(workouts)
      .values({
        userId: userA.id,
        date: "2026-01-01",
        letter: "A",
        status: "completed",
      })
      .returning();
    await db.insert(workouts).values({
      userId: userB.id,
      date: "2026-01-02",
      letter: "A",
      status: "planned",
    });

    const sessionsForB = await getSessions(userB.id);
    expect(sessionsForB).toHaveLength(0);

    const crossUserSession = await getSession(userB.id, workoutA.id);
    expect(crossUserSession).toBeNull();

    const plannedForA = await getPlanned(userA.id);
    expect(plannedForA).toBeNull();
  });
});

describe.skipIf(!process.env.DATABASE_URL)("getExerciseCatalog", () => {
  const testEmails: string[] = [];

  afterEach(async () => {
    for (const email of testEmails.splice(0)) {
      await db.delete(users).where(eq(users.email, email));
    }
  });

  it("dedupes by exercise name (keeping the most recent group/unit) and excludes other users' exercises", async () => {
    const emailA = `catalog-test-a-${crypto.randomUUID()}@example.com`;
    const emailB = `catalog-test-b-${crypto.randomUUID()}@example.com`;
    testEmails.push(emailA, emailB);

    const [userA] = await db
      .insert(users)
      .values({ email: emailA, name: "User A", passwordHash: "not-a-real-hash" })
      .returning();
    const [userB] = await db
      .insert(users)
      .values({ email: emailB, name: "User B", passwordHash: "not-a-real-hash" })
      .returning();

    const [olderWorkout] = await db
      .insert(workouts)
      .values({ userId: userA.id, date: "2026-01-01", letter: "A", status: "completed" })
      .returning();
    const [newerWorkout] = await db
      .insert(workouts)
      .values({ userId: userA.id, date: "2026-01-10", letter: "B", status: "completed" })
      .returning();
    const [otherUserWorkout] = await db
      .insert(workouts)
      .values({ userId: userB.id, date: "2026-01-05", letter: "A", status: "completed" })
      .returning();

    await db.insert(exercises).values([
      {
        workoutId: olderWorkout.id,
        name: "Bench Press",
        muscleGroup: "Chest",
        unit: "kg",
        orderIndex: 0,
      },
      {
        workoutId: newerWorkout.id,
        name: "Bench Press",
        muscleGroup: "Upper Chest",
        unit: "lb",
        orderIndex: 0,
      },
      {
        workoutId: newerWorkout.id,
        name: "Squat",
        muscleGroup: "Quadriceps",
        unit: "kg",
        orderIndex: 1,
      },
      {
        workoutId: otherUserWorkout.id,
        name: "Foreign Lift",
        muscleGroup: "Back",
        unit: "kg",
        orderIndex: 0,
      },
    ]);

    const catalog = await getExerciseCatalog(userA.id);

    expect(catalog.filter((e) => e.name === "Foreign Lift")).toHaveLength(0);
    expect(catalog.filter((e) => e.name === "Bench Press")).toHaveLength(1);
    expect(catalog.find((e) => e.name === "Bench Press")).toEqual({
      name: "Bench Press",
      muscleGroup: "Upper Chest",
      unit: "lb",
    });
    expect(catalog.find((e) => e.name === "Squat")).toEqual({
      name: "Squat",
      muscleGroup: "Quadriceps",
      unit: "kg",
    });
  });

  it("breaks a same-date tie by createdAt, not an unspecified order", async () => {
    const email = `catalog-tie-${crypto.randomUUID()}@example.com`;
    testEmails.push(email);

    const [user] = await db
      .insert(users)
      .values({ email, name: "Tie User", passwordHash: "not-a-real-hash" })
      .returning();

    const sameDate = "2026-02-01";
    const [firstWorkout] = await db
      .insert(workouts)
      .values({ userId: user.id, date: sameDate, letter: "A", status: "completed" })
      .returning();
    // Inserted after firstWorkout, so its defaultNow() createdAt is later
    // even though the calendar `date` column is identical.
    const [secondWorkout] = await db
      .insert(workouts)
      .values({ userId: user.id, date: sameDate, letter: "B", status: "completed" })
      .returning();

    await db.insert(exercises).values([
      {
        workoutId: firstWorkout.id,
        name: "Chest Press",
        muscleGroup: "Chest",
        unit: "kg",
        orderIndex: 0,
      },
      {
        workoutId: secondWorkout.id,
        name: "Chest Press",
        muscleGroup: "Upper Chest",
        unit: "kg",
        orderIndex: 0,
      },
    ]);

    const catalog = await getExerciseCatalog(user.id);
    expect(catalog.find((e) => e.name === "Chest Press")).toEqual({
      name: "Chest Press",
      muscleGroup: "Upper Chest",
      unit: "kg",
    });
  });
});

describe.skipIf(!process.env.DATABASE_URL)(
  "getSessions - same-date ordering",
  () => {
    const testEmails: string[] = [];

    afterEach(async () => {
      for (const email of testEmails.splice(0)) {
        await db.delete(users).where(eq(users.email, email));
      }
    });

    it("breaks a same-date tie by createdAt, returning the most recently inserted workout first", async () => {
      const email = `sessions-tie-${crypto.randomUUID()}@example.com`;
      testEmails.push(email);

      const [user] = await db
        .insert(users)
        .values({ email, name: "Sessions Tie User", passwordHash: "not-a-real-hash" })
        .returning();

      const sameDate = "2026-04-01";
      const [first] = await db
        .insert(workouts)
        .values({ userId: user.id, date: sameDate, letter: "A", status: "completed" })
        .returning();
      const [second] = await db
        .insert(workouts)
        .values({ userId: user.id, date: sameDate, letter: "B", status: "completed" })
        .returning();

      const sessions = await getSessions(user.id);
      expect(sessions[0].id).toBe(second.id);
      expect(sessions[1].id).toBe(first.id);
    });
  },
);

describe.skipIf(!process.env.DATABASE_URL)(
  "getSessions - exercise/set ordering after batched loading",
  () => {
    const testEmails: string[] = [];

    afterEach(async () => {
      for (const email of testEmails.splice(0)) {
        await db.delete(users).where(eq(users.email, email));
      }
    });

    it("preserves each workout's exercise orderIndex and each exercise's set setNo after batching across workouts", async () => {
      const email = `order-test-${crypto.randomUUID()}@example.com`;
      testEmails.push(email);

      const [user] = await db
        .insert(users)
        .values({ email, name: "Order User", passwordHash: "not-a-real-hash" })
        .returning();

      const [workout] = await db
        .insert(workouts)
        .values({ userId: user.id, date: "2026-03-01", letter: "A", status: "completed" })
        .returning();

      // Inserted out of orderIndex order on purpose.
      const [exB] = await db
        .insert(exercises)
        .values({ workoutId: workout.id, name: "B", muscleGroup: "Back", unit: "kg", orderIndex: 1 })
        .returning();
      const [exA] = await db
        .insert(exercises)
        .values({ workoutId: workout.id, name: "A", muscleGroup: "Chest", unit: "kg", orderIndex: 0 })
        .returning();

      // Inserted out of setNo order on purpose, on each exercise.
      await db.insert(sets).values([
        { exerciseId: exA.id, setNo: 2, weight: "20", reps: 8 },
        { exerciseId: exA.id, setNo: 1, weight: "10", reps: 10 },
        { exerciseId: exB.id, setNo: 2, weight: "40", reps: 6 },
        { exerciseId: exB.id, setNo: 1, weight: "30", reps: 12 },
      ]);

      const [session] = await getSessions(user.id);
      expect(session.exercises.map((e) => e.name)).toEqual(["A", "B"]);
      expect(session.exercises[0].sets.map((s) => s.setNo)).toEqual([1, 2]);
      expect(session.exercises[1].sets.map((s) => s.setNo)).toEqual([1, 2]);
    });
  },
);
