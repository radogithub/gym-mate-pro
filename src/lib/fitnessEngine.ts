import { EXERCISES } from "@/data/exercises";
import { Exercise, FitnessGoal, UserProfile, WorkoutExerciseItem, WorkoutSession } from "@/types";

/* ------------------------------------------------------------------ */
/* Nutrition                                                           */
/* ------------------------------------------------------------------ */

export interface NutritionTargets {
  bmr: number;
  tdee: number;
  targetCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterLiters: number;
  note: string;
  /** Additive fields (Phase 2) — safe for existing consumers to ignore. */
  proteinPerKg: number;
  /** Signed kcal adjustment vs TDEE actually applied (after caps/floors). */
  calorieAdjustment: number;
  /** True when a safety floor/cap changed the naive goal adjustment. */
  guardrailApplied: boolean;
}

const ACTIVITY_MULTIPLIERS: Record<UserProfile["activityLevel"], number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/**
 * Weight used for protein / fat-minimum targets. At BMI > 30, protein on
 * total bodyweight becomes unrealistic (and unaffordable to eat), so use an
 * adjusted bodyweight: reference weight at BMI 25 plus 40% of the excess.
 */
export function proteinReferenceWeightKg(profile: UserProfile): number {
  const heightM = profile.heightCm / 100;
  if (!heightM || heightM <= 0) return profile.weightKg;
  const bmi = profile.weightKg / (heightM * heightM);
  if (bmi <= 30) return profile.weightKg;
  const reference = 25 * heightM * heightM;
  return reference + 0.4 * (profile.weightKg - reference);
}

/**
 * Protein g/kg (of reference weight) by goal and diet.
 * Fat loss in a deficit needs the top of the range to protect lean mass;
 * vegetarian/vegan get ~+0.1-0.2 g/kg for lower digestibility/leucine,
 * kept realistic for Indian vegetarian eating. Landing within ~10 g of
 * the target is fine — it is a range, not a pass/fail line.
 */
function proteinPerKgFor(profile: UserProfile): number {
  const plantBased = profile.dietType === "vegetarian" || profile.dietType === "vegan";
  switch (profile.primaryGoal) {
    case "fat_loss":
      return profile.dietType === "vegan" ? 2.0 : plantBased ? 1.9 : 1.8;
    case "muscle_gain":
      return plantBased ? 1.8 : 1.7;
    case "strength":
      return plantBased ? 1.8 : 1.7;
    case "endurance":
      return plantBased ? 1.6 : 1.5;
    default: // mobility / general_health, still training
      return plantBased ? 1.4 : 1.3;
  }
}

/**
 * BMR (Mifflin-St Jeor), TDEE, and macro targets with safety guardrails:
 * - Deficit is 15% of TDEE, capped at 500 kcal and floored at 250 kcal,
 *   then held above an absolute floor (1500 kcal men / 1250 kcal women)
 *   and never above TDEE itself (a floor must not create a surplus).
 * - Surplus is 10% of TDEE, capped at 300 kcal (lean gain, not a bulk).
 * - Fat is ~25% of calories but never below 0.6 g/kg reference weight.
 * - Water is 35 ml/kg, clamped to 1.8-4.0 L/day of total fluids.
 * These are estimates for healthy adults, not medical advice.
 */
