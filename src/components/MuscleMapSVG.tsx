"use client";

import React, { useState } from "react";
import { MuscleGroup } from "@/types";
import { MUSCLE_LABELS } from "@/data/exercises";

interface MuscleMapSVGProps {
  primaryMuscles?: MuscleGroup[];
  secondaryMuscles?: MuscleGroup[];
  selectedMuscle?: MuscleGroup | null;
  onSelectMuscle?: (muscle: MuscleGroup) => void;
  interactive?: boolean;
}

export function MuscleMapSVG({
  primaryMuscles = [],
  secondaryMuscles = [],
  selectedMuscle = null,
  onSelectMuscle,
  interactive = true,
}: MuscleMapSVGProps) {
  const [view, setView] = useState<"front" | "rear">("front");

  const getFill = (muscles: MuscleGroup[]) => {
    if (selectedMuscle && muscles.includes(selectedMuscle)) return "#3B82F6";
    if (muscles.some((m) => primaryMuscles.includes(m))) return "#3B82F6";
    if (muscles.some((m) => secondaryMuscles.includes(m))) return "#84CC16";
    return "rgba(148, 163, 184, 0.28)";
  };

  const handleClick = (muscle: MuscleGroup) => {
    if (interactive && onSelectMuscle) {
      onSelectMuscle(muscle);
    }
  };

  const clickableClass = interactive ? "cursor-pointer transition-opacity hover:opacity-85" : "";

  return (
    <div className="flex flex-col items-center">
      <div className="mb-3 flex items-center gap-2 rounded-full bg-slate-200/70 p-1 dark:bg-slate-800/80">
        <button
          type="button"
          onClick={() => setView("front")}
          className={`rounded-full px-4 py-1 text-xs font-semibold transition ${
            view === "front"
              ? "bg-blue-600 text-slate-950 shadow"
              : "text-slate-600 dark:text-slate-300"
          }`}
        >
          Front View
        </button>
        <button
          type="button"
          onClick={() => setView("rear")}
          className={`rounded-full px-4 py-1 text-xs font-semibold transition ${
            view === "rear"
              ? "bg-blue-600 text-slate-950 shadow"
              : "text-slate-600 dark:text-slate-300"
          }`}
        >
          Rear View
        </button>
      </div>

      <svg viewBox="0 0 220 380" className="h-72 w-auto select-none">
        {/* Head & Neck */}
        <circle cx="110" cy="34" r="18" fill="rgba(148, 163, 184, 0.25)" />
        <rect x="102" y="52" width="16" height="12" rx="4" fill="rgba(148, 163, 184, 0.25)" />

        {view === "front" ? (
          <g>
            {/* Shoulders / Front & Side Delts */}
            <ellipse
              cx="66"
              cy="80"
              rx="15"
              ry="13"
              fill={getFill(["shoulders", "front_delts", "side_delts"])}
              className={clickableClass}
              onClick={() => handleClick("shoulders")}
            />
            <ellipse
              cx="154"
              cy="80"
              rx="15"
              ry="13"
              fill={getFill(["shoulders", "front_delts", "side_delts"])}
              className={clickableClass}
              onClick={() => handleClick("shoulders")}
            />

            {/* Chest (Upper & Lower) */}
            <path
              d="M78 72 Q110 66 142 72 L138 106 Q110 112 82 106 Z"
              fill={getFill(["chest", "upper_chest", "lower_chest"])}
              className={clickableClass}
              onClick={() => handleClick("chest")}
            />

            {/* Biceps */}
            <rect
              x="48"
              y="95"
              width="16"
              height="42"
              rx="8"
              fill={getFill(["biceps"])}
              className={clickableClass}
              onClick={() => handleClick("biceps")}
            />
            <rect
              x="156"
              y="95"
              width="16"
              height="42"
              rx="8"
              fill={getFill(["biceps"])}
              className={clickableClass}
              onClick={() => handleClick("biceps")}
            />

            {/* Forearms */}
            <rect
              x="44"
              y="140"
              width="14"
              height="44"
              rx="7"
              fill={getFill(["forearms"])}
              className={clickableClass}
              onClick={() => handleClick("forearms")}
            />
            <rect
              x="162"
              y="140"
              width="14"
              height="44"
              rx="7"
              fill={getFill(["forearms"])}
              className={clickableClass}
              onClick={() => handleClick("forearms")}
            />

            {/* Abs */}
            <rect
              x="92"
              y="112"
              width="36"
              height="68"
              rx="8"
              fill={getFill(["abs"])}
              className={clickableClass}
              onClick={() => handleClick("abs")}
            />

            {/* Obliques */}
            <rect
              x="76"
              y="116"
              width="13"
              height="58"
              rx="6"
              fill={getFill(["obliques"])}
              className={clickableClass}
              onClick={() => handleClick("obliques")}
            />
            <rect
              x="131"
              y="116"
              width="13"
              height="58"
              rx="6"
              fill={getFill(["obliques"])}
              className={clickableClass}
              onClick={() => handleClick("obliques")}
            />

            {/* Quadriceps */}
            <rect
              x="76"
              y="192"
              width="28"
              height="78"
              rx="12"
              fill={getFill(["quadriceps"])}
              className={clickableClass}
              onClick={() => handleClick("quadriceps")}
            />
            <rect
              x="116"
              y="192"
              width="28"
              height="78"
              rx="12"
              fill={getFill(["quadriceps"])}
              className={clickableClass}
              onClick={() => handleClick("quadriceps")}
            />

            {/* Calves (Front) */}
            <rect
              x="80"
              y="278"
              width="20"
              height="64"
              rx="9"
              fill={getFill(["calves"])}
              className={clickableClass}
              onClick={() => handleClick("calves")}
            />
            <rect
              x="120"
              y="278"
              width="20"
              height="64"
              rx="9"
              fill={getFill(["calves"])}
              className={clickableClass}
              onClick={() => handleClick("calves")}
            />
          </g>
        ) : (
          <g>
            {/* Traps */}
            <path
              d="M84 64 L110 58 L136 64 L126 90 L94 90 Z"
              fill={getFill(["traps"])}
              className={clickableClass}
              onClick={() => handleClick("traps")}
            />

            {/* Rear Delts */}
            <ellipse
              cx="66"
              cy="80"
              rx="15"
              ry="13"
              fill={getFill(["rear_delts", "shoulders"])}
              className={clickableClass}
              onClick={() => handleClick("rear_delts")}
            />
            <ellipse
              cx="154"
              cy="80"
              rx="15"
              ry="13"
              fill={getFill(["rear_delts", "shoulders"])}
              className={clickableClass}
              onClick={() => handleClick("rear_delts")}
            />

            {/* Lats / Back */}
            <path
              d="M76 88 L144 88 L132 152 L88 152 Z"
              fill={getFill(["lats", "back"])}
              className={clickableClass}
              onClick={() => handleClick("lats")}
            />

            {/* Triceps */}
            <rect
              x="48"
              y="95"
              width="16"
              height="42"
              rx="8"
              fill={getFill(["triceps"])}
              className={clickableClass}
              onClick={() => handleClick("triceps")}
            />
            <rect
              x="156"
              y="95"
              width="16"
              height="42"
              rx="8"
              fill={getFill(["triceps"])}
              className={clickableClass}
              onClick={() => handleClick("triceps")}
            />

            {/* Glutes */}
            <rect
              x="76"
              y="162"
              width="32"
              height="34"
              rx="14"
              fill={getFill(["glutes"])}
              className={clickableClass}
              onClick={() => handleClick("glutes")}
            />
            <rect
              x="112"
              y="162"
              width="32"
              height="34"
              rx="14"
              fill={getFill(["glutes"])}
              className={clickableClass}
              onClick={() => handleClick("glutes")}
            />

            {/* Hamstrings */}
            <rect
              x="76"
              y="202"
              width="28"
              height="70"
              rx="12"
              fill={getFill(["hamstrings"])}
              className={clickableClass}
              onClick={() => handleClick("hamstrings")}
            />
            <rect
              x="116"
              y="202"
              width="28"
              height="70"
              rx="12"
              fill={getFill(["hamstrings"])}
              className={clickableClass}
              onClick={() => handleClick("hamstrings")}
            />

            {/* Calves (Rear) */}
            <rect
              x="80"
              y="280"
              width="20"
              height="62"
              rx="9"
              fill={getFill(["calves"])}
              className={clickableClass}
              onClick={() => handleClick("calves")}
            />
            <rect
              x="120"
              y="280"
              width="20"
              height="62"
              rx="9"
              fill={getFill(["calves"])}
              className={clickableClass}
              onClick={() => handleClick("calves")}
            />
          </g>
        )}
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
          Primary{selectedMuscle ? ` (${MUSCLE_LABELS[selectedMuscle] || selectedMuscle})` : ""}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-lime-500" />
          Secondary
        </span>
      </div>
    </div>
  );
}
