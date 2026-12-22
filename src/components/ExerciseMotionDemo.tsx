"use client";

import React, { useState } from "react";
import type { Exercise } from "@/types";
import { Pause, Play } from "lucide-react";

interface ExerciseMotionDemoProps {
  exerciseId?: string;
  motionType: Exercise["motionType"];
  name: string;
}

type Variant =
  | "pushup" | "bench" | "incline" | "fly" | "pullup" | "latpull"
  | "row" | "ohp" | "lateral" | "facepull" | "curl" | "tricep"
  | "squat" | "hinge" | "lunge" | "bridge" | "calf" | "plank"
  | "twist" | "jacks" | "stretch";

function variantFor(id: string, motionType: string): Variant {
  if (id === "push-up") return "pushup";
  if (id.includes("incline")) return "incline";
  if (id.includes("bench")) return "bench";
  if (id.includes("fly")) return "fly";
  if (id === "lat-pulldown") return "latpull";
  if (id.includes("pull")) return "pullup";
  if (id.includes("row")) return "row";
  if (id.includes("overhead")) return "ohp";
  if (id.includes("lateral")) return "lateral";
  if (id.includes("face")) return "facepull";
  if (id.includes("curl")) return "curl";
  if (id.includes("tricep") || id.includes("pushdown")) return "tricep";
  if (id.includes("squat")) return "squat";
  if (id.includes("deadlift") || id === "glute-bridge" && false) return "hinge";
  if (id.includes("lunge")) return "lunge";
  if (id.includes("bridge")) return "bridge";
  if (id.includes("calf")) return "calf";
  if (id === "plank") return "plank";
  if (id.includes("twist")) return "twist";
  if (id.includes("jacks")) return "jacks";
  if (id.includes("stretch")) return "stretch";
  switch (motionType) {
    case "push": return "bench";
    case "pull": return "row";
    case "squat": return "squat";
    case "hinge": return "hinge";
    case "core": return "plank";
    case "cardio": return "jacks";
    case "mobility": return "stretch";
    default: return "squat";
  }
}