export function calculateNutritionTargets(profile: UserProfile): NutritionTargets {
  // Mifflin-St Jeor: men +5, women -161. For other / prefer-not-to-say /
  // unset, use the midpoint (-78) instead of silently assuming male.
  const genderOffset =
    profile.gender === "female" ? -161 : profile.gender === "male" ? 5 : -78;
  const bmr = Math.round(10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age + genderOffset);
  const tdee = Math.round(bmr * (ACTIVITY_MULTIPLIERS[profile.activityLevel] ?? 1.55));

  let targetCalories = tdee;
  let guardrailApplied = false;
  let note = "Maintenance calories to support steady energy and recovery.";

  if (profile.primaryGoal === "fat_loss") {
    const deficit = Math.min(500, Math.max(250, Math.round(tdee * 0.15)));
    const floor = profile.gender === "female" ? 1250 : 1500;
    const naive = tdee - deficit;
    // Floor protects against crash diets, but if TDEE is already below the
    // floor, eating at the floor would be a surplus — cap at TDEE instead.
    targetCalories = Math.min(tdee, Math.max(floor, naive));
    guardrailApplied = targetCalories !== naive;
    note = guardrailApplied
      ? `A gentle deficit of ${tdee - targetCalories} kcal/day. We won't take you below ${floor} kcal/day — faster loss than this costs muscle and energy. If weight isn't moving after 3 weeks, add daily steps before cutting food further.`
      : `Moderate ${deficit} kcal deficit (15% of maintenance) for sustainable fat loss while preserving lean muscle. Expect roughly 0.25-0.5 kg/week.`;
  } else if (profile.primaryGoal === "muscle_gain" || profile.primaryGoal === "strength") {
    const surplus = Math.min(300, Math.max(150, Math.round(tdee * 0.1)));
    targetCalories = tdee + surplus;
    note = `Lean ${surplus} kcal surplus (10% of maintenance) to support muscle growth with minimal fat gain. Beginners gain well on a small surplus — more food mostly adds fat.`;
  } else if (profile.primaryGoal === "endurance") {
    note = "Maintenance calories with enough carbs to fuel training. Add ~200-300 kcal on long-session days if your weight is dropping unintentionally.";
  }

  const refWeight = proteinReferenceWeightKg(profile);
  const proteinPerKg = proteinPerKgFor(profile);
  const proteinG = Math.round(refWeight * proteinPerKg);
  const fatG = Math.round(
    Math.min(
      (targetCalories * 0.35) / 9,
      Math.max((targetCalories * 0.25) / 9, refWeight * 0.6)
    )
  );
  const carbsG = Math.max(0, Math.round((targetCalories - proteinG * 4 - fatG * 9) / 4));
  const waterLiters = Number(Math.min(4.0, Math.max(1.8, profile.weightKg * 0.035)).toFixed(1));

  return {
    bmr,
    tdee,
    targetCalories,
    proteinG,
    carbsG,
    fatG,
    waterLiters,
    note,
    proteinPerKg,
    calorieAdjustment: targetCalories - tdee,
    guardrailApplied,
  };
}

/* ------------------------------------------------------------------ */
/* Exercise prescription (differentiated by exercise type)             */
/* ------------------------------------------------------------------ */

export type ExerciseKind =
  | "compound"
  | "isolation"
  | "core_timed"
  | "core_reps"
  | "cardio"
  | "mobility";

export interface ExercisePrescription {
  kind: ExerciseKind;
  sets: number;
  repMin: number;
  repMax: number;
  unit: "reps" | "sec";
  /** Display string stored in WorkoutExerciseItem.targetReps. */
  targetReps: string;
  restSeconds: number;
  tempo: string;
  /** Effort cue, e.g. "Stop each set with 2-3 good reps left (RPE 7-8)". */
  effortNote: string;
  /** Smallest sensible load jump when progression says add weight. */
  loadIncrementKg: number;
  /** True when no external load is expected (progression = reps/variation). */
  bodyweight: boolean;
}

/**
 * Classification of every library exercise. Keep in sync with the
 * setsRepsGuidance strings in src/data/exercises.ts (library-facing copy
 * of the same prescription).
 */
