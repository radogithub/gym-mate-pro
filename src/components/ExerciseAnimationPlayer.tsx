"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { getExerciseMedia } from "@/data/exerciseMedia";
import { Dumbbell, Pause, Play } from "lucide-react";

interface Phase {
  label: string;
  seconds: number;
  cue: string;
}

const PHASES_BY_MOTION: Record<string, Phase[]> = {
  push: [
    { label: "Lower", seconds: 3, cue: "Control the descent" },
    { label: "Hold", seconds: 1, cue: "Brief pause, stay tight" },
    { label: "Drive up", seconds: 1, cue: "Press with intent" },
  ],
  pull: [
    { label: "Pull", seconds: 1, cue: "Drive elbows back" },
    { label: "Squeeze", seconds: 1, cue: "Peak contraction" },
    { label: "Return", seconds: 3, cue: "Slow, full stretch" },
  ],
  squat: [
    { label: "Lower", seconds: 3, cue: "Hips down, chest up" },
    { label: "Bottom", seconds: 1, cue: "Feet flat, brace" },
    { label: "Drive up", seconds: 1, cue: "Push the floor away" },
  ],
  hinge: [
    { label: "Hinge", seconds: 3, cue: "Hips back, flat back" },
    { label: "Stretch", seconds: 1, cue: "Feel the hamstrings" },
    { label: "Stand tall", seconds: 1, cue: "Squeeze glutes" },
  ],
  core: [{ label: "Hold", seconds: 5, cue: "Brace and breathe" }],
  cardio: [
    { label: "Move", seconds: 1, cue: "Steady rhythm" },
    { label: "Return", seconds: 1, cue: "Land soft" },
  ],
  mobility: [
    { label: "Move in", seconds: 3, cue: "Pain-free range" },
    { label: "Hold", seconds: 2, cue: "Breathe and relax" },
    { label: "Return", seconds: 2, cue: "Slow and controlled" },
  ],
};

interface ExerciseAnimationPlayerProps {
  exerciseId: string;
  name: string;
  motionType: string;
  primaryMusclesLabel?: string;
  /** Reports contraction intensity (0..1) + phase so the muscle view below stays in sync. */
  onPhase?: (intensity: number, phaseLabel: string) => void;
}

/**
 * Tempo-timed start -> peak crossfade player using free RepDB illustrations.
 * Replaces the old stick-figure demo. Exercises without media get a clean
 * designed panel (never a stick figure).
 */