function Figure({ v }: { v: Variant }) {
  const skin = "url(#bodyGrad)";
  const muscle = "url(#activeMuscle)";
  const limb = "#94a3b8";
  const dark = "#334155";
  const bench = "#475569";

  switch (v) {
    case "pushup":
      return (
        <g className={`fig fig-${v}`}>
          <g className="fig-body">
            {/* legs (one visible, side profile) */}
            <rect x="62" y="86" width="46" height="9" rx="4.5" fill={dark} transform="rotate(-8 62 86)" />
            <rect x="50" y="96" width="16" height="7" rx="3" fill={dark} />
            {/* torso — chest is target */}
            <rect x="104" y="70" width="52" height="15" rx="7" fill={muscle} transform="rotate(-10 104 70)" />
            <circle cx="164" cy="62" r="8.5" fill={skin} />
            {/* arm: shoulder pivots, elbow bends */}
            <g className="fig-arm">
              <rect x="142" y="74" width="9" height="24" rx="4.5" fill={muscle} />
              <g className="fig-arm2">
                <rect x="142" y="96" width="8" height="18" rx="4" fill={muscle} />
                <rect x="138" y="110" width="14" height="6" rx="3" fill={skin} />
              </g>
            </g>
          </g>
        </g>
      );
    case "bench":
    case "incline":
      return (
        <g className={`fig fig-${v}`}>
          {/* bench */}
          <path d={v === "incline" ? "M62 92 L118 70 L196 70" : "M62 92 L196 92"} stroke={bench} strokeWidth="9" strokeLinecap="round" fill="none" />
          <rect x="72" y="92" width="8" height="20" rx="2" fill={dark} />
          <rect x="182" y="92" width="8" height="20" rx="2" fill={dark} />
          <g className="fig-body">
            <circle cx={v === "incline" ? "72" : "74"} cy={v === "incline" ? "62" : "78"} r="8.5" fill={skin} />
            <rect x="84" y={v === "incline" ? "64" : "74"} width={v === "incline" ? "44" : "56"} height="14" rx="7" fill={muscle} transform={v === "incline" ? "rotate(-20 84 64)" : undefined} />
            {/* legs over bench edge, feet planted */}
            <rect x="168" y="80" width="9" height="26" rx="4" fill={dark} />
            <rect x="164" y="104" width="14" height="6" rx="3" fill={dark} />
            <g className="fig-press">
              <rect x="112" y="46" width="10" height="28" rx="5" fill={muscle} />
              <rect x="96" y="38" width="44" height="8" rx="4" fill="#e2e8f0" />
              <rect x="94" y="34" width="7" height="15" rx="2" fill="#3b82f6" />
              <rect x="134" y="34" width="7" height="15" rx="2" fill="#3b82f6" />
            </g>
          </g>
        </g>
      );
    case "fly":
      return (
        <g className={`fig fig-${v}`}>
          <g className="fig-body">
            <circle cx="130" cy="26" r="8.5" fill={skin} />
            <rect x="118" y="34" width="24" height="36" rx="8" fill={muscle} />
            <rect x="120" y="70" width="9" height="36" rx="4" fill={dark} />
            <rect x="132" y="70" width="9" height="36" rx="4" fill={dark} />
            <g className="fig-flyL"><rect x="100" y="44" width="9" height="30" rx="4.5" fill={muscle} transform="rotate(28 104 44)" /></g>
            <g className="fig-flyR"><rect x="152" y="44" width="9" height="30" rx="4.5" fill={muscle} transform="rotate(-28 156 44)" /></g>
          </g>
        </g>
      );
    case "pullup":
    case "latpull":
      return (
        <g className={`fig fig-${v}`}>
          <line x1="70" y1="16" x2="190" y2="16" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
          {v === "latpull" && <line x1="130" y1="16" x2="130" y2="30" stroke="#64748b" strokeWidth="3" />}
          <g className="fig-pull">
            <circle cx="130" cy="34" r="8.5" fill={skin} />
            <path d="M116 46 L144 46 L140 84 L120 84 Z" fill={muscle} />
            <rect x="100" y="18" width="9" height="30" rx="4.5" fill={muscle} transform="rotate(18 104 18)" />
            <rect x="152" y="18" width="9" height="30" rx="4.5" fill={muscle} transform="rotate(-18 156 18)" />
            <rect x="122" y="84" width="8" height="26" rx="4" fill={dark} />
            <rect x="132" y="84" width="8" height="26" rx="4" fill={dark} />
          </g>
        </g>
      );
    case "row":
      return (
        <g className={`fig fig-${v}`}>
          <rect x="122" y="70" width="13" height="40" rx="6" fill={dark} />
          <rect x="118" y="106" width="16" height="6" rx="3" fill={dark} />
          <g className="fig-hinge">
            <circle cx="130" cy="26" r="8.5" fill={skin} />
            <rect x="120" y="34" width="20" height="36" rx="8" fill={muscle} />
            <g className="fig-rowarm">
              <rect x="134" y="44" width="9" height="28" rx="4.5" fill={muscle} />
              <rect x="128" y="68" width="14" height="9" rx="3" fill="#e2e8f0" />
            </g>
          </g>
        </g>
      );
    case "ohp":
      return (
        <g className={`fig fig-${v}`}>
          <g className="fig-body">
            <circle cx="130" cy="26" r="8.5" fill={skin} />
            <rect x="118" y="34" width="24" height="38" rx="8" fill={skin} />
            <rect x="120" y="72" width="9" height="36" rx="4" fill={dark} />
            <rect x="132" y="72" width="9" height="36" rx="4" fill={dark} />
            <g className="fig-pressUp">
              <rect x="104" y="36" width="10" height="26" rx="5" fill={muscle} />
              <rect x="146" y="36" width="10" height="26" rx="5" fill={muscle} />
              <rect x="98" y="30" width="64" height="8" rx="4" fill="#e2e8f0" />
            </g>
          </g>
        </g>
      );
    case "lateral":
      return (
        <g className={`fig fig-${v}`}>
          <g className="fig-body">
            <circle cx="130" cy="26" r="8.5" fill={skin} />
            <rect x="118" y="34" width="24" height="38" rx="8" fill={skin} />
            <rect x="120" y="72" width="9" height="36" rx="4" fill={dark} />
            <rect x="132" y="72" width="9" height="36" rx="4" fill={dark} />
            <g className="fig-latL"><rect x="102" y="42" width="9" height="28" rx="4.5" fill={muscle} /></g>
            <g className="fig-latR"><rect x="150" y="42" width="9" height="28" rx="4.5" fill={muscle} /></g>
          </g>
        </g>
      );
    case "curl":
      return (
        <g className={`fig fig-${v}`}>
          <g className="fig-body">
            <circle cx="130" cy="26" r="8.5" fill={skin} />
            <rect x="118" y="34" width="24" height="38" rx="8" fill={skin} />
            <rect x="120" y="72" width="9" height="36" rx="4" fill={dark} />
            <rect x="132" y="72" width="9" height="36" rx="4" fill={dark} />
            <rect x="106" y="42" width="10" height="26" rx="5" fill={limb} />
            <g className="fig-curlArm">
              <rect x="104" y="64" width="9" height="26" rx="4.5" fill={muscle} />
              <rect x="98" y="86" width="13" height="8" rx="3" fill="#e2e8f0" />
            </g>
          </g>
        </g>
      );
    case "facepull":
      return (
        <g className={`fig fig-${v}`}>
          <line x1="52" y1="48" x2="104" y2="52" stroke="#64748b" strokeWidth="3" />
          <g className="fig-body">
            <circle cx="130" cy="26" r="8.5" fill={skin} />
            <rect x="118" y="34" width="24" height="38" rx="8" fill={muscle} />
            <rect x="120" y="72" width="9" height="36" rx="4" fill={dark} />
            <rect x="132" y="72" width="9" height="36" rx="4" fill={dark} />
            <g className="fig-faceArm"><rect x="104" y="44" width="9" height="26" rx="4.5" fill={muscle} transform="rotate(30 108 44)" /></g>
          </g>
        </g>
      );
    case "tricep":
      return (
        <g className={`fig fig-${v}`}>
          <line x1="130" y1="10" x2="130" y2="34" stroke="#64748b" strokeWidth="3" />
          <g className="fig-body">
            <circle cx="130" cy="26" r="8.5" fill={skin} />
            <rect x="118" y="34" width="24" height="38" rx="8" fill={skin} />
            <rect x="120" y="72" width="9" height="36" rx="4" fill={dark} />
            <rect x="132" y="72" width="9" height="36" rx="4" fill={dark} />
            <g className="fig-triArm">
              <rect x="112" y="40" width="9" height="26" rx="4.5" fill={muscle} />
            </g>
          </g>
        </g>
      );
    case "squat":
      return (
        <g className={`fig fig-${v}`}>
          {/* feet planted */}
          <rect x="112" y="106" width="16" height="6" rx="3" fill={dark} />
          <rect x="134" y="106" width="16" height="6" rx="3" fill={dark} />
          {/* shins vertical */}
          <rect x="116" y="80" width="9" height="28" rx="4" fill={dark} />
          <rect x="136" y="80" width="9" height="28" rx="4" fill={dark} />
          <g className="fig-squatBody">
            {/* thighs */}
            <rect x="112" y="60" width="36" height="12" rx="6" fill={muscle} />
            {/* torso */}
            <rect x="120" y="30" width="22" height="34" rx="8" fill={muscle} />
            <circle cx="131" cy="22" r="8.5" fill={skin} />
            {/* arms forward for balance */}
            <rect x="140" y="40" width="26" height="9" rx="4.5" fill={limb} transform="rotate(12 140 40)" />
          </g>
        </g>
      );
    case "hinge":
      return (
        <g className={`fig fig-${v}`}>
          <rect x="122" y="72" width="13" height="38" rx="6" fill={dark} />
          <rect x="118" y="106" width="16" height="6" rx="3" fill={dark} />
          <g className="fig-hinge">
            <rect x="118" y="38" width="22" height="38" rx="8" fill={muscle} />
            <circle cx="129" cy="30" r="8.5" fill={skin} />
            <rect x="132" y="52" width="9" height="34" rx="4.5" fill={muscle} />
            <rect x="124" y="82" width="16" height="8" rx="3" fill="#e2e8f0" />
          </g>
        </g>
      );
    case "lunge":
      return (
        <g className={`fig fig-${v}`}>
          <g className="fig-lunge">
            <circle cx="130" cy="24" r="8.5" fill={skin} />
            <rect x="120" y="32" width="22" height="34" rx="8" fill={skin} />
            <rect x="104" y="64" width="12" height="24" rx="5" fill={muscle} />
            <rect x="140" y="64" width="12" height="24" rx="5" fill={dark} />
            <rect x="98" y="86" width="16" height="6" rx="3" fill={dark} />
            <rect x="142" y="86" width="16" height="6" rx="3" fill={dark} />
          </g>
        </g>
      );
    case "bridge":
      return (
        <g className={`fig fig-${v}`}>
          <rect x="112" y="92" width="10" height="18" rx="4" fill={dark} />
          <rect x="140" y="92" width="10" height="18" rx="4" fill={dark} />
          <g className="fig-bridge">
            <rect x="108" y="82" width="46" height="13" rx="6" fill={muscle} />
            <circle cx="102" cy="88" r="8" fill={skin} />
          </g>
        </g>
      );
    case "calf":
      return (
        <g className={`fig fig-${v}`}>
          <rect x="104" y="108" width="52" height="4" rx="2" fill={bench} />
          <g className="fig-calfBody">
            <circle cx="130" cy="24" r="8.5" fill={skin} />
            <rect x="118" y="32" width="24" height="36" rx="8" fill={skin} />
            <rect x="120" y="68" width="9" height="30" rx="4" fill={muscle} />
            <rect x="132" y="68" width="9" height="30" rx="4" fill={muscle} />
          </g>
          <rect x="120" y="100" width="9" height="10" rx="3" fill={dark} />
          <rect x="132" y="100" width="9" height="10" rx="3" fill={dark} />
        </g>
      );
    case "plank":
      return (
        <g className={`fig fig-${v}`}>
          <g className="fig-plank">
            <rect x="64" y="84" width="108" height="13" rx="6" fill={muscle} />
            <circle cx="180" cy="78" r="8.5" fill={skin} />
            <rect x="156" y="86" width="9" height="26" rx="4" fill={muscle} />
            <rect x="60" y="94" width="16" height="6" rx="3" fill={dark} />
          </g>
        </g>
      );
    case "twist":
      return (
        <g className={`fig fig-${v}`}>
          <rect x="120" y="68" width="10" height="38" rx="4" fill={dark} />
          <rect x="132" y="68" width="10" height="38" rx="4" fill={dark} />
          <g className="fig-twist">
            <circle cx="130" cy="24" r="8.5" fill={skin} />
            <rect x="118" y="32" width="24" height="36" rx="8" fill={muscle} />
            <rect x="102" y="44" width="56" height="9" rx="4.5" fill={limb} />
            <rect x="96" y="40" width="12" height="16" rx="4" fill="#e2e8f0" />
          </g>
        </g>
      );
    case "jacks":
      return (
        <g className={`fig fig-${v}`}>
          <circle cx="130" cy="24" r="8.5" fill={skin} />
          <rect x="119" y="32" width="22" height="36" rx="8" fill={muscle} />
          <g className="fig-jackL"><rect x="100" y="40" width="9" height="28" rx="4.5" fill={limb} /></g>
          <g className="fig-jackR"><rect x="152" y="40" width="9" height="28" rx="4.5" fill={limb} /></g>
          <g className="fig-jackLegL"><rect x="106" y="68" width="9" height="36" rx="4" fill={dark} /></g>
          <g className="fig-jackLegR"><rect x="146" y="68" width="9" height="36" rx="4" fill={dark} /></g>
        </g>
      );
    case "stretch":
      return (
        <g className={`fig fig-${v}`}>
          <g className="fig-stretch">
            <rect x="64" y="86" width="52" height="10" rx="5" fill={dark} transform="rotate(-16 64 86)" />
            <rect x="118" y="72" width="12" height="24" rx="5" fill={muscle} />
            <rect x="116" y="48" width="24" height="26" rx="8" fill={muscle} transform="rotate(-14 116 48)" />
            <circle cx="148" cy="44" r="8.5" fill={skin} />
            <rect x="144" y="52" width="9" height="28" rx="4.5" fill={muscle} transform="rotate(-24 148 52)" />
          </g>
        </g>
      );
  }
}