const KIND_BY_ID: Record<string, ExerciseKind> = {
  "push-up": "compound",
  "dumbbell-bench-press": "compound",
  "incline-dumbbell-press": "compound",
  "cable-chest-fly": "isolation",
  "pull-up": "compound",
  "lat-pulldown": "compound",
  "dumbbell-row": "compound",
  "barbell-row": "compound",
  "overhead-press": "compound",
  "lateral-raise": "isolation",
  "face-pull": "isolation",
  "bicep-curl": "isolation",
  "tricep-pushdown": "isolation",
  "bodyweight-squat": "compound",
  "goblet-squat": "compound",
  "barbell-squat": "compound",
  "romanian-deadlift": "compound",
  lunges: "compound",
  "glute-bridge": "isolation",
  "calf-raise": "isolation",
  plank: "core_timed",
  "russian-twist": "core_reps",
  "jumping-jacks": "cardio",
  "worlds-greatest-stretch": "mobility",
  "barbell-bench-press": "compound",
  "seated-cable-row": "compound",
};

/** Per-exercise rep-range overrides (bodyweight / high-rep movements). */
const REP_RANGE_BY_ID: Record<string, [number, number]> = {
  "push-up": [8, 15],
  "pull-up": [5, 10],
  "bodyweight-squat": [12, 20],
  lunges: [8, 12], // per leg
  "glute-bridge": [15, 20],
  "calf-raise": [15, 20],
  "face-pull": [15, 20],
  "russian-twist": [16, 20], // total twists
  plank: [30, 60], // seconds
  "jumping-jacks": [30, 45], // seconds
  "worlds-greatest-stretch": [5, 5], // per side
};

/** Heavy barbell compounds get the longest rests. */
const HEAVY_COMPOUND_IDS = new Set(["barbell-squat", "barbell-bench-press", "barbell-row"]);

/**
 * Conservative first-session starting loads (kg; per dumbbell where
 * applicable). A starting point to adjust by feel, never a test: the right
 * weight leaves 2-3 good reps in reserve on the last set.
 */
const STARTING_LOAD_KG: Record<string, number> = {
  "dumbbell-bench-press": 7.5,
  "incline-dumbbell-press": 5,
  "cable-chest-fly": 7.5,
  "lat-pulldown": 25,
  "dumbbell-row": 10,
  "barbell-row": 20,
  "overhead-press": 5,
  "lateral-raise": 2.5,
  "face-pull": 10,
  "bicep-curl": 5,
  "tricep-pushdown": 15,
  "goblet-squat": 8,
  "barbell-squat": 20,
  "romanian-deadlift": 10,
  "barbell-bench-press": 20,
  "seated-cable-row": 25,
};

export function getExerciseKind(exercise: Exercise): ExerciseKind {
  if (KIND_BY_ID[exercise.id]) return KIND_BY_ID[exercise.id];
  if (exercise.category === "cardio") return "cardio";
  if (exercise.category === "mobility") return "mobility";
  if (exercise.category === "core") return "core_reps";
  return exercise.primaryMuscles.length > 1 ? "compound" : "isolation";
}

/** Moves done with no external load by default (added weight optional). */
const BODYWEIGHT_IDS = new Set([
  "push-up", "pull-up", "bodyweight-squat", "lunges", "glute-bridge",
  "calf-raise", "plank", "russian-twist", "jumping-jacks",
  "worlds-greatest-stretch",
]);

export function isBodyweightExercise(exercise: Exercise): boolean {
  return BODYWEIGHT_IDS.has(exercise.id);
}

/**
 * Differentiated prescription:
 * - Compound: 3-4 sets, 5-8 (strength) / 8-12 (muscle, general) /
 *   12-15 (endurance), rest 120-180 s, controlled tempo, RPE 7-8.
 * - Isolation: 2-3 sets of 12-15 (15-20 for face pull / calves / glute
 *   bridge), rest 60-90 s, slow lowering, last set RPE 8-9.
 * - Core timed: 3 x 30-60 s, rest 60 s. Core reps: 3 x 16-20, rest 60 s.
 * - Cardio: 3 x 30-45 s intervals, rest 45-60 s.
 * - Mobility: 2 x 5/side, rest 30 s, slow breathing.
 */
