import { eq } from "drizzle-orm";
import { db } from "./index";
import { users, workouts, exercises, sets } from "./schema";
import { resolveSeedCredentials } from "./seed-credentials";
import { seedUserProfile, seedWorkouts } from "./seed-data";
import { hashPassword } from "../lib/password";

/** Numeric columns are string-typed on select (Drizzle `numeric`); format on insert. */
function num(value: number | null): string | null {
  return value === null ? null : value.toFixed(2);
}

async function upsertUser(email: string, name: string, password: string) {
  const passwordHash = await hashPassword(password);
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing) {
    const [updated] = await db
      .update(users)
      .set({ passwordHash, name })
      .where(eq(users.id, existing.id))
      .returning();
    return updated;
  }

  const [created] = await db
    .insert(users)
    .values({
      email,
      name,
      passwordHash,
      heightCm: seedUserProfile.heightCm,
      goalWeightKg: num(seedUserProfile.goalWeightKg),
    })
    .returning();
  return created;
}

async function seedPrimaryUserWorkouts(userId: string) {
  // Idempotent: clear this user's previously seeded workouts before
  // re-inserting (cascades to exercises/sets via FK ON DELETE CASCADE).
  await db.delete(workouts).where(eq(workouts.userId, userId));

  for (const workout of seedWorkouts) {
    const [insertedWorkout] = await db
      .insert(workouts)
      .values({
        userId,
        date: workout.date,
        letter: workout.letter,
        week: workout.week,
        status: workout.status,
        focus: workout.focus,
        bodyWeightKg: num(workout.bodyWeightKg),
        preworkout: workout.preworkout,
        warmup: workout.warmup,
        nutrition: workout.nutrition,
        activity: workout.activity,
        recovery: workout.recovery,
        summary: workout.summary,
        coachNotes: workout.coachNotes,
        rules: workout.rules,
      })
      .returning();

    for (const [orderIndex, exercise] of workout.exercises.entries()) {
      const [insertedExercise] = await db
        .insert(exercises)
        .values({
          workoutId: insertedWorkout.id,
          name: exercise.name,
          muscleGroup: exercise.muscleGroup,
          unit: exercise.unit,
          orderIndex,
          feedback: exercise.feedback,
          nextTarget: exercise.nextTarget,
          note: exercise.note,
        })
        .returning();

      if (exercise.sets.length > 0) {
        await db.insert(sets).values(
          exercise.sets.map((set) => ({
            exerciseId: insertedExercise.id,
            setNo: set.setNo,
            weight: num(set.weight),
            reps: set.reps,
            repsTarget: set.repsTarget,
            note: set.note,
          })),
        );
      }
    }
  }
}

async function main() {
  const credentials = resolveSeedCredentials(process.env);

  const primaryUser = await upsertUser(
    credentials.primary.email,
    "Alex",
    credentials.primary.password,
  );
  const secondUser = await upsertUser(
    credentials.second.email,
    "Partner",
    credentials.second.password,
  );

  await seedPrimaryUserWorkouts(primaryUser.id);
  // Second user intentionally starts with no workouts (Assumptions in the plan).

  if (credentials.generatedPassword.primary) {
    console.log(
      `Generated local dev password for ${primaryUser.email}: ${credentials.primary.password}`,
    );
  }
  if (credentials.generatedPassword.second) {
    console.log(
      `Generated local dev password for ${secondUser.email}: ${credentials.second.password}`,
    );
  }

  console.log(
    `Seeded 2 users; ${seedWorkouts.length} workouts for ${primaryUser.email}.`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$client.end();
  });
