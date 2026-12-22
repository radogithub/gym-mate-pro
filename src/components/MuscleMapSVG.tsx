"use client";

import React from "react";
import { MuscleGroup } from "@/types";
import { MUSCLE_LABELS } from "@/data/exercises";

interface MuscleMapSVGProps {
  primaryMuscles?: MuscleGroup[];
  secondaryMuscles?: MuscleGroup[];
  selectedMuscle?: MuscleGroup | null;
  onSelectMuscle?: (muscle: MuscleGroup) => void;
  interactive?: boolean;
  /** 0..1 contraction intensity, synced to the animation player's phase. */
  intensity?: number;
  /** Current animation phase label, e.g. "Drive up". */
  phaseLabel?: string;
  exerciseName?: string;
}

const CORAL = "var(--muscle-primary)";
const AMBER = "var(--muscle-secondary)";
const BASE = "#93A5B4";

/**
 * Modern front/back muscle-impact view. Primary and secondary muscles use theme-aware highlight colours, intensifying in sync with the exercise animation phase
 * above it (shared intensity), so the two read as one unit.
 * Replaces the old blue/lime blocky mannequin.
 */
export function MuscleMapSVG({
  primaryMuscles = [],
  secondaryMuscles = [],
  selectedMuscle = null,
  onSelectMuscle,
  interactive = true,
  intensity = 0.75,
  phaseLabel,
  exerciseName,
}: MuscleMapSVGProps) {
  const level = Math.min(1, Math.max(0, intensity));

  const zoneStyle = (muscles: MuscleGroup[]): React.CSSProperties => {
    if (selectedMuscle && muscles.includes(selectedMuscle)) {
      return { fill: CORAL, opacity: 1, stroke: "#F7FAF5", strokeWidth: 1.5, transition: "opacity 120ms linear" };
    }
    if (muscles.some((m) => primaryMuscles.includes(m))) {
      return { fill: CORAL, opacity: 0.45 + 0.55 * level, transition: "opacity 120ms linear" };
    }
    if (muscles.some((m) => secondaryMuscles.includes(m))) {
      return { fill: AMBER, opacity: 0.35 + 0.45 * level, transition: "opacity 120ms linear" };
    }
    return { fill: BASE, opacity: 0.32 };
  };

  const click = (muscle: MuscleGroup) => {
    if (interactive && onSelectMuscle) onSelectMuscle(muscle);
  };
  const cls = interactive ? "cursor-pointer hover:opacity-90" : "";

  /** One smooth body figure centred at cx; zones drawn over the silhouette. */
  const figure = (cx: number, view: "front" | "back") => (
    <g>
      {/* Silhouette: head, tapered torso, tapered limbs */}
      <circle cx={cx} cy={30} r={15} fill={BASE} opacity={0.45} />
      <path
        d={`M ${cx - 30} 58 Q ${cx} 48 ${cx + 30} 58 L ${cx + 24} 118 Q ${cx + 20} 150 ${cx + 16} 168 L ${cx - 16} 168 Q ${cx - 20} 150 ${cx - 24} 118 Z`}
        fill={BASE}
        opacity={0.3}
      />
      <path d={`M ${cx - 30} 66 Q ${cx - 44} 96 ${cx - 42} 140`} stroke={BASE} strokeWidth={15} strokeLinecap="round" fill="none" opacity={0.3} />
      <path d={`M ${cx + 30} 66 Q ${cx + 44} 96 ${cx + 42} 140`} stroke={BASE} strokeWidth={15} strokeLinecap="round" fill="none" opacity={0.3} />
      <path d={`M ${cx - 15} 168 Q ${cx - 18} 226 ${cx - 16} 272 Q ${cx - 15} 306 ${cx - 14} 330`} stroke={BASE} strokeWidth={19} strokeLinecap="round" fill="none" opacity={0.3} />
      <path d={`M ${cx + 15} 168 Q ${cx + 18} 226 ${cx + 16} 272 Q ${cx + 15} 306 ${cx + 14} 330`} stroke={BASE} strokeWidth={19} strokeLinecap="round" fill="none" opacity={0.3} />

      {view === "front" ? (
        <g>
          <ellipse cx={cx - 29} cy={68} rx={13} ry={11} style={zoneStyle(["shoulders", "front_delts", "side_delts"])} className={cls} onClick={() => click("shoulders")} />
          <ellipse cx={cx + 29} cy={68} rx={13} ry={11} style={zoneStyle(["shoulders", "front_delts", "side_delts"])} className={cls} onClick={() => click("shoulders")} />
          <path d={`M ${cx - 24} 66 Q ${cx - 4} 60 ${cx - 1} 72 Q ${cx - 2} 92 ${cx - 12} 96 Q ${cx - 24} 94 ${cx - 25} 80 Z`} style={zoneStyle(["chest", "upper_chest", "lower_chest"])} className={cls} onClick={() => click("chest")} />
          <path d={`M ${cx + 24} 66 Q ${cx + 4} 60 ${cx + 1} 72 Q ${cx + 2} 92 ${cx + 12} 96 Q ${cx + 24} 94 ${cx + 25} 80 Z`} style={zoneStyle(["chest", "upper_chest", "lower_chest"])} className={cls} onClick={() => click("chest")} />
          <ellipse cx={cx - 38} cy={102} rx={8} ry={19} transform={`rotate(8 ${cx - 38} 102)`} style={zoneStyle(["biceps"])} className={cls} onClick={() => click("biceps")} />
          <ellipse cx={cx + 38} cy={102} rx={8} ry={19} transform={`rotate(-8 ${cx + 38} 102)`} style={zoneStyle(["biceps"])} className={cls} onClick={() => click("biceps")} />
          <ellipse cx={cx - 42} cy={138} rx={7} ry={18} style={zoneStyle(["forearms"])} className={cls} onClick={() => click("forearms")} />
          <ellipse cx={cx + 42} cy={138} rx={7} ry={18} style={zoneStyle(["forearms"])} className={cls} onClick={() => click("forearms")} />
          <rect x={cx - 13} y={100} width={26} height={56} rx={10} style={zoneStyle(["abs"])} className={cls} onClick={() => click("abs")} />
          <ellipse cx={cx - 19} cy={128} rx={6} ry={24} style={zoneStyle(["obliques"])} className={cls} onClick={() => click("obliques")} />
          <ellipse cx={cx + 19} cy={128} rx={6} ry={24} style={zoneStyle(["obliques"])} className={cls} onClick={() => click("obliques")} />
          <ellipse cx={cx - 15} cy={206} rx={12} ry={36} style={zoneStyle(["quadriceps"])} className={cls} onClick={() => click("quadriceps")} />
          <ellipse cx={cx + 15} cy={206} rx={12} ry={36} style={zoneStyle(["quadriceps"])} className={cls} onClick={() => click("quadriceps")} />
          <ellipse cx={cx - 14} cy={292} rx={8} ry={28} style={zoneStyle(["calves"])} className={cls} onClick={() => click("calves")} />
          <ellipse cx={cx + 14} cy={292} rx={8} ry={28} style={zoneStyle(["calves"])} className={cls} onClick={() => click("calves")} />
        </g>
      ) : (
        <g>
          <path d={`M ${cx - 22} 56 Q ${cx} 50 ${cx + 22} 56 L ${cx + 12} 84 Q ${cx} 90 ${cx - 12} 84 Z`} style={zoneStyle(["traps"])} className={cls} onClick={() => click("traps")} />
          <ellipse cx={cx - 29} cy={68} rx={13} ry={11} style={zoneStyle(["rear_delts", "shoulders"])} className={cls} onClick={() => click("rear_delts")} />
          <ellipse cx={cx + 29} cy={68} rx={13} ry={11} style={zoneStyle(["rear_delts", "shoulders"])} className={cls} onClick={() => click("rear_delts")} />
          <path d={`M ${cx - 25} 82 Q ${cx - 6} 76 ${cx - 2} 88 L ${cx - 6} 138 Q ${cx - 18} 142 ${cx - 23} 120 Z`} style={zoneStyle(["lats", "back"])} className={cls} onClick={() => click("lats")} />
          <path d={`M ${cx + 25} 82 Q ${cx + 6} 76 ${cx + 2} 88 L ${cx + 6} 138 Q ${cx + 18} 142 ${cx + 23} 120 Z`} style={zoneStyle(["lats", "back"])} className={cls} onClick={() => click("lats")} />
          <ellipse cx={cx - 38} cy={102} rx={8} ry={19} transform={`rotate(8 ${cx - 38} 102)`} style={zoneStyle(["triceps"])} className={cls} onClick={() => click("triceps")} />
          <ellipse cx={cx + 38} cy={102} rx={8} ry={19} transform={`rotate(-8 ${cx + 38} 102)`} style={zoneStyle(["triceps"])} className={cls} onClick={() => click("triceps")} />
          <ellipse cx={cx - 42} cy={138} rx={7} ry={18} style={zoneStyle(["forearms"])} className={cls} onClick={() => click("forearms")} />
          <ellipse cx={cx + 42} cy={138} rx={7} ry={18} style={zoneStyle(["forearms"])} className={cls} onClick={() => click("forearms")} />
          <ellipse cx={cx - 14} cy={170} rx={14} ry={16} style={zoneStyle(["glutes"])} className={cls} onClick={() => click("glutes")} />
          <ellipse cx={cx + 14} cy={170} rx={14} ry={16} style={zoneStyle(["glutes"])} className={cls} onClick={() => click("glutes")} />
          <ellipse cx={cx - 15} cy={220} rx={11} ry={32} style={zoneStyle(["hamstrings"])} className={cls} onClick={() => click("hamstrings")} />
          <ellipse cx={cx + 15} cy={220} rx={11} ry={32} style={zoneStyle(["hamstrings"])} className={cls} onClick={() => click("hamstrings")} />
          <ellipse cx={cx - 14} cy={292} rx={9} ry={28} style={zoneStyle(["calves"])} className={cls} onClick={() => click("calves")} />
          <ellipse cx={cx + 14} cy={292} rx={9} ry={28} style={zoneStyle(["calves"])} className={cls} onClick={() => click("calves")} />
        </g>
      )}
      <text x={cx} y={354} textAnchor="middle" fontSize={11} fontWeight={700} fill="currentColor" opacity={0.65}>
        {view === "front" ? "FRONT" : "BACK"}
      </text>
    </g>
  );

  const chips = (
    muscles: MuscleGroup[],
    colour: string,
    softColour: string,
    label: string
  ) =>
    muscles.length > 0 && (
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: colour }}>
          {label}
        </span>
        {muscles.map((m) => (
          <span
            key={m}
            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
            style={{ backgroundColor: softColour, color: colour, opacity: 0.65 + 0.35 * level, transition: "opacity 120ms linear" }}
          >
            {MUSCLE_LABELS[m] || m}
          </span>
        ))}
      </div>
    );

  return (
    <div className="flex flex-col items-center" data-muscle-impact="synced">
      <div className="mb-1 flex w-full flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-extrabold">
          Muscles working{exerciseName ? <span className="font-semibold opacity-70"> · {exerciseName}</span> : null}
        </p>
        {phaseLabel && (
          <span className="rounded-full bg-[var(--muscle-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--muscle-text)]">
            {phaseLabel}
          </span>
        )}
      </div>

      <svg viewBox="0 0 320 362" className="h-64 w-auto max-w-full select-none" role="img" aria-label="Muscle impact diagram, front and back">
        {figure(82, "front")}
        {figure(238, "back")}
      </svg>

      {/* Contraction meter, driven by the same phase as the animation */}
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" aria-hidden="true">
        <div
          className="h-full rounded-full"
          style={{ width: `${Math.round(level * 100)}%`, backgroundColor: CORAL, transition: "width 120ms linear" }}
        />
      </div>

      <div className="mt-3 flex w-full flex-col gap-2">
        {chips(primaryMuscles, "var(--muscle-text)", "var(--muscle-soft)", "Primary")}
        {chips(secondaryMuscles, "var(--muscle-secondary-text)", "var(--muscle-secondary-soft)", "Secondary")}
        {selectedMuscle && primaryMuscles.length === 0 && (
          <p className="text-center text-xs font-semibold">
            Selected: {MUSCLE_LABELS[selectedMuscle] || selectedMuscle}
          </p>
        )}
      </div>
    </div>
  );
}
