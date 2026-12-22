export type ThemeMode = "dark" | "light";
export type UnitSystem = "metric" | "imperial";
export type FitnessLevel = "beginner" | "intermediate" | "advanced";
export type FitnessGoal = "fat_loss" | "muscle_gain" | "strength" | "endurance" | "mobility" | "general_health";
export type WorkoutLocation = "gym" | "home" | "both";
export type DietType = "vegetarian" | "vegan" | "eggetarian" | "non_vegetarian";
export type DietRegion = "indian" | "international" | "both";
export type MuscleGroup =
  | "chest"
  | "upper_chest"
  | "lower_chest"
  | "back"
  | "lats"
  | "traps"
  | "shoulders"
  | "front_delts"
  | "side_delts"
  | "rear_delts"
  | "biceps"
  | "triceps"
  | "forearms"
  | "abs"
  | "obliques"
  | "glutes"
  | "quadriceps"
  | "hamstrings"
  | "calves";

export type EquipmentType =
  | "bodyweight"
  | "dumbbells"
  | "barbell"
  | "machines"
  | "cables"
  | "resistance_bands"
  | "kettlebell"
  | "pull_up_bar";

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender?: "male" | "female" | "other" | "prefer_not_to_say";
  heightCm: number;
  weightKg: number;
  country: string;
  units: UnitSystem;
  fitnessLevel: FitnessLevel;
  primaryGoal: FitnessGoal;
  secondaryGoal?: FitnessGoal;
  location: WorkoutLocation;
  availableEquipment: EquipmentType[];
  trainingDaysPerWeek: number;
  workoutDurationMin: number;
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "very_active";
  dietType: DietType;
  dietRegion: DietRegion;
  allergies: string;
  sleepHours: number;
  injuries: string;
  medicalConditions: string;
  onboardingCompleted: boolean;
  createdAt: string;
  referralCode: string;
  referralsCount: number;
  xp: number;
  level: number;
  streakDays: number;
  lastWorkoutDate?: string;
}

export interface Exercise {
  id: string;
  name: string;
  category: "strength" | "hypertrophy" | "cardio" | "mobility" | "core";
  difficulty: FitnessLevel;
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  equipment: EquipmentType[];
  startingPosition: string;
  steps: string[];
  posture: string;
  breathing: string;
  commonMistakes: string[];
  safetyInstructions: string;
  setsRepsGuidance: string;
  alternatives: string[];
  progression: string;
  regression: string;
  requiresSupervision?: boolean;
  motionType: "push" | "pull" | "squat" | "hinge" | "core" | "cardio" | "mobility";
}

export interface WorkoutSetLog {
  setNumber: number;
  targetReps: string;
  weightKg: number;
  repsCompleted: number;
  completed: boolean;
  /** Optional effort rating 1-10 (10 = no reps left). Additive; old logs lack it. */
  rpe?: number;
}

export interface WorkoutExerciseItem {
  exerciseId: string;
  sets: number;
  targetReps: string;
  suggestedWeightKg: number;
  restSeconds: number;
  logs: WorkoutSetLog[];
  skipped?: boolean;
}

export interface WorkoutSession {
  id: string;
  name: string;
  splitType: string;
  date: string;
  durationSeconds: number;
  exercises: WorkoutExerciseItem[];
  totalSets: number;
  totalVolumeKg: number;
  prsAchieved: string[];
  musclesTrained: MuscleGroup[];
  completed: boolean;
}

export interface FoodItem {
  id: string;
  name: string;
  region: "indian" | "international";
  dietTypes: DietType[];
  servingSize: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  source: "USDA FoodData Central" | "IFCT/NIN Verified" | "User Custom";
  isVerified: boolean;
}

export type MealSlot = "breakfast" | "lunch" | "evening_snack" | "dinner" | "pre_workout" | "post_workout";

export interface LoggedFoodEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mealSlot: MealSlot;
  food: FoodItem;
  servings: number;
}

export interface ProgressEntry {
  id: string;
  date: string;
  weightKg: number;
  bodyFatPct?: number;
  waistCm?: number;
  chestCm?: number;
  armCm?: number;
  sleepHours?: number;
  notes?: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  type: "daily" | "weekly" | "monthly";
  target: number;
  progress: number;
  xpReward: number;
  completed: boolean;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export type NavSection =
  | "home"
  | "workouts"
  | "library"
  | "muscles"
  | "nutrition"
  | "progress"
  | "challenges"
  | "buddy"
  | "profile";
