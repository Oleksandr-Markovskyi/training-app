import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/** A UI-chrome-independent display string translated into all 3 app languages. */
export interface LocalizedText {
  ru: string;
  en: string;
  de: string;
}

/** A registered user (Alex or his wife) - each user's data is fully isolated. */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  heightCm: integer("height_cm"),
  goalWeightKg: numeric("goal_weight_kg", { precision: 5, scale: 2 }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/** A single training session: either a completed log entry or a planned workout. */
export const workouts = pgTable(
  "workouts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    letter: text("letter").notNull(),
    week: integer("week"),
    status: text("status", { enum: ["planned", "completed"] }).notNull(),
    // {ru, en, de} - a workout's focus/goal label needs all 3 UI languages
    // (Task 4/5 i18n scope fix), so this is JSONB, not a single text column.
    focus: jsonb("focus").$type<LocalizedText>(),
    bodyWeightKg: numeric("body_weight_kg", { precision: 5, scale: 2 }),
    preworkout: jsonb("preworkout"),
    warmup: jsonb("warmup"),
    nutrition: jsonb("nutrition"),
    activity: jsonb("activity"),
    recovery: jsonb("recovery"),
    summary: jsonb("summary"),
    coachNotes: jsonb("coach_notes"),
    rules: jsonb("rules"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("workouts_user_date_idx").on(table.userId, table.date),
    index("workouts_user_status_idx").on(table.userId, table.status),
  ],
);

/** One exercise performed (or planned) within a workout, in display order. */
export const exercises = pgTable("exercises", {
  id: uuid("id").primaryKey().defaultRandom(),
  workoutId: uuid("workout_id")
    .notNull()
    .references(() => workouts.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  muscleGroup: text("muscle_group").notNull(),
  unit: text("unit").notNull(),
  orderIndex: integer("order_index").notNull(),
  feedback: text("feedback"),
  nextTarget: text("next_target"),
  note: text("note"),
});

/** One working set within an exercise (weight x reps, or a planned target). */
export const sets = pgTable("sets", {
  id: uuid("id").primaryKey().defaultRandom(),
  exerciseId: uuid("exercise_id")
    .notNull()
    .references(() => exercises.id, { onDelete: "cascade" }),
  setNo: integer("set_no").notNull(),
  weight: numeric("weight", { precision: 6, scale: 2 }),
  reps: integer("reps"),
  repsTarget: integer("reps_target"),
  note: text("note"),
  done: boolean("done").notNull().default(false),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Workout = typeof workouts.$inferSelect;
export type NewWorkout = typeof workouts.$inferInsert;
export type Exercise = typeof exercises.$inferSelect;
export type NewExercise = typeof exercises.$inferInsert;
export type Set = typeof sets.$inferSelect;
export type NewSet = typeof sets.$inferInsert;