export function getPrescription(
  exercise: Exercise,
  profile: Pick<UserProfile, "fitnessLevel" | "primaryGoal">
): ExercisePrescription {
  const kind = getExerciseKind(exercise);
  const experienced = profile.fitnessLevel !== "beginner";
  const override = REP_RANGE_BY_ID[exercise.id];

  let sets: number;
  let repMin: number;
  let repMax: number;
  let unit: "reps" | "sec" = "reps";
  let restSeconds: number;
  let tempo: string;
  let effortNote: string;

  switch (kind) {
    case "compound": {
      sets = experienced ? 4 : 3;
      [repMin, repMax] =
        override ??
        (profile.primaryGoal === "strength"
          ? [5, 8]
          : profile.primaryGoal === "endurance"
            ? [12, 15]
            : [8, 12]);
      restSeconds = HEAVY_COMPOUND_IDS.has(exercise.id)
        ? profile.primaryGoal === "strength"
          ? 180
          : 150
        : 120;
      tempo = "2 sec lowering, drive up with control";
      effortNote = "Stop each set with 2-3 good reps left in the tank (RPE 7-8). Form first, load second.";
      break;
    }
    case "isolation": {
      sets = experienced ? 3 : 2;
      [repMin, repMax] = override ?? [12, 15];
      restSeconds = exercise.id === "lateral-raise" || exercise.id === "bicep-curl" || exercise.id === "face-pull" ? 60 : 75;
      tempo = "2-3 sec lowering, 1 sec squeeze at the top";
      effortNote = "Last set can push to 1-2 reps from failure (RPE 8-9) if form stays strict.";
      break;
    }
    case "core_timed": {
      sets = 3;
      [repMin, repMax] = override ?? [30, 60];
      unit = "sec";
      restSeconds = 60;
      tempo = "Steady breathing, ribs down, glutes squeezed";
      effortNote = "End the set the moment your lower back starts to sag — quality seconds only.";
      break;
    }
    case "core_reps": {
      sets = 3;
      [repMin, repMax] = override ?? [12, 16];
      restSeconds = 60;
      tempo = "Slow rotation, exhale on each rep";
      effortNote = "Move from the ribs, not just the arms. Stop if your lower back rounds.";
      break;
    }
    case "cardio": {
      sets = 3;
      [repMin, repMax] = override ?? [30, 45];
      unit = "sec";
      restSeconds = 60;
      tempo = "Steady rhythm you can breathe through";
      effortNote = "You should be able to speak a short sentence. Use the low-impact version if joints complain.";
      break;
    }
    case "mobility": {
      sets = 2;
      [repMin, repMax] = override ?? [5, 5];
      restSeconds = 30;
      tempo = "Slow — breathe out as you move into each position";
      effortNote = "Pain-free range only. This is preparation, not a workout.";
      break;
    }
  }

  const suffix =
    exercise.id === "lunges" || exercise.id === "worlds-greatest-stretch"
      ? " / side"
      : exercise.id === "russian-twist"
        ? " total"
        : "";
  const targetReps =
    unit === "sec"
      ? `${repMin}-${repMax} sec`
      : repMin === repMax
        ? `${repMin}${suffix}`
        : `${repMin}-${repMax}${suffix}`;

  return {
    kind,
    sets,
    repMin,
    repMax,
    unit,
    targetReps,
    restSeconds,
    tempo,
    effortNote,
    loadIncrementKg: kind === "compound" ? 2.5 : 1,
    bodyweight: isBodyweightExercise(exercise),
  };
}

/* ------------------------------------------------------------------ */
/* Warm-up                                                             */
/* ------------------------------------------------------------------ */

export const WARM_UP_GUIDANCE = {
  title: "Warm up first (3-5 min)",
  general:
    "3-5 minutes of brisk walking, cycling, step-jacks or marching on the spot — just enough to feel warm and slightly breathless. Then 5-10 easy reps each of arm circles, bodyweight squats, hip hinges and (before upper-body days) wall push-ups.",
  rampNote:
    "Before your first heavy compound lift, do 2-3 ramp-up sets with lighter weight. They don't count as working sets — they groove the movement and wake up the muscles.",
};

