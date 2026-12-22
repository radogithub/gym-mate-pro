/**
 * Free exercise illustrations (RepDB free tier).
 * Commercial in-app use with visible credit: "Exercise data by RepDB (repdb.co)".
 * In-app use only — do not redistribute as a dataset/API, do not use for
 * generative-AI derivation. Zero-budget rule: no paid media.
 */
import { EXERCISE_MEDIA_DATA } from "./exerciseMediaData";

export interface ExerciseMedia {
  start: string;
  peak?: string;
}

export const EXERCISE_MEDIA: Record<string, ExerciseMedia> = {
  "push-up": { start: EXERCISE_MEDIA_DATA["pushup-start"], peak: EXERCISE_MEDIA_DATA["pushup-peak"] },
  "barbell-bench-press": { start: EXERCISE_MEDIA_DATA["bench-start"], peak: EXERCISE_MEDIA_DATA["bench-peak"] },
  "lat-pulldown": { start: EXERCISE_MEDIA_DATA["pulldown-start"], peak: EXERCISE_MEDIA_DATA["pulldown-peak"] },
  "seated-cable-row": { start: EXERCISE_MEDIA_DATA["row-start"], peak: EXERCISE_MEDIA_DATA["row-peak"] },
  "overhead-press": { start: EXERCISE_MEDIA_DATA["ohp-start"], peak: EXERCISE_MEDIA_DATA["ohp-peak"] },
  "bicep-curl": { start: EXERCISE_MEDIA_DATA["curl-start"], peak: EXERCISE_MEDIA_DATA["curl-peak"] },
  "tricep-pushdown": { start: EXERCISE_MEDIA_DATA["pushdown-start"], peak: EXERCISE_MEDIA_DATA["pushdown-peak"] },
  "barbell-squat": { start: EXERCISE_MEDIA_DATA["squat-start"], peak: EXERCISE_MEDIA_DATA["squat-peak"] },
  "romanian-deadlift": { start: EXERCISE_MEDIA_DATA["rdl-start"], peak: EXERCISE_MEDIA_DATA["rdl-peak"] },
  plank: { start: EXERCISE_MEDIA_DATA["plank-main"] },
  "dumbbell-bench-press": { start: EXERCISE_MEDIA_DATA["db-bench-press-start"], peak: EXERCISE_MEDIA_DATA["db-bench-press-peak"] },
  "incline-dumbbell-press": { start: EXERCISE_MEDIA_DATA["incline-db-press-start"], peak: EXERCISE_MEDIA_DATA["incline-db-press-peak"] },
  "cable-chest-fly": { start: EXERCISE_MEDIA_DATA["cable-fly-start"], peak: EXERCISE_MEDIA_DATA["cable-fly-peak"] },
  "pull-up": { start: EXERCISE_MEDIA_DATA["pull-up-start"], peak: EXERCISE_MEDIA_DATA["pull-up-peak"] },
  "dumbbell-row": { start: EXERCISE_MEDIA_DATA["single-arm-db-row-start"], peak: EXERCISE_MEDIA_DATA["single-arm-db-row-peak"] },
  "barbell-row": { start: EXERCISE_MEDIA_DATA["barbell-row-start"], peak: EXERCISE_MEDIA_DATA["barbell-row-peak"] },
  "lateral-raise": { start: EXERCISE_MEDIA_DATA["lateral-raise-start"], peak: EXERCISE_MEDIA_DATA["lateral-raise-peak"] },
  "face-pull": { start: EXERCISE_MEDIA_DATA["face-pull-start"], peak: EXERCISE_MEDIA_DATA["face-pull-peak"] },
  "bodyweight-squat": { start: EXERCISE_MEDIA_DATA["bodyweight-squat-start"], peak: EXERCISE_MEDIA_DATA["bodyweight-squat-peak"] },
  "goblet-squat": { start: EXERCISE_MEDIA_DATA["db-goblet-squat-start"], peak: EXERCISE_MEDIA_DATA["db-goblet-squat-peak"] },
  "lunges": { start: EXERCISE_MEDIA_DATA["walking-lunge-start"], peak: EXERCISE_MEDIA_DATA["walking-lunge-peak"] },
  "glute-bridge": { start: EXERCISE_MEDIA_DATA["glute-bridge-start"], peak: EXERCISE_MEDIA_DATA["glute-bridge-peak"] },
  "calf-raise": { start: EXERCISE_MEDIA_DATA["standing-calf-raise-start"], peak: EXERCISE_MEDIA_DATA["standing-calf-raise-peak"] },
  "russian-twist": { start: EXERCISE_MEDIA_DATA["russian-twist-start"], peak: EXERCISE_MEDIA_DATA["russian-twist-peak"] },
  "jumping-jacks": { start: EXERCISE_MEDIA_DATA["jumping-jacks-start"], peak: EXERCISE_MEDIA_DATA["jumping-jacks-peak"] },
  "worlds-greatest-stretch": { start: EXERCISE_MEDIA_DATA["worlds-greatest-stretch-start"], peak: EXERCISE_MEDIA_DATA["worlds-greatest-stretch-peak"] },
};

export function getExerciseMedia(exerciseId: string): ExerciseMedia | null {
  return EXERCISE_MEDIA[exerciseId] ?? null;
}
