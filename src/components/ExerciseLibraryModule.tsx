"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { EQUIPMENT_LABELS, EXERCISES, MUSCLE_LABELS } from "@/data/exercises";
import { Exercise, MuscleGroup } from "@/types";
import { MuscleMapSVG } from "./MuscleMapSVG";
import { ExerciseAnimationPlayer } from "./ExerciseAnimationPlayer";
import { getExerciseMedia } from "@/data/exerciseMedia";
import { AlertTriangle, Check, Search, X } from "lucide-react";

interface ExerciseLibraryModuleProps {
  initialMode?: "library" | "muscles";
}

export function ExerciseLibraryModule({ initialMode = "library" }: ExerciseLibraryModuleProps) {
  const [search, setSearch] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | null>(null);
  const [equipmentFilter, setEquipmentFilter] = useState<string>("all");
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(null);
  const [muscleSync, setMuscleSync] = useState<{ intensity: number; phaseLabel: string }>({ intensity: 0, phaseLabel: "" });

  // Detail modal: Escape closes, page scroll locks behind it.
  useEffect(() => {
    if (!activeExercise) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveExercise(null);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeExercise]);

  const filtered = useMemo(() => {
    return EXERCISES.filter((ex) => {
      const matchesSearch =
        ex.name.toLowerCase().includes(search.toLowerCase()) ||
        ex.category.toLowerCase().includes(search.toLowerCase());
      const matchesMuscle =
        !selectedMuscle ||
        ex.primaryMuscles.includes(selectedMuscle) ||
        ex.secondaryMuscles.includes(selectedMuscle);
      const matchesEquip =
        equipmentFilter === "all" || ex.equipment.includes(equipmentFilter as never);
      return matchesSearch && matchesMuscle && matchesEquip;
    });
  }, [search, selectedMuscle, equipmentFilter]);

  return (
    <div className="space-y-6">
      {initialMode === "muscles" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold">Interactive Muscle Explorer</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tap any muscle group on the front or rear body to filter targeted exercises.
              </p>
            </div>
            {selectedMuscle && (
              <button
                type="button"
                onClick={() => setSelectedMuscle(null)}
                className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-500"
              >
                Clear: {MUSCLE_LABELS[selectedMuscle] || selectedMuscle} ✕
              </button>
            )}
          </div>
          <MuscleMapSVG
            selectedMuscle={selectedMuscle}
            onSelectMuscle={(m) => setSelectedMuscle((prev) => (prev === m ? null : m))}
            interactive
          />
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search exercises..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-transparent py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700"
          />
        </div>
        <select
          value={equipmentFilter}
          onChange={(e) => setEquipmentFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
        >
          <option value="all">All Equipment</option>
          <option value="bodyweight">Bodyweight</option>
          <option value="dumbbells">Dumbbells</option>
          <option value="barbell">Barbell</option>
          <option value="cables">Cables</option>
          <option value="machines">Machines</option>
          <option value="pull_up_bar">Pull-Up Bar</option>
        </select>
      </div>

      {/* Exercise Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((ex, exIndex) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => setActiveExercise(ex)}
            className="gmp-stagger flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-blue-500/60 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            style={{ animationDelay: `${Math.min(exIndex, 15) * 45}ms` }}
          >
            <div>
              {getExerciseMedia(ex.id) ? (
                <div className="group relative mb-3 overflow-hidden rounded-xl bg-[#d9f1fd]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getExerciseMedia(ex.id)!.start}
                    alt={`${ex.name} start position`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-contain"
                  />
                  {getExerciseMedia(ex.id)!.peak && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getExerciseMedia(ex.id)!.peak}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className="absolute inset-0 aspect-[4/3] w-full object-contain opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    />
                  )}
                </div>
              ) : (
                <div className="mb-3 flex aspect-[4/3] w-full items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-lime-400">
                  <span className="text-2xl font-black">{ex.name.slice(0, 1)}</span>
                </div>
              )}
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-blue-500">
                  {ex.difficulty}
                </span>
                <span className="text-[11px] uppercase tracking-wider text-slate-400">
                  {ex.category}
                </span>
              </div>
              <h3 className="text-base font-bold">{ex.name}</h3>
              <p className="mt-1.5">
                <span className="rounded-full bg-[var(--muscle-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--muscle-text)]">
                  {ex.primaryMuscles.map((m) => MUSCLE_LABELS[m] || m).join(", ")}
                </span>
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {ex.equipment.map((eq) => (
                <span key={eq} className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {EQUIPMENT_LABELS[eq] || eq.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>

      <p className="text-center text-[11px] text-slate-400">
        Exercise data by <a href="https://repdb.co" target="_blank" rel="nofollow noopener noreferrer" className="underline">RepDB (repdb.co)</a>
      </p>

      {/* Exercise Detail Modal */}
      {activeExercise &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="gmp-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={activeExercise.name}
            onClick={() => setActiveExercise(null)}
          >
            <div
              className="gmp-modal-card max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-semibold capitalize text-blue-500">
                  {activeExercise.difficulty} • {activeExercise.category}
                </span>
                <h2 className="mt-1 text-2xl font-bold">{activeExercise.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveExercise(null)}
                className="rounded-full bg-slate-100 p-2 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {activeExercise.requiresSupervision && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-500">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Recommended: Learn with a qualified coach or spotter before loading heavy weight.</span>
              </div>
            )}

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <ExerciseAnimationPlayer exerciseId={activeExercise.id} motionType={activeExercise.motionType} name={activeExercise.name} primaryMusclesLabel={activeExercise.primaryMuscles.map((m) => MUSCLE_LABELS[m] || m).join(", ")} onPhase={(intensity, phaseLabel) => setMuscleSync({ intensity, phaseLabel })} />
                <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                  <MuscleMapSVG
                    primaryMuscles={activeExercise.primaryMuscles}
                    secondaryMuscles={activeExercise.secondaryMuscles}
                    interactive={false}
                    intensity={muscleSync.intensity}
                    phaseLabel={muscleSync.phaseLabel}
                    exerciseName={activeExercise.name}
                  />
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <h4 className="font-semibold text-lime-600 dark:text-lime-400">Starting Position</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{activeExercise.startingPosition}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-lime-600 dark:text-lime-400">Step-by-Step Execution</h4>
                  <ol className="list-inside list-decimal space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    {activeExercise.steps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                </div>
                <div>
                  <h4 className="font-semibold text-lime-500">Posture & Breathing</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    <strong>Posture:</strong> {activeExercise.posture}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    <strong>Breathing:</strong> {activeExercise.breathing}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-amber-500">Common Mistakes</h4>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    {activeExercise.commonMistakes.map((m, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" /> {m}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-slate-100 p-3 text-xs dark:bg-slate-800">
                  <p><strong>Sets & Reps:</strong> {activeExercise.setsRepsGuidance}</p>
                  <p className="mt-1"><strong>Progression:</strong> {activeExercise.progression}</p>
                  <p className="mt-1"><strong>Regression:</strong> {activeExercise.regression}</p>
                  <p className="mt-1"><strong>Safety:</strong> {activeExercise.safetyInstructions}</p>
                </div>
              </div>
            </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