/** Ramp-up sets for a given working weight (empty for bodyweight/light work). */
export function rampUpSets(workingWeightKg: number): { weightKg: number; reps: number }[] {
  if (!workingWeightKg || workingWeightKg < 10) return [];
  const round25 = (kg: number) => Math.max(2.5, Math.round(kg / 2.5) * 2.5);
  if (workingWeightKg < 25) {
    return [
      { weightKg: round25(workingWeightKg * 0.5), reps: 8 },
      { weightKg: round25(workingWeightKg * 0.75), reps: 4 },
    ];
  }
  return [
    { weightKg: round25(workingWeightKg * 0.4), reps: 8 },
    { weightKg: round25(workingWeightKg * 0.6), reps: 5 },
    { weightKg: round25(workingWeightKg * 0.8), reps: 3 },
  ];
}

/* ------------------------------------------------------------------ */
/* Progressive overload                                                */
/* ------------------------------------------------------------------ */

export interface ProgressionSuggestion {
  /** Weight to pre-fill for today's sets (0 = bodyweight). */
  suggestedWeightKg: number;
  /** Reps (or seconds when unit is sec) to pre-fill for every set. */
  suggestedReps: number;
  headline: string;
  detail: string;
  /** True when based on a previous logged session. */
  fromHistory: boolean;
}

/**
 * Double progression from the most recent logged session for this exercise:
 * - Top of the rep range on every set  -> add load (+2.5 kg compound,
 *   +1 kg isolation, or the smallest jump available), back to repMin.
 * - Inside the range but not at the top -> same weight, +1 rep.
 * - Below the range                     -> repeat the weight and build up;
 *   if far below, suggest dropping ~10% to own the form.
 * - Bodyweight                          -> +reps, then a harder variation.
 * - Timed                               -> +5-10 sec, then a harder variation.
 * - If the last session was RPE 9.5-10, hold the weight even at the top
 *   of the range — own it first.
 */
