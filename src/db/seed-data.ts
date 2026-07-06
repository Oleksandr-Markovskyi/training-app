/**
 * Clean, typed transcription of /my-data.json. That file is hand-authored
 * with smart quotes and two entries appended after the closing brace, so it
 * is NOT valid JSON and must never be JSON.parse()'d - this module is the
 * single source of truth for seed content, reviewed line-by-line against it.
 */

import type { LocalizedText } from "./schema";

export interface SeedSet {
  setNo: number;
  weight: number | null;
  reps: number | null;
  repsTarget: number | null;
  note?: string;
}

export interface SeedExercise {
  name: string;
  muscleGroup: string;
  unit: string;
  feedback?: string;
  nextTarget?: string;
  note?: string;
  sets: SeedSet[];
}

export interface SeedWorkout {
  date: string;
  letter: string;
  week: number;
  status: "planned" | "completed";
  focus: LocalizedText;
  bodyWeightKg: number | null;
  preworkout?: unknown;
  warmup?: unknown;
  nutrition?: unknown;
  activity?: unknown;
  recovery?: unknown;
  summary?: unknown;
  coachNotes?: string[];
  rules?: string[];
  exercises: SeedExercise[];
}

export const seedUserProfile = {
  heightCm: 183,
  goalWeightKg: 86,
};

/** Training A - 2026-06-28 (source has no `status` field; transcribed as completed). */
const workoutA: SeedWorkout = {
  date: "2026-06-28",
  letter: "A",
  week: 1,
  status: "completed",
  focus: {
    ru: "Спина · Ноги · Трицепс",
    en: "Back · Legs · Triceps",
    de: "Rücken · Beine · Trizeps",
  },
  bodyWeightKg: null,
  preworkout: { name: null, doseG: null, taken: false },
  activity: {
    bikeBefore: {
      distanceKm: 3.41,
      time: "00:13:48",
      avgHeartRate: 113,
      calories: 107,
    },
    bikeAfter: {
      distanceKm: 3.39,
      time: "00:17:01",
      avgHeartRate: 121,
      calories: 89,
    },
    bikeTotal: { distanceKm: 6.8, time: "00:30:49", calories: 196 },
  },
  nutrition: {
    calories: null,
    proteinG: null,
    carbsG: null,
    fatG: null,
    waterL: null,
  },
  recovery: { saunaMinutes: 15, coldShower: true },
  summary: { totalExercises: 8, totalWorkingSets: 24 },
  coachNotes: [
    "Back, legs and triceps received the highest volume.",
    "Chest was trained last and was affected by accumulated fatigue.",
    "Focus on slower eccentric phase.",
    "Keep elbows stable during triceps exercises.",
  ],
  exercises: [
    {
      name: "Seated Row",
      muscleGroup: "Back",
      unit: "kg",
      sets: [
        { setNo: 1, weight: 36, reps: 20, repsTarget: null },
        { setNo: 2, weight: 41, reps: 15, repsTarget: null },
        {
          setNo: 3,
          weight: 45,
          reps: 12,
          repsTarget: null,
          note: "+2 forced reps",
        },
      ],
    },
    {
      name: "Leg Extension",
      muscleGroup: "Quadriceps",
      unit: "kg",
      sets: [
        { setNo: 1, weight: 41, reps: 15, repsTarget: null },
        { setNo: 2, weight: 43, reps: 15, repsTarget: null },
        { setNo: 3, weight: 45, reps: 15, repsTarget: null },
      ],
    },
    {
      name: "Triceps Extension Machine",
      muscleGroup: "Triceps",
      unit: "kg",
      sets: [
        { setNo: 1, weight: 18, reps: 30, repsTarget: null },
        { setNo: 2, weight: 27, reps: 15, repsTarget: null },
        { setNo: 3, weight: 32, reps: 15, repsTarget: null },
      ],
    },
    {
      name: "Adductor Machine",
      muscleGroup: "Adductors",
      unit: "kg",
      sets: [
        { setNo: 1, weight: 36, reps: 20, repsTarget: null },
        { setNo: 2, weight: 41, reps: 17, repsTarget: null },
        {
          setNo: 3,
          weight: 45,
          reps: 12,
          repsTarget: null,
          note: "+3 forced reps",
        },
      ],
    },
    {
      name: "Lat Pulldown (Behind Neck)",
      muscleGroup: "Back",
      unit: "kg",
      sets: [
        { setNo: 1, weight: 32, reps: 20, repsTarget: null },
        { setNo: 2, weight: 36, reps: 15, repsTarget: null },
        { setNo: 3, weight: 41, reps: 10, repsTarget: null },
      ],
    },
    {
      name: "Leg Press",
      muscleGroup: "Legs",
      unit: "kg",
      sets: [
        { setNo: 1, weight: 64, reps: 20, repsTarget: null },
        { setNo: 2, weight: 73, reps: 15, repsTarget: null },
        {
          setNo: 3,
          weight: 82,
          reps: 12,
          repsTarget: null,
          note: "+2 forced reps",
        },
      ],
    },
    {
      name: "Triceps Pushdown",
      muscleGroup: "Triceps",
      unit: "kg",
      sets: [
        { setNo: 1, weight: 16, reps: 20, repsTarget: null },
        { setNo: 2, weight: 21, reps: 20, repsTarget: null },
        {
          setNo: 3,
          weight: 27,
          reps: 8,
          repsTarget: null,
          note: "+2 dirty reps",
        },
      ],
    },
    {
      name: "Chest Press",
      muscleGroup: "Chest",
      unit: "kg",
      note: "Performed at the end of the workout with accumulated fatigue.",
      sets: [
        { setNo: 1, weight: 32, reps: 20, repsTarget: null },
        { setNo: 2, weight: 41, reps: 10, repsTarget: null },
        { setNo: 3, weight: 43, reps: 4, repsTarget: null },
      ],
    },
  ],
};

