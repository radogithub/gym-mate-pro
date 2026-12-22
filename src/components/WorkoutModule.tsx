"use client";

import React, { useEffect, useState } from "react";
import { EXERCISES, MUSCLE_LABELS } from "@/data/exercises";
import {
  generateRecommendedWorkout,
  getPrescription,
  getProgressionSuggestion,
  rampUpSets,
  WARM_UP_GUIDANCE,
} from "@/lib/fitnessEngine";
import { storage } from "@/lib/storage";
import { WorkoutExerciseItem } from "@/types";
import { UserProfile, WorkoutSession } from "@/types";
import { ExerciseAnimationPlayer } from "./ExerciseAnimationPlayer";
import { CelebrationModal, RingBurst, haptic, useToast } from "./delight";
import {
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  Minus,
  Plus,
  X,
  Pause,
  Play,
  RefreshCw,
  SkipForward,
  Trophy,
} from "lucide-react";

interface WorkoutModuleProps {
  profile: UserProfile;
  history: WorkoutSession[];
  onSaveWorkout: (session: WorkoutSession) => void;
}


/**
 * Number field with - / + steppers. Typing is allowed; clearing the field
 * while typing never leaves a blank/zero behind — on blur it restores the
 * last real value, so a set row is never blank.
 */
function StepperInput({
  label,
  value,
  step,
  min,
  suffix,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  step: number;
  min: number;
  suffix?: string;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const round = (n: number) => Math.round(n * 10) / 10;
  const commit = () => {
    if (draft === null) return;
    const parsed = Number(draft);
    if (draft.trim() !== "" && Number.isFinite(parsed)) {
      onChange(Math.max(min, round(parsed)));
    }
    setDraft(null);
  };
  const btn =
    "flex min-h-[44px] w-9 shrink-0 items-center justify-center rounded-lg bg-slate-200/80 text-slate-700 transition hover:bg-slate-300 disabled:opacity-40 dark:bg-slate-700/70 dark:text-slate-100 dark:hover:bg-slate-600";
  return (
    <div className="min-w-0 flex-1">
      <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </span>
      <div className="flex items-stretch gap-1">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          disabled={disabled || value <= min}
          onClick={() => onChange(Math.max(min, round(value - step)))}
          className={btn}
        >
          <Minus className="h-4 w-4" />
        </button>
        <div className="relative min-w-0 flex-1">
          <input
            type="number"
            inputMode="decimal"
            aria-label={label}
            disabled={disabled}
            value={draft ?? String(value)}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-1 py-2 text-center text-base font-bold tabular-nums dark:border-slate-600 dark:bg-slate-900"
          />
          {suffix && (
            <span className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">
              {suffix}
            </span>
          )}
        </div>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          disabled={disabled}
          onClick={() => onChange(round(value + step))}
          className={btn}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function WorkoutModule({ profile, history, onSaveWorkout }: WorkoutModuleProps) {
  const [split, setSplit] = useState<string>("Auto");
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [restSec, setRestSec] = useState(0);
  const [summarySession, setSummarySession] = useState<WorkoutSession | null>(null);
  const [savedSession, setSavedSession] = useState<{ session: WorkoutSession; elapsedSec: number } | null>(null);
  const [finishError, setFinishError] = useState<string | null>(null);
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);
  const [undoReplace, setUndoReplace] = useState<{ index: number; item: WorkoutExerciseItem } | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [justLogged, setJustLogged] = useState<{ exIndex: number; setIndex: number; key: number } | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showSetHint, setShowSetHint] = useState(false);
  useEffect(() => {
    try {
      setShowSetHint(!window.localStorage.getItem("gym-mate-pro:set-entry-hint-dismissed"));
    } catch {
      setShowSetHint(true);
    }
  }, []);
  const dismissSetHint = () => {
    setShowSetHint(false);
    try {
      window.localStorage.setItem("gym-mate-pro:set-entry-hint-dismissed", "1");
    } catch {}
  };
  const toast = useToast();

  // Offer to resume an in-progress workout after tab switch / reload.
  useEffect(() => {
    setSavedSession(storage.getInProgressWorkout());
  }, []);

  // Persist continuously so nothing logged is ever silently lost.
  useEffect(() => {
    if (activeSession) storage.saveInProgressWorkout(activeSession, elapsedSec);
  }, [activeSession, elapsedSec]);

  useEffect(() => {
    if (!activeSession || !isRunning) return;
    const timer = setInterval(() => {
      setElapsedSec((s) => s + 1);
      setRestSec((r) => (r > 0 ? r - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeSession, isRunning]);

  /** Old saved sessions may have 0/blank pending sets — prefill targets. */
  const withPrefilledTargets = (session: WorkoutSession): WorkoutSession => ({
    ...session,
    exercises: session.exercises.map((item) => {
      const exDef = EXERCISES.find((e) => e.id === item.exerciseId);
      if (!exDef) return item;
      const prescription = getPrescription(exDef, profile);
      const progression = getProgressionSuggestion(exDef, prescription, history);
      return {
        ...item,
        suggestedWeightKg: item.suggestedWeightKg || progression.suggestedWeightKg,
        logs: item.logs.map((log) =>
          log.completed
            ? log
            : {
                ...log,
                weightKg:
                  log.weightKg > 0 || prescription.bodyweight
                    ? log.weightKg
                    : progression.suggestedWeightKg,
                repsCompleted:
                  log.repsCompleted > 0 ? log.repsCompleted : progression.suggestedReps,
              }
        ),
      };
    }),
  });

  const resumeSavedWorkout = () => {
    if (!savedSession) return;
    setActiveSession(withPrefilledTargets(savedSession.session));
    setElapsedSec(savedSession.elapsedSec);
    setSummarySession(null);
    setIsRunning(true);
    setSavedSession(null);
  };

  const discardSavedWorkout = () => {
    storage.clearInProgressWorkout();
    setSavedSession(null);
  };

  const startNewWorkout = (customSplit?: string) => {
    const chosen = customSplit && customSplit !== "Auto" ? customSplit : undefined;
    const plan = generateRecommendedWorkout(profile, chosen, history);
    setActiveSession(plan);
    setSummarySession(null);
    setElapsedSec(0);
    setRestSec(0);
    setIsRunning(true);
  };

  const toggleSetComplete = (exIndex: number, setIndex: number) => {
    if (!activeSession) return;
    const updated = { ...activeSession };
    const ex = { ...updated.exercises[exIndex] };
    const logs = [...ex.logs];
    const targetLog = { ...logs[setIndex] };
    targetLog.completed = !targetLog.completed;
    if (targetLog.completed && targetLog.repsCompleted === 0) {
      const exDef = EXERCISES.find((e) => e.id === ex.exerciseId);
      targetLog.repsCompleted = exDef
        ? getProgressionSuggestion(exDef, getPrescription(exDef, profile), history).suggestedReps
        : 8;
    }
    logs[setIndex] = targetLog;
    ex.logs = logs;
    updated.exercises = [...updated.exercises];
    updated.exercises[exIndex] = ex;
    setActiveSession(updated);

    if (targetLog.completed) {
      setRestSec(ex.restSeconds);
      haptic(14);
      setJustLogged({ exIndex, setIndex, key: Date.now() });
      window.setTimeout(() => setJustLogged(null), 950);
      // Personal record the moment it happens, not just at the end.
      if (targetLog.weightKg > 0) {
        const prevMax = Math.max(
          0,
          ...history.flatMap((h) =>
            h.exercises
              .filter((e) => e.exerciseId === ex.exerciseId)
              .flatMap((e) => e.logs.filter((l) => l.completed).map((l) => l.weightKg))
          )
        );
        if (prevMax > 0 && targetLog.weightKg > prevMax) {
          const exName = EXERCISES.find((e) => e.id === ex.exerciseId)?.name ?? "Exercise";
          toast({
            title: `New personal record: ${exName}`,
            description: `${targetLog.weightKg} kg — heavier than your previous best of ${prevMax} kg.`,
            icon: "trophy",
          });
          haptic([16, 40, 16]);
        }
      }
    }
  };

  const updateSetField = (exIndex: number, setIndex: number, field: "weightKg" | "repsCompleted" | "rpe", value: number) => {
    if (!activeSession) return;
    const updated = { ...activeSession };
    const ex = { ...updated.exercises[exIndex] };
    const logs = [...ex.logs];
    logs[setIndex] = {
      ...logs[setIndex],
      [field]: field === "rpe" ? (value > 0 ? Math.min(10, Math.max(1, value)) : undefined) : Math.max(0, value),
    };
    ex.logs = logs;
    updated.exercises = [...updated.exercises];
    updated.exercises[exIndex] = ex;
    setActiveSession(updated);
  };

  const skipExercise = (exIndex: number) => {
    if (!activeSession) return;
    const updated = { ...activeSession };
    updated.exercises = [...updated.exercises];
    updated.exercises[exIndex] = { ...updated.exercises[exIndex], skipped: true };
    setActiveSession(updated);
  };

  const replaceCandidates = (exIndex: number) => {
    if (!activeSession) return [];
    const currentId = activeSession.exercises[exIndex].exerciseId;
    const currentEx = EXERCISES.find((e) => e.id === currentId);
    const inSession = new Set(activeSession.exercises.map((i) => i.exerciseId));
    const preferred = new Set(currentEx?.alternatives ?? []);
    return EXERCISES.filter(
      (e) =>
        e.id !== currentId &&
        !inSession.has(e.id) &&
        (preferred.has(e.id) ||
          (currentEx
            ? e.primaryMuscles.some((m) => currentEx.primaryMuscles.includes(m))
            : true))
    ).slice(0, 6);
  };

  const applyReplace = (exIndex: number, newExerciseId: string) => {
    if (!activeSession) return;
    const previousItem = activeSession.exercises[exIndex];
    const updated = { ...activeSession };
    updated.exercises = [...updated.exercises];
    const newEx = EXERCISES.find((e) => e.id === newExerciseId);
    const prescription = newEx ? getPrescription(newEx, profile) : null;
    const progression =
      newEx && prescription ? getProgressionSuggestion(newEx, prescription, history) : null;
    updated.exercises[exIndex] = {
      ...previousItem,
      exerciseId: newExerciseId,
      skipped: false,
      // Prescription belongs to the new exercise, not the replaced one.
      sets: prescription?.sets ?? previousItem.sets,
      targetReps: prescription?.targetReps ?? previousItem.targetReps,
      restSeconds: prescription?.restSeconds ?? previousItem.restSeconds,
      suggestedWeightKg: progression?.suggestedWeightKg ?? 0,
      // Logged sets belonged to the old exercise; never carry them over.
      logs: Array.from({ length: prescription?.sets ?? previousItem.sets }, (_, idx) => ({
        setNumber: idx + 1,
        targetReps: prescription?.targetReps ?? previousItem.targetReps,
        weightKg: progression?.suggestedWeightKg ?? 0,
        repsCompleted: progression?.suggestedReps ?? 8,
        completed: false,
      })),
    };
    setUndoReplace({ index: exIndex, item: previousItem });
    setReplaceIndex(null);
    setActiveSession(updated);
  };

  const undoLastReplace = () => {
    if (!activeSession || !undoReplace) return;
    const updated = { ...activeSession };
    updated.exercises = [...updated.exercises];
    updated.exercises[undoReplace.index] = undoReplace.item;
    setUndoReplace(null);
    setActiveSession(updated);
  };

  const finishWorkout = () => {
    if (!activeSession) return;
    let totalSets = 0;
    let totalVolumeKg = 0;
    const prsAchieved: string[] = [];

    activeSession.exercises.forEach((item) => {
      if (item.skipped) return;
      const exName = EXERCISES.find((e) => e.id === item.exerciseId)?.name || item.exerciseId;
      let maxWeightThisSession = 0;
      item.logs.forEach((l) => {
        if (l.completed) {
          totalSets += 1;
          totalVolumeKg += l.weightKg * l.repsCompleted;
          if (l.weightKg > maxWeightThisSession) maxWeightThisSession = l.weightKg;
        }
      });
      if (maxWeightThisSession > 0) {
        const prevMax = Math.max(
          0,
          ...history.flatMap((h) =>
            h.exercises
              .filter((e) => e.exerciseId === item.exerciseId)
              .flatMap((e) => e.logs.map((l) => l.weightKg))
          )
        );
        if (maxWeightThisSession > prevMax) {
          prsAchieved.push(`${exName}: ${maxWeightThisSession} kg`);
        }
      }
    });

    if (totalSets === 0) {
      setFinishError(
        "Log at least one completed set before finishing. Nothing was saved, and no streak or score was changed."
      );
      return;
    }
    setFinishError(null);

    const loggedMuscles = Array.from(
      new Set(
        activeSession.exercises
          .filter((item) => !item.skipped && item.logs.some((l) => l.completed))
          .flatMap(
            (item) =>
              EXERCISES.find((e) => e.id === item.exerciseId)?.primaryMuscles ?? []
          )
      )
    );

    const completedSession: WorkoutSession = {
      ...activeSession,
      durationSeconds: elapsedSec,
      totalSets,
      totalVolumeKg,
      prsAchieved,
      musclesTrained: loggedMuscles,
      completed: true,
    };

    storage.clearInProgressWorkout();
    onSaveWorkout(completedSession);
    setSummarySession(completedSession);
    setShowCelebration(true);
    setActiveSession(null);
    setIsRunning(false);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  if (summarySession) {
    return (
      <div className="space-y-6">
        {showCelebration && (
          <CelebrationModal
            title="Workout complete!"
            subtitle={`${summarySession.name} — proof you showed up today.`}
            stats={[
              { label: "Sets", value: summarySession.totalSets },
              { label: "Volume", value: Math.round(summarySession.totalVolumeKg), suffix: "kg" },
              {
                label: "Duration",
                value: summarySession.durationSeconds,
                format: (n) => formatTime(Math.round(n)),
              },
            ]}
            prs={summarySession.prsAchieved}
            streakDays={profile.streakDays}
            primaryLabel="See summary"
            onClose={() => setShowCelebration(false)}
          />
        )}
        <div className="rounded-3xl border border-lime-500/30 bg-gradient-to-br from-blue-600/15 to-lime-500/15 p-6">
          <div className="flex items-center gap-3">
            <Trophy className="h-8 w-8 text-lime-400" />
            <div>
              <h2 className="text-2xl font-bold">Workout Complete!</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">{summarySession.name}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl bg-white/70 p-4 dark:bg-slate-900/70">
              <p className="text-xs text-slate-500">Duration</p>
              <p className="text-xl font-bold">{formatTime(summarySession.durationSeconds)}</p>
            </div>
            <div className="rounded-2xl bg-white/70 p-4 dark:bg-slate-900/70">
              <p className="text-xs text-slate-500">Total Sets</p>
              <p className="text-xl font-bold">{summarySession.totalSets}</p>
            </div>
            <div className="rounded-2xl bg-white/70 p-4 dark:bg-slate-900/70">
              <p className="text-xs text-slate-500">Volume</p>
              <p className="text-xl font-bold">{summarySession.totalVolumeKg} kg</p>
            </div>
            <div className="rounded-2xl bg-white/70 p-4 dark:bg-slate-900/70">
              <p className="text-xs text-slate-500">Personal Records</p>
              <p className="text-xl font-bold text-lime-500">{summarySession.prsAchieved.length}</p>
            </div>
          </div>

          {summarySession.prsAchieved.length > 0 && (
            <div className="mt-4 rounded-xl bg-lime-500/10 p-3 text-sm text-lime-400">
              <strong>New PRs:</strong> {summarySession.prsAchieved.join(" • ")}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {summarySession.musclesTrained.map((m) => (
              <span key={m} className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-medium text-blue-400">
                {MUSCLE_LABELS[m] || m}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSummarySession(null)}
            className="mt-6 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-blue-500"
          >
            Back to My Workouts
          </button>
        </div>
      </div>
    );
  }

  if (activeSession) {
    return (
      <div className="space-y-5">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
          <div>
            <h2 className="text-lg font-bold">{activeSession.name}</h2>
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1 font-mono text-sm font-semibold text-blue-500">
                <Clock className="h-4 w-4" /> {formatTime(elapsedSec)}
              </span>
              {restSec > 0 && (
                <span className="rounded-full bg-lime-500/20 px-2.5 py-0.5 font-mono font-semibold text-lime-500">
                  Rest: {formatTime(restSec)}
                </span>
              )}
            </div>
            {(() => {
              const allLogs = activeSession.exercises.filter((i) => !i.skipped).flatMap((i) => i.logs);
              const done = allLogs.filter((l) => l.completed).length;
              const pct = allLogs.length ? Math.round((done / allLogs.length) * 100) : 0;
              return (
                <div className="mt-2.5 flex items-center gap-2">
                  <div
                    className="h-1.5 w-40 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Sets completed in this workout"
                  >
                    <div className="gmp-progress-fill h-full rounded-full bg-lime-400" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="tabular-nums text-[11px] font-semibold text-slate-400">
                    {done}/{allLogs.length} sets
                  </span>
                </div>
              );
            })()}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold dark:border-slate-700"
            >
              {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isRunning ? "Pause" : "Resume"}
            </button>
            <button
              type="button"
              onClick={finishWorkout}
              className="rounded-xl bg-lime-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-lime-400"
            >
              Finish Workout
            </button>
          </div>
        </div>

        {finishError && (
          <div role="alert" className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm font-medium text-red-400">
            {finishError}
          </div>
        )}
        {showSetHint && (
          <div className="flex items-start gap-3 rounded-2xl border border-blue-500/30 bg-blue-500/10 p-4 text-sm">
            <p className="flex-1">
              <strong>We&apos;ve filled your target for every set.</strong> Just tap{" "}
              <strong>Done</strong> after each set — change the numbers only if you
              actually did something different.
            </p>
            <button
              type="button"
              onClick={dismissSetHint}
              aria-label="Dismiss tip"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-400 hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        {undoReplace && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3 text-sm">
            <span>Exercise replaced. Its previously logged sets were cleared.</span>
            <button type="button" onClick={undoLastReplace} className="min-h-[44px] rounded-lg bg-lime-400 px-3 py-1.5 text-xs font-extrabold text-slate-950">
              Undo
            </button>
          </div>
        )}
        <div className="flex justify-end">
          {confirmDiscard ? (
            <span className="flex items-center gap-2 text-xs">
              Discard this workout and its logged sets?
              <button
                type="button"
                onClick={() => {
                  storage.clearInProgressWorkout();
                  setActiveSession(null);
                  setIsRunning(false);
                  setConfirmDiscard(false);
                }}
                className="min-h-[44px] rounded-lg bg-red-500 px-3 py-1.5 font-bold text-white"
              >
                Yes, discard
              </button>
              <button type="button" onClick={() => setConfirmDiscard(false)} className="min-h-[44px] rounded-lg border border-slate-700 px-3 py-1.5 font-semibold">
                Keep going
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirmDiscard(true)} className="min-h-[44px] text-xs font-semibold text-slate-400 underline">
              Discard workout
            </button>
          )}
        </div>

        <details className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm" open={elapsedSec < 300}>
          <summary className="cursor-pointer font-bold">{WARM_UP_GUIDANCE.title}</summary>
          <p className="mt-2 text-slate-500 dark:text-slate-400">{WARM_UP_GUIDANCE.general}</p>
          <p className="mt-2 text-slate-500 dark:text-slate-400">{WARM_UP_GUIDANCE.rampNote}</p>
          {(() => {
            const firstCompound = activeSession.exercises.find((item) => {
              const def = EXERCISES.find((e) => e.id === item.exerciseId);
              return def && !item.skipped && getPrescription(def, profile).kind === "compound" && item.suggestedWeightKg >= 10;
            });
            if (!firstCompound) return null;
            const def = EXERCISES.find((e) => e.id === firstCompound.exerciseId);
            const ramps = rampUpSets(firstCompound.logs[0]?.weightKg || firstCompound.suggestedWeightKg);
            if (!def || ramps.length === 0) return null;
            return (
              <p className="mt-2 font-medium">
                Ramp-up for {def.name}: {ramps.map((r) => `${r.weightKg} kg × ${r.reps}`).join("  →  ")} → then your working sets.
              </p>
            );
          })()}
        </details>

        <div className="space-y-4">
          {activeSession.exercises.map((item, exIndex) => {
            const ex = EXERCISES.find((e) => e.id === item.exerciseId);
            if (!ex) return null;
            if (item.skipped) {
              return (
                <div key={item.exerciseId} className="rounded-2xl border border-dashed border-slate-300 p-4 text-xs text-slate-500 dark:border-slate-800">
                  Skipped: {ex.name}
                </div>
              );
            }

            return (
              <div key={item.exerciseId} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold">{ex.name}</h3>
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                      Target: {item.sets} sets × {item.targetReps}
                      {item.targetReps.includes("sec") || item.targetReps.includes("/") || item.targetReps.includes("total") ? "" : " reps"}
                      {" @ "}
                      {getPrescription(ex, profile).bodyweight && item.suggestedWeightKg === 0
                        ? "Bodyweight"
                        : `${item.logs.find((l) => !l.completed)?.weightKg ?? item.suggestedWeightKg} kg`}
                      {" • Rest "}
                      {item.restSeconds}s
                    </p>
                    {(() => {
                      const prescription = getPrescription(ex, profile);
                      const progression = getProgressionSuggestion(ex, prescription, history);
                      return (
                        <>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Tempo: {prescription.tempo}. {prescription.effortNote}
                          </p>
                          <p className="mt-2 rounded-xl bg-blue-500/10 px-3 py-2 text-xs font-medium text-blue-500">
                            {progression.headline}. <span className="font-normal">{progression.detail}</span>
                          </p>
                        </>
                      );
                    })()}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setReplaceIndex(replaceIndex === exIndex ? null : exIndex)}
                      className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Replace
                    </button>
                    <button
                      type="button"
                      onClick={() => skipExercise(exIndex)}
                      className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
                    >
                      <SkipForward className="h-3.5 w-3.5" /> Skip
                    </button>
                  </div>
                </div>

                {replaceIndex === exIndex && (
                  <div className="mb-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-3">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                      Replace with (same muscle group)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {replaceCandidates(exIndex).map((alt) => (
                        <button
                          key={alt.id}
                          type="button"
                          onClick={() => applyReplace(exIndex, alt.id)}
                          className="min-h-[44px] rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold hover:border-lime-400"
                        >
                          {alt.name}
                        </button>
                      ))}
                      {replaceCandidates(exIndex).length === 0 && (
                        <p className="text-xs text-slate-400">No alternatives available for this slot.</p>
                      )}
                    </div>
                    <p className="mt-2 text-[11px] text-slate-400">
                      Replacing clears this slot&apos;s logged sets. You can undo right after.
                    </p>
                  </div>
                )}

                <div className="mb-4">
                  <ExerciseAnimationPlayer exerciseId={ex.id} motionType={ex.motionType} name={ex.name} primaryMusclesLabel={ex.primaryMuscles.map((m) => MUSCLE_LABELS[m] || m).join(", ")} />
                </div>

                <div className="space-y-2">
                  {item.logs.map((log, setIndex) => {
                    const prescription = getPrescription(ex, profile);
                    const timed = prescription.unit === "sec";
                    const perSide = item.targetReps.includes("/ side");
                    const bodyweight =
                      prescription.bodyweight && log.weightKg === 0;
                    return (
                      <div
                        key={log.setNumber}
                        className={`rounded-2xl border p-3 ${
                          log.completed
                            ? "border-lime-500/40 bg-lime-500/10"
                            : "border-slate-200 bg-slate-100/80 dark:border-slate-700/60 dark:bg-slate-800/60"
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold">
                            Set {log.setNumber}
                            <span className="ml-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                              target {prescription.targetReps}
                              {timed || perSide || item.targetReps.includes("total")
                                ? ""
                                : " reps"}
                            </span>
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide ${
                              log.completed
                                ? "bg-lime-400 text-slate-950"
                                : "bg-slate-300/70 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {log.completed ? "Logged" : "To do"}
                          </span>
                        </div>
                        <div className="flex items-end gap-2">
                          {bodyweight ? (
                            <div className="min-w-0 flex-1">
                              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Weight
                              </span>
                              <div className="flex min-h-[44px] items-center justify-center rounded-lg border border-dashed border-slate-300 px-2 text-sm font-bold dark:border-slate-600">
                                Bodyweight
                              </div>
                            </div>
                          ) : (
                            <StepperInput
                              label="Weight (kg)"
                              value={log.weightKg}
                              step={2.5}
                              min={0}
                              suffix="kg"
                              onChange={(v) =>
                                updateSetField(exIndex, setIndex, "weightKg", v)
                              }
                            />
                          )}
                          <StepperInput
                            label={
                              timed
                                ? "Seconds done"
                                : perSide
                                  ? "Reps done / side"
                                  : "Reps done"
                            }
                            value={log.repsCompleted}
                            step={timed ? 5 : 1}
                            min={timed ? 5 : 1}
                            suffix={timed ? "sec" : undefined}
                            onChange={(v) =>
                              updateSetField(exIndex, setIndex, "repsCompleted", v)
                            }
                          />
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="relative flex-1">
                            {justLogged &&
                              justLogged.exIndex === exIndex &&
                              justLogged.setIndex === setIndex && (
                                <>
                                  <span
                                    key={justLogged.key}
                                    aria-hidden="true"
                                    className="gmp-float-up pointer-events-none absolute -top-2 right-2 z-10 whitespace-nowrap rounded-full bg-lime-400 px-2 py-0.5 text-[11px] font-extrabold text-slate-950 shadow"
                                  >
                                    +1 set
                                  </span>
                                  <RingBurst />
                                </>
                              )}
                            <button
                              type="button"
                              onClick={() => toggleSetComplete(exIndex, setIndex)}
                              aria-pressed={log.completed}
                              className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl text-sm font-extrabold transition ${
                                log.completed
                                  ? "bg-lime-500 text-slate-950"
                                  : "bg-blue-600 text-slate-950 hover:bg-blue-500"
                              }`}
                            >
                              <CheckCircle2
                                key={log.completed ? `done-${justLogged?.key ?? 0}` : "todo"}
                                className={`h-5 w-5 ${log.completed ? "gmp-pop" : ""}`}
                              />
                              {log.completed ? "Done — tap to undo" : "Done"}
                            </button>
                          </div>
                          <label className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            RPE
                            <input
                              type="number"
                              min={1}
                              max={10}
                              step={0.5}
                              placeholder="opt."
                              aria-label="RPE (optional, 1-10: 10 means no reps left)"
                              value={log.rpe ?? ""}
                              onChange={(e) =>
                                updateSetField(
                                  exIndex,
                                  setIndex,
                                  "rpe",
                                  Number(e.target.value)
                                )
                              }
                              className="min-h-[44px] w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center text-sm dark:border-slate-600 dark:bg-slate-900"
                            />
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const PROGRAM_CATEGORIES = [
    {
      category: "Strength & Hypertrophy Splits",
      programs: [
        { id: "Full Body", title: "Full Body Foundation", desc: "Balanced compound lifts for total-body strength.", duration: "45 min", level: "All Levels" },
        { id: "Upper / Lower", title: "Upper / Lower Split", desc: "4-day classic split for strength & muscle.", duration: "50 min", level: "Intermediate" },
        { id: "Push", title: "Push Day (Chest, Shoulders, Triceps)", desc: "Focused pressing hypertrophy & overhead power.", duration: "45 min", level: "All Levels" },
        { id: "Pull", title: "Pull Day (Back, Lats, Biceps)", desc: "Vertical & horizontal pulls for a wide, strong back.", duration: "45 min", level: "All Levels" },
        { id: "Legs", title: "Leg Day (Quads, Hamstrings, Glutes)", desc: "Squat & hinge patterns for lower-body power.", duration: "50 min", level: "All Levels" },
      ],
    },
    {
      category: "Home, Fat Loss & Mobility",
      programs: [
        { id: "Home Bodyweight", title: "Home Bodyweight Burn", desc: "Zero-equipment strength & conditioning anywhere.", duration: "30 min", level: "Beginner+" },
        { id: "Fat Loss", title: "Metabolic Fat-Loss Circuit", desc: "High-output compound movements to maximize calorie burn.", duration: "35 min", level: "All Levels" },
        { id: "Mobility", title: "Mobility & Active Recovery", desc: "Joint health, hip/thoracic mobility & core stability.", duration: "20 min", level: "All Levels" },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {savedSession && (
        <div className="rounded-3xl border border-lime-400/40 bg-lime-400/10 p-5">
          <h2 className="text-base font-bold">Workout in progress</h2>
          <p className="mt-1 text-sm text-slate-400">
            {savedSession.session.name} • {savedSession.session.exercises.reduce(
              (n, item) => n + item.logs.filter((l) => l.completed).length,
              0
            )} sets logged • {formatTime(savedSession.elapsedSec)} elapsed. Pick up exactly where you left off.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={resumeSavedWorkout}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-lime-400 px-4 py-2 text-sm font-extrabold text-slate-950"
            >
              <Play className="h-4 w-4" /> Resume workout
            </button>
            <button
              type="button"
              onClick={discardSavedWorkout}
              className="min-h-[44px] rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {/* Recommended Quick Start */}
      <div className="rounded-3xl border border-blue-500/30 bg-gradient-to-br from-blue-600/15 to-lime-500/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full bg-blue-500/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-400">
              Recommended Today
            </span>
            <h2 className="mt-2 text-xl font-bold">Personalized {profile.fitnessLevel} Session</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Adapted to your {profile.workoutDurationMin} min • {profile.location} • {profile.availableEquipment.length} equipment types
            </p>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {WARM_UP_GUIDANCE.title}: {WARM_UP_GUIDANCE.general}
            </p>
          </div>
          <button
            type="button"
            onClick={() => startNewWorkout("Auto")}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg hover:bg-blue-500"
          >
            <Play className="h-4 w-4" /> Start Recommended
          </button>
        </div>
      </div>

      {/* Organized Program Categories */}
      {PROGRAM_CATEGORIES.map((group) => (
        <div key={group.category} className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">{group.category}</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {group.programs.map((prog, progIndex) => (
              <div
                key={prog.id}
                className="gmp-stagger flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-500/50 dark:border-slate-800 dark:bg-slate-900"
                style={{ animationDelay: `${progIndex * 60}ms` }}
              >
                <div>
                  <div className="mb-2 flex items-center justify-between text-[11px] font-semibold">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {prog.level}
                    </span>
                    <span className="text-lime-500">{prog.duration}</span>
                  </div>
                  <h4 className="text-base font-bold">{prog.title}</h4>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{prog.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => startNewWorkout(prog.id)}
                  className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600/15 py-2 text-xs font-bold text-blue-500 transition hover:bg-blue-600 hover:text-slate-950"
                >
                  <Play className="h-3.5 w-3.5" /> Start Program
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-4 flex items-center gap-2 text-base font-bold">
          <Flame className="h-5 w-5 text-lime-500" /> Recent Completed Workouts
        </h3>
        {history.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No workouts logged yet. Hit &ldquo;Start Workout&rdquo; above to log your first session!
          </p>
        ) : (
          <div className="space-y-3">
            {history.slice(0, 5).map((h) => (
              <div
                key={h.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-500">
                    <Dumbbell className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold">{h.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {h.date} • {h.totalSets} sets • {h.totalVolumeKg} kg volume
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-lime-500/15 px-3 py-1 text-xs font-semibold text-lime-500">
                  {formatTime(h.durationSeconds)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