export function getProgressionSuggestion(
  exercise: Exercise,
  prescription: ExercisePrescription,
  history: WorkoutSession[]
): ProgressionSuggestion {
  const { repMin, repMax, unit } = prescription;

  // Most recent session (by date) with completed sets for this exercise.
  const sorted = [...history].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  let prevLogs: { weightKg: number; repsCompleted: number; rpe?: number }[] = [];
  for (const session of sorted) {
    const item = session.exercises.find((e) => e.exerciseId === exercise.id && !e.skipped);
    const done = item?.logs.filter((l) => l.completed && l.repsCompleted > 0) ?? [];
    if (done.length > 0) {
      prevLogs = done;
      break;
    }
  }

  if (prevLogs.length === 0) {
    const start = prescription.bodyweight ? 0 : (STARTING_LOAD_KG[exercise.id] ?? 10);
    return {
      suggestedWeightKg: start,
      suggestedReps: repMin,
      headline: prescription.bodyweight
        ? `First time: aim for ${prescription.targetReps} with clean form`
        : `First time: start around ${start} kg and adjust by feel`,
      detail: prescription.bodyweight
        ? `Use the easier variation (${exercise.regression}) if you can't reach ${repMin} ${unit === "sec" ? "seconds" : "reps"} with good form.`
        : "Pick a weight where the last set leaves 2-3 good reps in reserve (RPE 7-8). Too easy or too hard? Change it — the starting number is just a guess.",
      fromHistory: false,
    };
  }

  const topWeight = Math.max(...prevLogs.map((l) => l.weightKg));
  const minReps = Math.min(...prevLogs.map((l) => l.repsCompleted));
  const rpes = prevLogs.map((l) => l.rpe).filter((r): r is number => typeof r === "number");
  const maxRpe = rpes.length ? Math.max(...rpes) : undefined;
  const lastSummary = prevLogs
    .map((l) => (l.weightKg > 0 ? `${l.weightKg}kg×${l.repsCompleted}` : `${l.repsCompleted}`))
    .join(", ");

  // Bodyweight / timed progression
  if (topWeight === 0) {
    if (minReps >= repMax) {
      return {
        suggestedWeightKg: 0,
        suggestedReps: unit === "sec" ? repMax + 10 : repMax,
        headline: `You topped out last time (${lastSummary}) — level up`,
        detail:
          unit === "sec"
            ? `Add 10 seconds, or move to the harder variation: ${exercise.progression}.`
            : `Try the harder variation: ${exercise.progression}. Or keep this move and add a backpack / hold a dumbbell.`,
        fromHistory: true,
      };
    }
    if (minReps >= repMin) {
      return {
        suggestedWeightKg: 0,
        suggestedReps: Math.min(repMax, minReps + (unit === "sec" ? 5 : 1)),
        headline: `Last time: ${lastSummary}. Today: +${unit === "sec" ? "5 sec" : "1 rep"} per set`,
        detail: `Build toward ${repMax} ${unit === "sec" ? "seconds" : "reps"} on every set before making the exercise harder.`,
        fromHistory: true,
      };
    }
    return {
      suggestedWeightKg: 0,
      suggestedReps: Math.max(minReps, 1),
      headline: `Last time: ${lastSummary}. Today: match it with cleaner form`,
      detail: `Aim for at least ${repMin} ${unit === "sec" ? "seconds" : "reps"} per set. Use the easier variation (${exercise.regression}) if form breaks.`,
      fromHistory: true,
    };
  }

  // Loaded progression
  if (minReps >= repMax) {
    if (maxRpe !== undefined && maxRpe >= 9.5) {
      return {
        suggestedWeightKg: topWeight,
        suggestedReps: repMax,
        headline: `Last time: ${lastSummary} at RPE ${maxRpe}. Repeat ${topWeight} kg and own it`,
        detail: "You hit the top of the range but it was near-maximal. One more session at this weight, then add load.",
        fromHistory: true,
      };
    }
    const next = topWeight + prescription.loadIncrementKg;
    return {
      suggestedWeightKg: next,
      suggestedReps: repMin,
      headline: `Last time: ${lastSummary}. Today: ${next} kg (+${prescription.loadIncrementKg} kg)`,
      detail: `You hit ${repMax} reps on every set, so add the smallest jump available and build back up from ${repMin} reps.`,
      fromHistory: true,
    };
  }
  if (minReps >= repMin) {
    return {
      suggestedWeightKg: topWeight,
      suggestedReps: Math.min(repMax, minReps + 1),
      headline: `Last time: ${lastSummary}. Today: same ${topWeight} kg, +1 rep`,
      detail: `Add one rep to your weakest set. When every set reaches ${repMax}, the weight goes up.`,
      fromHistory: true,
    };
  }
  if (minReps < repMin - 2) {
    const reduced = Math.max(2.5, Math.round((topWeight * 0.9) / 2.5) * 2.5);
    return {
      suggestedWeightKg: reduced,
      suggestedReps: repMin,
      headline: `Last time: ${lastSummary}. Today: drop to ${reduced} kg and rebuild`,
      detail: `That weight was below the ${repMin}-${repMax} rep range. A ~10% drop lets you own the form and progress faster. No ego — this is how it works.`,
      fromHistory: true,
    };
  }
  return {
    suggestedWeightKg: topWeight,
    suggestedReps: Math.max(minReps, 1),
    headline: `Last time: ${lastSummary}. Today: repeat ${topWeight} kg`,
    detail: `Build every set up to at least ${repMin} reps before adding weight.`,
    fromHistory: true,
  };
}

/* ------------------------------------------------------------------ */
/* Workout generation                                                  */
/* ------------------------------------------------------------------ */

