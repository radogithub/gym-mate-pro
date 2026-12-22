/**
 * Free exercise illustrations (RepDB free tier).
 * Commercial in-app use with visible credit: "Exercise data by RepDB (repdb.co)".
 * In-app use only — do not redistribute as a dataset/API, do not use for
 * generative-AI derivation. Zero-budget rule: no paid media.
 */
export interface ExerciseMedia {
  start: string;
  peak?: string;
}

export const EXERCISE_MEDIA: Record<string, ExerciseMedia> = {
  "push-up": { start: "/media/pushup-start.webp", peak: "/media/pushup-peak.webp" },
  "barbell-bench-press": { start: "/media/bench-start.webp", peak: "/media/bench-peak.webp" },
  "lat-pulldown": { start: "/media/pulldown-start.webp", peak: "/media/pulldown-peak.webp" },
  "seated-cable-row": { start: "/media/row-start.webp", peak: "/media/row-peak.webp" },
  "overhead-press": { start: "/media/ohp-start.webp", peak: "/media/ohp-peak.webp" },
  "bicep-curl": { start: "/media/curl-start.webp", peak: "/media/curl-peak.webp" },
  "tricep-pushdown": { start: "/media/pushdown-start.webp", peak: "/media/pushdown-peak.webp" },
  "barbell-squat": { start: "/media/squat-start.webp", peak: "/media/squat-peak.webp" },
  "romanian-deadlift": { start: "/media/rdl-start.webp", peak: "/media/rdl-peak.webp" },
  plank: { start: "/media/plank-main.webp" },
};

export function getExerciseMedia(exerciseId: string): ExerciseMedia | null {
  return EXERCISE_MEDIA[exerciseId] ?? null;
}