export function ExerciseAnimationPlayer({
  exerciseId,
  name,
  motionType,
  primaryMusclesLabel,
  onPhase,
}: ExerciseAnimationPlayerProps) {
  const media = getExerciseMedia(exerciseId);
  const phases = useMemo(
    () => PHASES_BY_MOTION[motionType] ?? PHASES_BY_MOTION.push,
    [motionType]
  );
  const cycleSeconds = phases.reduce((sum, p) => sum + p.seconds, 0);
  const tempoLabel = phases.map((p) => p.seconds).join("-");

  const [reducedMotion, setReducedMotion] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [elapsed, setElapsed] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setPlaying(false);
    };
    apply();
    mq.addEventListener?.("change", apply);
    return () => mq.removeEventListener?.("change", apply);
  }, []);

  useEffect(() => {
    if (!playing || reducedMotion) {
      lastRef.current = null;
      return;
    }
    const tick = (now: number) => {
      if (lastRef.current != null) {
        const dt = ((now - lastRef.current) / 1000) * speed;
        setElapsed((e) => (e + dt) % cycleSeconds);
      }
      lastRef.current = now;
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastRef.current = null;
    };
  }, [playing, reducedMotion, speed, cycleSeconds]);

  // Which phase are we in, and how far through it (0..1)?
  let phaseIndex = 0;
  let phaseProgress = 0;
  {
    let acc = 0;
    for (let i = 0; i < phases.length; i++) {
      if (elapsed < acc + phases[i].seconds || i === phases.length - 1) {
        phaseIndex = i;
        phaseProgress = Math.min(1, Math.max(0, (elapsed - acc) / phases[i].seconds));
        break;
      }
      acc += phases[i].seconds;
    }
  }
  const phase = phases[phaseIndex];

  // Peak-pose opacity: ease in during phase 1, hold, ease out in last phase.
  const ease = (x: number) => x * x * (3 - 2 * x);
  let peakOpacity = 0;
  if (phases.length === 1) peakOpacity = 1;
  else if (phaseIndex === 0) peakOpacity = ease(phaseProgress);
  else if (phaseIndex === phases.length - 1) peakOpacity = 1 - ease(phaseProgress);
  else peakOpacity = 1;

  const reportedRef = useRef("");
  useEffect(() => {
    const key = `${Math.round(peakOpacity * 20)}:${phase.label}`;
    if (onPhase && reportedRef.current !== key) {
      reportedRef.current = key;
      onPhase(peakOpacity, phase.label);
    }
  }, [onPhase, peakOpacity, phase.label]);

  const jumpToPose = (pose: "start" | "peak") => {
    setPlaying(false);
    if (pose === "start") setElapsed(0);
    else setElapsed(phases[0].seconds + 0.01); // just inside the hold phase
  };

  if (!media) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-lime-400/15 text-lime-400">
          <Dumbbell className="h-7 w-7" />
        </div>
        <p className="text-sm font-bold">{name}</p>
        {primaryMusclesLabel && (
          <span className="rounded-full bg-[var(--muscle-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--muscle-text)]">
            {primaryMusclesLabel}
          </span>
        )}
        <p className="max-w-[260px] text-xs text-slate-400">
          Follow the step-by-step instructions below. Form guide illustration coming soon.
        </p>
        <span className="rounded-full border border-[var(--border-color)] px-2.5 py-0.5 text-[11px] font-semibold text-slate-400">
          Tempo {tempoLabel}
        </span>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[#d9f1fd]">
      <div className="relative aspect-[4/3] w-full">
        {reducedMotion && media.peak ? (
          <div className="grid h-full grid-cols-2">
            <figure className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={media.start} alt={`${name} start position`} className="h-full w-full object-contain" />
              <figcaption className="absolute bottom-2 left-2 rounded-full bg-slate-950/80 px-2 py-0.5 text-[10px] font-bold text-white">Start</figcaption>
            </figure>
            <figure className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={media.peak} alt={`${name} peak position`} className="h-full w-full object-contain" />
              <figcaption className="absolute bottom-2 left-2 rounded-full bg-slate-950/80 px-2 py-0.5 text-[10px] font-bold text-white">Peak</figcaption>
            </figure>
          </div>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={media.start}
              alt={`${name} start position`}
              className="absolute inset-0 h-full w-full object-contain"
            />
            {media.peak && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={media.peak}
                alt={`${name} peak position`}
                className="absolute inset-0 h-full w-full object-contain"
                style={{ opacity: peakOpacity }}
              />
            )}
          </>
        )}

        <span className="absolute left-3 top-3 rounded-full bg-slate-950/85 px-3 py-1 text-[11px] font-bold text-lime-400">
          {phase.label} · {phase.cue}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-slate-950/85 px-2.5 py-1 text-[11px] font-semibold text-white">
          Tempo {tempoLabel}
        </span>
      </div>

      {/* Phase track */}
      <div className="flex gap-1 bg-slate-950 px-3 pt-3" aria-hidden="true">
        {phases.map((p, i) => (
          <div key={p.label} className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-lime-400"
              style={{
                width: i < phaseIndex ? "100%" : i === phaseIndex ? `${phaseProgress * 100}%` : "0%",
              }}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 bg-slate-950 px-3 py-3">
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-lime-400 px-4 py-2 text-xs font-extrabold text-slate-950"
          aria-label={playing ? "Pause animation" : "Play animation"}
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {playing ? "Pause" : "Play"}
        </button>
        <button
          type="button"
          onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
          className="min-h-[44px] rounded-xl border border-slate-700 px-3 py-2 text-xs font-bold text-white"
          aria-label="Toggle animation speed"
        >
          {speed}× speed
        </button>
        {media.peak && (
          <>
            <button
              type="button"
              onClick={() => jumpToPose("start")}
              className="min-h-[44px] rounded-xl border border-slate-700 px-3 py-2 text-xs font-bold text-white"
            >
              Start pose
            </button>
            <button
              type="button"
              onClick={() => jumpToPose("peak")}
              className="min-h-[44px] rounded-xl border border-slate-700 px-3 py-2 text-xs font-bold text-white"
            >
              Peak pose
            </button>
          </>
        )}
      </div>
    </div>
  );
}
