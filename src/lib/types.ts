import type { LocalizedText } from "@/db/schema";

export type { LocalizedText };

export interface SessionSet {
  setNo: number;
  weight: number | null;
  reps: number | null;
  repsTarget: number | null;
  note?: string | null;
  done?: boolean;
}

export interface SessionExercise {
  name: string;
  muscleGroup: string;
  unit: string;
  feedback?: string | null;
  nextTarget?: string | null;
  note?: string | null;
  sets: SessionSet[];
}

/** A workout (planned or completed) with its exercises/sets, decoupled from
 * the Drizzle row shape so analytics.ts can be tested with plain fixtures. */
export interface Session {
  id?: string;
  date: string;
  letter: string;
  week: number | null;
  status: "planned" | "completed";
  focus: LocalizedText;
  bodyWeightKg: number | null;
  preworkout?: unknown;
  warmup?: unknown;
  nutrition?: unknown;
  activity?: unknown;
  recovery?: unknown;
  summary?: unknown;
  coachNotes?: string[] | null;
  rules?: string[] | null;
  exercises: SessionExercise[];
}