/** Training B - 2026-06-30 (source has no `status` field; transcribed as completed). */
const workoutB: SeedWorkout = {
  date: "2026-06-30",
  letter: "B",
  week: 2,
  status: "completed",
  focus: {
    ru: "Грудь · Плечи · Икры",
    en: "Chest · Shoulders · Calves",
    de: "Brust · Schultern · Waden",
  },
  bodyWeightKg: 92.8,
  preworkout: { name: "Little-L8 M8", doseG: 10, taken: true },
  nutrition: { calories: 2149, proteinG: 135, carbsG: 221, fatG: 85, waterL: 3.0 },
  activity: { steps: 3155, workoutCalories: 414 },
  summary: {
    totalExercises: 4,
    totalWorkingSets: 16,
    strongPoints: ["Chest", "Calves"],
    weakPoints: ["Shoulders"],
  },
  coachNotes: [
    "Chest remains strongest.",
    "Shoulders fatigued significantly after chest work.",
    "Do not increase shoulder press weight yet.",
    "Calves tolerated progressive overload well.",
    "First workout with pre-workout.",
  ],
  exercises: [
    {
      name: "Chest Press",
      muscleGroup: "Chest",
      unit: "kg",
      nextTarget: "Repeat 45 kg until all reps are clean.",
      sets: [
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
      ],
    },
    {
      name: "Incline Chest Press",
      muscleGroup: "Upper Chest",
      unit: "kg_per_side",
      nextTarget: "Reach 12 / 10 reps before increasing weight.",
      sets: [
        { setNo: 1, weight: 10, reps: 20, repsTarget: null },
        { setNo: 2, weight: 15, reps: 15, repsTarget: null },
        { setNo: 3, weight: 17.5, reps: 11, repsTarget: null },
        { setNo: 4, weight: 17.5, reps: 8, repsTarget: null },
      ],
    },
    {
      name: "Shoulder Press",
      muscleGroup: "Shoulders",
      unit: "kg",
      nextTarget: "Improve repetitions before increasing weight.",
      sets: [
        { setNo: 1, weight: 27, reps: 15, repsTarget: null },
        { setNo: 2, weight: 27, reps: 10, repsTarget: null },
        { setNo: 3, weight: 23, reps: 15, repsTarget: null },
        { setNo: 4, weight: 23, reps: 8, repsTarget: null },
      ],
    },
    {
      name: "Seated Calf Raise",
      muscleGroup: "Calves",
      unit: "kg_per_side",
      nextTarget: "Increase weight only if full ROM is maintained.",
      sets: [
        { setNo: 1, weight: 10, reps: 20, repsTarget: null },
        { setNo: 2, weight: 12.5, reps: 15, repsTarget: null },
        { setNo: 3, weight: 25, reps: 15, repsTarget: null },
        { setNo: 4, weight: 27.5, reps: 14, repsTarget: null },
      ],
    },
  ],
};