const KIND_ORDER: Record<ExerciseKind, number> = {
  mobility: 0, // doubles as warm-up when selected
  compound: 1,
  isolation: 2,
  core_reps: 3,
  core_timed: 3,
  cardio: 4, // finisher
};

export function generateRecommendedWorkout(
  profile: UserProfile,
  splitOverride?: string,
  history: WorkoutSession[] = []
): WorkoutSession {
  const split =
    splitOverride ||
    (profile.trainingDaysPerWeek <= 3
      ? "Full Body"
      : profile.trainingDaysPerWeek === 4
      ? "Upper / Lower"
      : "Push / Pull / Legs");

  // Filter exercises by available equipment (always allow bodyweight)
  const available = new Set([...profile.availableEquipment, "bodyweight"]);
  let pool = EXERCISES.filter((ex) => ex.equipment.some((eq) => available.has(eq)));
  if (pool.length < 4) pool = EXERCISES;

  // Filter by level for beginners (avoid supervision-required barbell lifts unless intermediate/advanced)
  if (profile.fitnessLevel === "beginner") {
    const beginnerSafe = pool.filter((ex) => !ex.requiresSupervision);
    if (beginnerSafe.length >= 4) pool = beginnerSafe;
  }

  // Pick exercises balanced by motionType
  const targetCount = profile.workoutDurationMin <= 30 ? 4 : profile.workoutDurationMin >= 60 ? 6 : 5;
  const selected: Exercise[] = [];
  const motionOrder: Exercise["motionType"][] =
    split === "Push"
      ? ["push", "push", "push", "core"]
      : split === "Pull"
      ? ["pull", "pull", "pull", "core"]
      : split === "Legs"
      ? ["squat", "hinge", "squat", "core"]
      : ["push", "pull", "squat", "hinge", "core", "mobility"];

  for (const motion of motionOrder) {
    if (selected.length >= targetCount) break;
    const candidate = pool.find((ex) => ex.motionType === motion && !selected.some((s) => s.id === ex.id));
    if (candidate) selected.push(candidate);
  }

  // Fill remaining slots if needed
  for (const ex of pool) {
    if (selected.length >= targetCount) break;
    if (!selected.some((s) => s.id === ex.id)) selected.push(ex);
  }

  // Order: mobility (warm-up) -> compounds -> isolation -> core -> cardio.
  selected.sort((a, b) => KIND_ORDER[getExerciseKind(a)] - KIND_ORDER[getExerciseKind(b)]);

  const workoutExercises: WorkoutExerciseItem[] = selected.map((ex) => {
    const prescription = getPrescription(ex, profile);
    const progression = getProgressionSuggestion(ex, prescription, history);
    return {
      exerciseId: ex.id,
      sets: prescription.sets,
      targetReps: prescription.targetReps,
      suggestedWeightKg: progression.suggestedWeightKg,
      restSeconds: prescription.restSeconds,
      logs: Array.from({ length: prescription.sets }, (_, idx) => ({
        setNumber: idx + 1,
        targetReps: prescription.targetReps,
        weightKg: progression.suggestedWeightKg,
        repsCompleted: progression.suggestedReps,
        completed: false,
      })),
    };
  });

  const musclesTrained = Array.from(new Set(selected.flatMap((ex) => ex.primaryMuscles)));

  return {
    id: `wo-${Date.now()}`,
    name: `${split} — ${goalLabel(profile.primaryGoal)}`,
    splitType: split,
    date: new Date().toISOString().split("T")[0],
    durationSeconds: 0,
    exercises: workoutExercises,
    totalSets: 0,
    totalVolumeKg: 0,
    prsAchieved: [],
    musclesTrained,
    completed: false,
  };
}

