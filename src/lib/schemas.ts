import { z } from "zod";

export const finishSetSchema = z.object({
  setNo: z.number().int().positive(),
  weight: z.number().min(0).nullable(),
  reps: z.number().int().min(0).nullable(),
  repsTarget: z.number().int().min(0).nullable().optional(),
  note: z.string().optional(),
});

export const localizedTextSchema = z.object({
  ru: z.string(),
  en: z.string(),
  de: z.string(),
});

export const finishExerciseSchema = z.object({
  name: z.string().min(1),
  muscleGroup: z.string().min(1),
  unit: z.string().min(1),
  sets: z.array(finishSetSchema),
});

export const finishWorkoutSchema = z
  .object({
    date: z.string().min(1),
    letter: z.string().min(1),
    week: z.number().int().positive().nullable().optional(),
    bodyWeightKg: z.number().min(0).nullable().optional(),
    // Set only when this session was started from the user's current plan -
    // finishWorkout deletes that planned row so it doesn't linger forever
    // (see spec-verify fix for "plan never disappears").
    sourcePlanId: z.string().min(1).optional(),
    // Carried through from a plan/repeat draft's source session. When absent
    // (or blank - see finishWorkout), the server derives it from the
    // exercises' muscle groups instead.
    focus: localizedTextSchema.optional(),
    exercises: z.array(finishExerciseSchema).min(1),
  })
  // Defense-in-depth: the UI (both LoggingScreen and ManualLoggingScreen)
  // disables Finish until at least one set has data, but a payload with
  // every exercise's `sets` empty must still be rejected server-side -
  // otherwise it silently persists a degenerate zero-set "completed"
  // workout (and, when sourcePlanId is set, deletes the real plan with
  // nothing usable to show for it).
  .refine((data) => data.exercises.some((exercise) => exercise.sets.length > 0), {
    message: "At least one exercise must have at least one set",
    path: ["exercises"],
  });

export type FinishWorkoutPayload = z.infer<typeof finishWorkoutSchema>;