/** Training C plan - 2026-07-02 (source `status: "planned"`). */
const workoutCPlanned: SeedWorkout = {
  date: "2026-07-02",
  letter: "C",
  week: 2,
  status: "planned",
  focus: {
    ru: "Осанка, задние дельты, кор, поясница, недостающие группы",
    en: "Posture, rear delts, core, lower back, missing muscle groups",
    de: "Haltung, hintere Schultern, Rumpf, unterer Rücken, fehlende Muskelgruppen",
  },
  bodyWeightKg: null,
  preworkout: {
    name: "Little-L8 M8",
    doseG: 5,
    taken: null,
    note: "Use 5g only if energy is low. Not mandatory.",
  },
  summary: {
    totalExercises: 5,
    plannedWorkingSets: 16,
    missingFromPreviousTrainings: [
      "Abs",
      "Core",
      "Rear delts",
      "Lower back",
      "Direct biceps work",
    ],
  },
  rules: [
    "First set is diagnostic.",
    "Do not increase weight if technique breaks.",
    "Target muscle feeling should be at least 6/10.",
    "No forced reps on this workout.",
    "Main goal is control and posture, not maximum weight.",
  ],
  coachNotes: [
    "This workout fixes the gaps from Training A and B.",
    "Training A had too much volume.",
    "Training B was too front-side dominant: chest, upper chest, shoulders.",
    "Training C should balance the program with rear delts, core and lower back.",
  ],
  exercises: [
    {
      name: "Reverse Pec Deck",
      muscleGroup: "Rear Delts / Upper Back",
      unit: "kg",
      note: "Do not chase weight. Feel rear delts and shoulder blades.",
      sets: [
        { setNo: 1, weight: null, reps: null, repsTarget: 20 },
        { setNo: 2, weight: null, reps: null, repsTarget: 15 },
        { setNo: 3, weight: null, reps: null, repsTarget: 12 },
        { setNo: 4, weight: null, reps: null, repsTarget: 12 },
      ],
    },
    {
      name: "Face Pull",
      muscleGroup: "Rear Delts / Rotator Cuff / Traps",
      unit: "kg",
      note: "Pull to face level, elbows high, slow eccentric.",
      sets: [
        { setNo: 1, weight: null, reps: null, repsTarget: 20 },
        { setNo: 2, weight: null, reps: null, repsTarget: 15 },
        { setNo: 3, weight: null, reps: null, repsTarget: 15 },
      ],
    },
    {
      name: "Hyperextension",
      muscleGroup: "Lower Back / Glutes / Hamstrings",
      unit: "bodyweight",
      note: "No overextension at the top. Controlled movement.",
      sets: [
        { setNo: 1, weight: 0, reps: null, repsTarget: 15 },
        { setNo: 2, weight: 0, reps: null, repsTarget: 15 },
        { setNo: 3, weight: 0, reps: null, repsTarget: 12 },
      ],
    },
    {
      name: "Ab Crunch Machine",
      muscleGroup: "Abs",
      unit: "kg",
      note: "Round the upper back slightly, do not pull with arms.",
      sets: [
        { setNo: 1, weight: null, reps: null, repsTarget: 20 },
        { setNo: 2, weight: null, reps: null, repsTarget: 15 },
        { setNo: 3, weight: null, reps: null, repsTarget: 15 },
      ],
    },
    {
      name: "Biceps Curl Machine",
      muscleGroup: "Biceps",
      unit: "kg",
      note: "Biceps has not been trained directly yet.",
      sets: [
        { setNo: 1, weight: null, reps: null, repsTarget: 20 },
        { setNo: 2, weight: null, reps: null, repsTarget: 15 },
        { setNo: 3, weight: null, reps: null, repsTarget: 12 },
      ],
    },
  ],
};

