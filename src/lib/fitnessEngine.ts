import { EXERCISES } from "@/data/exercises";
import { Exercise, FitnessGoal, UserProfile, WorkoutExerciseItem, WorkoutSession } from "@/types";

export interface NutritionTargets {
  bmr: number;
  tdee: number;
  targetCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterLiters: number;
  note: string;
}

const ACTIVITY_MULTIPLIERS: Record<UserProfile["activityLevel"], number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/**
 * Calculates BMR (Mifflin-St Jeor), TDEE, and evidence-based macro targets.
 * Enforces safe calorie floors to avoid extreme calorie restriction.
 */
export function calculateNutritionTargets(profile: UserProfile): NutritionTargets {
  const genderOffset = profile.gender === "female" ? -161 : 5;
  const bmr = Math.round(10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age + genderOffset);
  const tdee = Math.round(bmr * (ACTIVITY_MULTIPLIERS[profile.activityLevel] ?? 1.55));

  let targetCalories = tdee;
  let note = "Maintenance calories to support steady energy and recovery.";

  if (profile.primaryGoal === "fat_loss") {
    const floor = profile.gender === "female" ? 1250 : 1500;
    targetCalories = Math.max(floor, tdee - 400);
    note = "Moderate 400 kcal deficit for sustainable fat loss while preserving lean muscle.";
  } else if (profile.primaryGoal === "muscle_gain" || profile.primaryGoal === "strength") {
    targetCalories = tdee + 250;
    note = "Lean 250 kcal surplus to support muscle protein synthesis with minimal fat gain.";
  }

  // Protein: 1.6g - 2.0g per kg for active/muscle/fat_loss; 1.2g/kg for general health
  const proteinPerKg =
    profile.primaryGoal === "muscle_gain" || profile.primaryGoal === "strength" || profile.primaryGoal === "fat_loss"
      ? 1.8
      : 1.4;
  const proteinG = Math.round(profile.weightKg * proteinPerKg);
  const fatG = Math.round((targetCalories * 0.25) / 9);
  const remainingCals = Math.max(0, targetCalories - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(remainingCals / 4);
  const waterLiters = Number((profile.weightKg * 0.035).toFixed(1));

  return {
    bmr,
    tdee,
    targetCalories,
    proteinG,
    carbsG,
    fatG,
    waterLiters,
    note,
  };
}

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

  // Pick 5 exercises balanced by motionType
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

  const setsCount = profile.fitnessLevel === "beginner" ? 3 : 4;
  const targetReps =
    profile.primaryGoal === "strength"
      ? "5-8"
      : profile.primaryGoal === "endurance"
      ? "15-20"
      : "8-12";
  const restSeconds = profile.primaryGoal === "strength" ? 120 : 75;

  const TIMED_EXERCISE_IDS = new Set(["plank"]);
  const workoutExercises: WorkoutExerciseItem[] = selected.map((ex) => {
    const exerciseTargetReps = TIMED_EXERCISE_IDS.has(ex.id) ? "30-60 sec" : targetReps;
    // Check previous performance for progressive overload suggestion
    let suggestedWeight = ex.equipment.includes("bodyweight") && !ex.equipment.includes("dumbbells") ? 0 : 10;
    for (const session of history) {
      const prev = session.exercises.find((e) => e.exerciseId === ex.id);
      if (prev && prev.logs.some((l) => l.completed && l.weightKg > 0)) {
        const maxPrev = Math.max(...prev.logs.map((l) => l.weightKg));
        suggestedWeight = maxPrev;
        break;
      }
    }

    return {
      exerciseId: ex.id,
      sets: setsCount,
      targetReps: exerciseTargetReps,
      suggestedWeightKg: suggestedWeight,
      restSeconds,
      logs: Array.from({ length: setsCount }, (_, idx) => ({
        setNumber: idx + 1,
        targetReps: exerciseTargetReps,
        weightKg: suggestedWeight,
        repsCompleted: 0,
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
      return "soya chunks, tofu, dal, rajma, chickpeas, peanut butter, or a plant protein shake";
    case "vegetarian":
      return "paneer, soya chunks, dal, rajma, chickpeas, curd, milk, or whey if you use it";
    case "eggetarian":
      return "eggs, paneer, soya chunks, dal, rajma, curd, or whey if you use it";
    default:
      return "eggs, chicken breast, fish, paneer, dal, curd, or whey if you use it";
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
    return `Based on your weight (${profile.weightKg} kg) and goal, your daily protein target is **${targets.proteinG}g/day**. Spread this across 3-4 meals using foods like ${proteinFoodsFor(profile)}.`;
  }
  if (q.includes("missed") || q.includes("skip") || q.includes("guilty")) {
    return "Missing a workout happens to everyone—don't try to 'punish' yourself with double volume today. Simply pick up where you left off with your next scheduled session. Consistency over months beats perfection in a single week!";
  }
  if (q.includes("rest") || q.includes("sore") || q.includes("recovery")) {
    return "Muscle growth happens during recovery, not just in the gym. Aim for **7-9 hours of sleep**, stay hydrated, and give each muscle group 48 hours before training it hard again. Light walking or mobility work is great on rest days.";
  }
  if (q.includes("beginner") || q.includes("start") || q.includes("form")) {
    return "As a rule of thumb: **master form before adding weight**. Use the Exercise Library to check starting position, breathing, and common mistakes, and stop a set if your posture breaks down.";
  }
  if (q.includes("pain") || q.includes("injury") || q.includes("doctor")) {
    return "I'm your Gym Buddy, not a doctor. If you experience sharp joint pain, dizziness, or chest discomfort, stop exercising immediately and consult a qualified healthcare professional.";
  }

  return `Hey ${profile.name}! I'm here to help you stay consistent with your **${goalLabel(profile.primaryGoal)}** goal. You can ask me about protein targets, recovery, missed workouts, spot reduction myths, or exercise form!`;
}
