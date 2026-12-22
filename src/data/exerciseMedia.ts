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
};

export function getExerciseMedia(exerciseId: string): ExerciseMedia | null {
  return EXERCISE_MEDIA[exerciseId] ?? null;
}