/** Training C completed - 2026-07-03 (source `status: "completed"`). */
const workoutCCompleted: SeedWorkout = {
  date: "2026-07-03",
  letter: "C",
  week: 2,
  status: "completed",
  focus: workoutCPlanned.focus,
  bodyWeightKg: 92.0,
  preworkout: {
    name: "Little-L8 M8",
    doseG: 5,
    taken: false,
    note: "Not used. Energy level was sufficient.",
  },
  warmup: { fastWalk: { durationMin: 8, distanceM: 600 } },
  activity: { fastWalkBefore: { durationMin: 8, distanceM: 600 } },
  nutrition: {
    calories: null,
    proteinG: null,
    carbsG: null,
    fatG: null,
    waterL: null,
  },
  recovery: { saunaMinutes: null, coldShower: null },
  summary: {
    totalExercises: 6,
    totalWorkingSets: 16,
    additionalCoreWork: true,
    strongPoints: ["Rear delts", "Upper back", "Core", "Technique quality"],
    weakPoints: ["Biceps strength", "Shoulder stabilizers"],
  },
  coachNotes: [
    "First balanced posture-focused workout completed successfully.",
    "Technique quality was significantly better than previous sessions.",
    "No excessive ego lifting was observed.",
    "Rear delts responded well but arm flexors became involved near failure on Reverse Pec Deck.",
    "Face Pull execution exceeded the planned repetitions.",
    "Back extension was completed with full control.",
    "Abdominal strength was higher than expected; progressed to 45 kg.",
    "Biceps reached technical failure at 27 kg; repeat until all repetitions are completed unassisted.",
    "Dead Bug is recommended after every workout to improve deep core stability.",
    "Program A/B/C is now balanced and should remain unchanged for at least 3-4 weeks while focusing on progressive overload and technique.",
  ],
  exercises: [
    {
      name: "Reverse Pec Deck",
      muscleGroup: "Rear Delts / Upper Back",
      unit: "kg",
      feedback:
        "Load was appropriate. During the last repetitions, tension shifted partially toward the area near the biceps.",
      nextTarget: "20x20 -> 27x20 -> 32x15 -> 34-36x10-12 with perfect technique.",
      sets: [
        { setNo: 1, weight: 20, reps: 20, repsTarget: null },
        { setNo: 2, weight: 25, reps: 20, repsTarget: null },
        { setNo: 3, weight: 31, reps: 15, repsTarget: null },
        { setNo: 4, weight: 33, reps: 12, repsTarget: null },
      ],
    },
    {
      name: "Face Pull",
      muscleGroup: "Rear Delts / Rotator Cuff / Traps",
      unit: "kg",
      nextTarget: "14x20 -> 18x20 -> 25x15.",
      sets: [
        { setNo: 1, weight: 14, reps: 20, repsTarget: null },
        { setNo: 2, weight: 18, reps: 20, repsTarget: null },
        { setNo: 3, weight: 23, reps: 16, repsTarget: null },
      ],
    },
    {
      name: "Back Extension Machine",
      muscleGroup: "Lower Back / Glutes / Hamstrings",
      unit: "bodyweight",
      note: "Performed on Back Extension machine instead of classic hyperextension bench.",
      nextTarget:
        "20 kg x15 -> 25 kg x15 -> 30 kg x12-15 if technique remains perfect.",
      sets: [
        { setNo: 1, weight: 0, reps: 15, repsTarget: null },
        { setNo: 2, weight: 0, reps: 15, repsTarget: null },
        { setNo: 3, weight: 0, reps: 15, repsTarget: null },
      ],
    },
    {
      name: "Abdominal Machine",
      muscleGroup: "Abs",
      unit: "kg",
      nextTarget: "32x20 -> 41x15 -> 45x15 before increasing weight.",
      sets: [
        { setNo: 1, weight: 27, reps: 20, repsTarget: null },
        { setNo: 2, weight: 36, reps: 15, repsTarget: null },
        { setNo: 3, weight: 45, reps: 12, repsTarget: null },
      ],
    },
    {
      name: "Biceps Curl Machine",
      muscleGroup: "Biceps",
      unit: "kg",
      nextTarget: "Repeat current weights until 27x12 is completed without assistance.",
      sets: [
        { setNo: 1, weight: 18, reps: 20, repsTarget: null },
        { setNo: 2, weight: 23, reps: 15, repsTarget: null },
        {
          setNo: 3,
          weight: 27,
          reps: 12,
          repsTarget: null,
          note: "Last 2 reps assisted.",
        },
      ],
    },
    {
      name: "Dead Bug",
      muscleGroup: "Core",
      unit: "bodyweight",
      note: "Performed after the workout as additional core stabilization work.",
      sets: [],
    },
  ],
};