export function ExerciseMotionDemo({ exerciseId = "", motionType, name }: ExerciseMotionDemoProps) {
  const [paused, setPaused] = useState(false);
  const v = variantFor(exerciseId, motionType);

  return (
    <div className={`relative flex h-56 w-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 p-3.5 text-white shadow-inner dark:border-slate-800 ${paused ? "gmp-paused" : ""}`}>
      <div
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 45%, rgba(59,130,246,0.25), transparent 62%), linear-gradient(to right, rgba(148,163,184,0.10) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.10) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 24px 24px, 24px 24px",
        }}
      />

      <style>{`
        .gmp-paused * { animation-play-state: paused !important; }
        .fig { transform-box: fill-box; }
        .fig-body { animation: fig-bob 2.6s ease-in-out infinite; }
        @keyframes fig-bob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-3px)} }

        /* pushup: whole body lowers keeping straight line */
        .fig-pushup .fig-body { transform-origin: 55% 85%; animation: pushup-dip 2.4s ease-in-out infinite; }
        @keyframes pushup-dip { 0%,100%{transform:translateY(0) rotate(0deg)} 45%,55%{transform:translateY(11px) rotate(-2deg)} }
        .fig-pushup .fig-arm { transform-origin: 60% 0%; animation: pushup-arm 2.4s ease-in-out infinite; }
        .fig-pushup .fig-arm2 { transform-origin: 50% 0%; animation: pushup-fore 2.4s ease-in-out infinite; }
        @keyframes pushup-arm { 0%,100%{transform:rotate(0deg)} 45%,55%{transform:rotate(14deg)} }
        @keyframes pushup-fore { 0%,100%{transform:rotate(0deg)} 45%,55%{transform:rotate(-22deg)} }

        /* bench / incline press */
        .fig-bench .fig-press, .fig-incline .fig-press { transform-origin: 50% 100%; animation: bench-arc 2.4s ease-in-out infinite; }
        @keyframes bench-arc { 0%,100%{transform:translateY(0)} 45%,55%{transform:translateY(-19px)} }

        /* fly: arms sweep open-close */
        .fig-flyL { transform-origin: 85% 5%; animation: fly-l 2.6s ease-in-out infinite; }
        .fig-flyR { transform-origin: 15% 5%; animation: fly-r 2.6s ease-in-out infinite; }
        @keyframes fly-l { 0%,100%{transform:rotate(0deg)} 50%{transform:rotate(38deg)} }
        @keyframes fly-r { 0%,100%{transform:rotate(0deg)} 50%{transform:rotate(-38deg)} }

        /* pullup */
        .fig-pullup .fig-pull, .fig-latpull .fig-pull { animation: pull-rise 2.6s ease-in-out infinite; }
        @keyframes pull-rise { 0%,100%{transform:translateY(12px)} 45%,55%{transform:translateY(-8px)} }

        /* row arm pulls to hip */
        .fig-rowarm { transform-origin: 50% 0%; animation: row-pull 2.4s ease-in-out infinite; }
        @keyframes row-pull { 0%,100%{transform:rotate(0deg)} 45%,55%{transform:rotate(-32deg)} }

        /* overhead press */
        .fig-pressUp { animation: ohp-rise 2.4s ease-in-out infinite; }
        @keyframes ohp-rise { 0%,100%{transform:translateY(10px)} 45%,55%{transform:translateY(-12px)} }

        /* lateral raise */
        .fig-latL { transform-origin: 50% 5%; animation: lat-l 2.4s ease-in-out infinite; }
        .fig-latR { transform-origin: 50% 5%; animation: lat-r 2.4s ease-in-out infinite; }
        @keyframes lat-l { 0%,100%{transform:rotate(8deg)} 50%{transform:rotate(72deg)} }
        @keyframes lat-r { 0%,100%{transform:rotate(-8deg)} 50%{transform:rotate(-72deg)} }

        /* curl forearm rotates around elbow */
        .fig-curlArm { transform-origin: 50% 0%; animation: curl-flex 2.2s ease-in-out infinite; }
        @keyframes curl-flex { 0%,100%{transform:rotate(0deg)} 45%,55%{transform:rotate(-95deg)} }

        /* face pull */
        .fig-faceArm { transform-origin: 30% 0%; animation: face-pull-k 2.4s ease-in-out infinite; }
        @keyframes face-pull-k { 0%,100%{transform:translateX(0)} 50%{transform:translateX(10px) rotate(-10deg)} }

        /* tricep pushdown */
        .fig-triArm { transform-origin: 50% 0%; animation: tri-ext 2.2s ease-in-out infinite; }
        @keyframes tri-ext { 0%,100%{transform:translateY(-8px)} 50%{transform:translateY(8px)} }

        /* squat: hips descend, torso stays proud */
        .fig-squatBody { transform-origin: 50% 100%; animation: squat-desc 2.6s ease-in-out infinite; }
        @keyframes squat-desc { 0%,100%{transform:translateY(0)} 45%,55%{transform:translateY(20px)} }

        /* hinge: torso rotates at hip */
        .fig-hinge { transform-origin: 50% 100%; animation: hinge-hip 2.6s ease-in-out infinite; }
        @keyframes hinge-hip { 0%,100%{transform:rotate(0deg)} 45%,55%{transform:rotate(24deg)} }

        /* lunge dip */
        .fig-lunge { animation: lunge-dip 2.6s ease-in-out infinite; }
        @keyframes lunge-dip { 0%,100%{transform:translateY(0)} 45%,55%{transform:translateY(10px)} }

        /* bridge lift */
        .fig-bridge { transform-origin: 15% 50%; animation: bridge-lift 2.6s ease-in-out infinite; }
        @keyframes bridge-lift { 0%,100%{transform:translateY(0) rotate(0deg)} 45%,55%{transform:translateY(-12px) rotate(-4deg)} }

        /* calf raise: heels lift */
        .fig-calfBody { transform-origin: 50% 100%; animation: calf-rise-k 2.2s ease-in-out infinite; }
        @keyframes calf-rise-k { 0%,100%{transform:translateY(0)} 45%,55%{transform:translateY(-8px)} }

        /* plank micro brace */
        .fig-plank { transform-origin: 20% 50%; animation: plank-brace 2.8s ease-in-out infinite; }
        @keyframes plank-brace { 0%,100%{transform:translateY(0)} 50%{transform:translateY(2px)} }

        /* twist */
        .fig-twist { transform-origin: 50% 90%; animation: twist-rot 2.6s ease-in-out infinite; }
        @keyframes twist-rot { 0%,100%{transform:rotate(-6deg)} 50%{transform:rotate(8deg)} }

        /* jumping jacks */
        .fig-jackL { transform-origin: 80% 5%; animation: jack-al 1.6s ease-in-out infinite; }
        .fig-jackR { transform-origin: 20% 5%; animation: jack-ar 1.6s ease-in-out infinite; }
        .fig-jackLegL { transform-origin: 50% 0%; animation: jack-ll 1.6s ease-in-out infinite; }
        .fig-jackLegR { transform-origin: 50% 0%; animation: jack-lr 1.6s ease-in-out infinite; }
        @keyframes jack-al { 0%,100%{transform:rotate(4deg)} 50%{transform:rotate(120deg)} }
        @keyframes jack-ar { 0%,100%{transform:rotate(-4deg)} 50%{transform:rotate(-120deg)} }
        @keyframes jack-ll { 0%,100%{transform:rotate(0deg)} 50%{transform:rotate(-22deg)} }
        @keyframes jack-lr { 0%,100%{transform:rotate(0deg)} 50%{transform:rotate(22deg)} }

        /* stretch flow */
        .fig-stretch { animation: stretch-flow 3s ease-in-out infinite; }
        @keyframes stretch-flow { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }

        @keyframes shadow-scale { 0%,100%{transform:scaleX(1);opacity:.45} 50%{transform:scaleX(.85);opacity:.28} }
        .gmp-shadow { transform-origin: 130px 112px; animation: shadow-scale 2.6s ease-in-out infinite; }

        .cue-dot { animation: cue-pulse 1.3s ease-in-out infinite; }
        .cue-dot-2 { animation-delay: .43s; }
        .cue-dot-3 { animation-delay: .86s; }
        @keyframes cue-pulse { 0%,100%{transform:translateY(0);opacity:.35} 50%{transform:translateY(-3px) scale(1.25);opacity:1} }
      `}</style>

      {/* Top HUD */}
      <div className="relative z-10 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
        <span className="flex items-center gap-1.5 rounded-full bg-blue-500/20 px-2.5 py-0.5 text-blue-400">
          <span className="h-1.5 w-1.5 animate-ping rounded-full bg-lime-400" />
          {motionType} • Form Guide
        </span>
        <span className="rounded-full bg-slate-800/90 px-2.5 py-0.5 text-slate-300">3s Lower • 1s Drive</span>
      </div>

      <svg viewBox="0 0 260 125" className="relative z-10 mx-auto h-36 w-full max-w-[320px]" aria-hidden="true">
        <defs>
          <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="55%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
          <linearGradient id="activeMuscle" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F87171" />
            <stop offset="55%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#B91C1C" />
          </linearGradient>
        </defs>

        <line x1="18" y1="112" x2="242" y2="112" stroke="rgba(148,163,184,0.25)" strokeWidth="1.5" strokeLinecap="round" />
        <ellipse className="gmp-shadow" cx="130" cy="112" rx="46" ry="4" fill="#000" />

        <Figure v={v} />
      </svg>

      {/* Timing cues */}
      <div className="absolute bottom-9 left-1/2 -translate-x-1/2 z-10 flex gap-1.5" aria-hidden="true">
        <span className="cue-dot block h-2 w-2 rounded-full bg-white/60" />
        <span className="cue-dot cue-dot-2 block h-2 w-2 rounded-full bg-white/60" />
        <span className="cue-dot cue-dot-3 block h-2 w-2 rounded-full bg-white/60" />
      </div>

      {/* Bottom caption + controls */}
      <div className="relative z-10 flex items-center justify-between text-xs">
        <span className="truncate font-semibold text-slate-200">{name}</span>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-medium text-red-400">● Target Muscle</span>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold text-lime-400 hover:bg-slate-700"
          >
            {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            {paused ? "Play" : "Pause"}
          </button>
        </div>
      </div>
    </div>
  );
}