export function goalLabel(goal: FitnessGoal): string {
  const map: Record<FitnessGoal, string> = {
    fat_loss: "Fat Loss & Conditioning",
    muscle_gain: "Hypertrophy & Muscle",
    strength: "Strength & Power",
    endurance: "Endurance & Stamina",
    mobility: "Mobility & Recovery",
    general_health: "General Fitness",
  };
  return map[goal] ?? "Fitness";
}

/**
 * Profile-aware Gym Buddy coach tips. Runs fully on-device and always
 * respects the user's diet type, goal and equipment.
 */
function proteinFoodsFor(profile: UserProfile): string {
  switch (profile.dietType) {
    case "vegan":
      return "soya chunks (50g dry ≈ 26g protein), tofu, dal, rajma, chickpeas, sprouts, peanut butter, or a plant protein shake";
    case "vegetarian":
      return "soya chunks (50g dry ≈ 26g protein), paneer (100g ≈ 18g), hung curd, dal, rajma, chickpeas, sprouts, milk, or whey if you use it";
    case "eggetarian":
      return "eggs, soya chunks, paneer, dal, rajma, curd, or whey if you use it";
    default:
      return "eggs, chicken breast, fish, paneer, soya chunks, dal, curd, or whey if you use it";
  }
}
export function getGymBuddyReply(query: string, profile: UserProfile): string {
  const q = query.toLowerCase();

  if (q.includes("spot") || q.includes("belly fat") || q.includes("reduce fat in")) {
    return "Great question! Scientific consensus (ACSM/NIH) shows that **spot reduction is a myth**—you cannot target fat loss from one specific body part. Instead, combine a moderate calorie deficit, adequate protein, and full-body resistance training to reduce overall body fat safely.";
  }
  if (
    q.includes("eat") ||
    q.includes("post workout") ||
    q.includes("post-workout") ||
    q.includes("after workout") ||
    q.includes("meal")
  ) {
    const targets = calculateNutritionTargets(profile);
    return `After training, aim for **30-40g protein** plus some carbs within your next meal. Good options for your ${profile.dietType.replace(/_/g, " ")} diet: ${proteinFoodsFor(profile)}, with rice, roti, oats or fruit for energy. Your full-day target is **${targets.proteinG}g protein** and about **${targets.targetCalories} kcal**.`;
  }
  if (q.includes("protein") || q.includes("how much protein")) {
    const targets = calculateNutritionTargets(profile);
    return `Based on your weight (${profile.weightKg} kg) and goal, your daily protein target is **${targets.proteinG}g/day** (about ${targets.proteinPerKg}g per kg). Spread it over 3-4 meals of roughly 25-40g each using foods like ${proteinFoodsFor(profile)}. Landing within 10g of the target is fine.`;
  }
  if (q.includes("missed") || q.includes("skip") || q.includes("guilty")) {
    return "Missing a workout happens to everyone—don't try to 'punish' yourself with double volume today. Simply pick up where you left off with your next scheduled session. Consistency over months beats perfection in a single week!";
  }
  if (q.includes("rest") || q.includes("sore") || q.includes("recovery")) {
    return "Muscle growth happens during recovery, not just in the gym. Aim for **7-9 hours of sleep**, stay hydrated, and give each muscle group 48 hours before training it hard again. Light walking or mobility work is great on rest days.";
  }
  if (q.includes("beginner") || q.includes("start") || q.includes("form")) {
    return "As a rule of thumb: **master form before adding weight**. Warm up 3-5 minutes, use the Exercise Library to check starting position, breathing, and common mistakes, and stop a set with 2-3 good reps left in the tank.";
  }
  if (q.includes("pain") || q.includes("injury") || q.includes("doctor")) {
    return "I'm your Gym Buddy, not a doctor. If you experience sharp joint pain, dizziness, or chest discomfort, stop exercising immediately and consult a qualified healthcare professional.";
  }

  return `Hey ${profile.name}! I'm here to help you stay consistent with your **${goalLabel(profile.primaryGoal)}** goal. You can ask me about protein targets, recovery, missed workouts, spot reduction myths, or exercise form!`;
}