/** Training A (week 2) - 2026-07-05 (source `status: "completed_partial"` -
 * our schema only distinguishes planned/completed, so this is transcribed as
 * completed; the shortened-session context is preserved verbatim in
 * `summary.status` and the coach notes below). */
const workoutA2: SeedWorkout = {
  date: "2026-07-05",
  letter: "A",
  week: 2,
  status: "completed",
  focus: {
    ru: "Спина · Трицепс · Бёдра",
    en: "Back · Triceps · Hips",
    de: "Rücken · Trizeps · Hüfte",
  },
  bodyWeightKg: null,
  warmup: { fastWalk: { durationMin: 5, distanceM: 500 } },
  activity: { fastWalkBefore: { durationMin: 5, distanceM: 500 } },
  summary: {
    totalExercises: 6,
    totalWorkingSets: 18,
    status: "Workout shortened due to time limitations.",
  },
  coachNotes: [
    "Good session despite limited time.",
    "No unnecessary volume was added.",
    "Triceps reached technical limit at 36 kg.",
    "Back strength remains one of the strongest points.",
    "Quadriceps can progress next workout.",
    "Hip adductors and abductors handled 50 kg well.",
    "Skipped Leg Press, Triceps Pushdown and Chest Press because of time constraints.",
  ],
  exercises: [
    {
      name: "Triceps Extension Machine",
      muscleGroup: "Triceps",
      unit: "kg",
      nextTarget: "Repeat 36 kg until all 12 reps are clean.",
      sets: [
        { setNo: 1, weight: 23, reps: 20, repsTarget: null },
        { setNo: 2, weight: 27, reps: 15, repsTarget: null },
        {
          setNo: 3,
          weight: 36,
          reps: 12,
          repsTarget: null,
          note: "11th rep extremely difficult, 12th rep slightly dirty",
        },
      ],
    },
    {
      name: "Seated Row",
      muscleGroup: "Back",
      unit: "kg",
      nextTarget: "Repeat 45 kg until 14 clean reps before increasing weight.",
      sets: [
        { setNo: 1, weight: 36, reps: 20, repsTarget: null },
        { setNo: 2, weight: 41, reps: 15, repsTarget: null },
        {
          setNo: 3,
          weight: 45,
          reps: 12,
          repsTarget: null,
          note: "11th rep extremely difficult, 12th rep completed with maximum effort",
        },
      ],
    },
    {
      name: "Leg Extension",
      muscleGroup: "Quadriceps",
      unit: "kg",
      nextTarget: "Increase final set to 50 kg.",
      sets: [
        { setNo: 1, weight: 41, reps: 15, repsTarget: null },
        { setNo: 2, weight: 43, reps: 15, repsTarget: null },
        { setNo: 3, weight: 45, reps: 15, repsTarget: null },
      ],
    },
    {
      name: "Lat Pulldown",
      muscleGroup: "Back",
      unit: "kg",
      nextTarget: "Repeat same weights with cleaner execution before progressing.",
      sets: [
        { setNo: 1, weight: 32, reps: 20, repsTarget: null },
        { setNo: 2, weight: 36, reps: 15, repsTarget: null },
        { setNo: 3, weight: 41, reps: 12, repsTarget: null },
      ],
    },
    {
      name: "Adductor Machine",
      muscleGroup: "Adductors",
      unit: "kg",
      note: "Hip adduction.",
      sets: [
        { setNo: 1, weight: 27, reps: 20, repsTarget: null },
        { setNo: 2, weight: 36, reps: 20, repsTarget: null },
        { setNo: 3, weight: 50, reps: 15, repsTarget: null },
      ],
    },
    {
      name: "Abductor Machine",
      muscleGroup: "Hip Abductors",
      unit: "kg",
      note: "Hip abduction.",
      sets: [
        { setNo: 1, weight: 36, reps: 20, repsTarget: null },
        { setNo: 2, weight: 45, reps: 20, repsTarget: null },
        { setNo: 3, weight: 50, reps: 20, repsTarget: null },
      ],
    },
  ],
};

export const seedWorkouts: SeedWorkout[] = [
  workoutA,
  workoutB,
  workoutCPlanned,
  workoutCCompleted,
  workoutA2,
];
