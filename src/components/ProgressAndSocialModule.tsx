"use client";

import React, { useState } from "react";
import { AchievementBadge, Challenge, ProgressEntry, UserProfile, WorkoutSession } from "@/types";
import { Award, Copy, Flame, Share2, TrendingUp, Trophy } from "lucide-react";

interface ProgressModuleProps {
  profile: UserProfile;
  progress: ProgressEntry[];
  workouts: WorkoutSession[];
  onAddProgress: (entry: ProgressEntry) => void;
}

export function ProgressModule({ profile, progress, workouts, onAddProgress }: ProgressModuleProps) {
  const [weightKg, setWeightKg] = useState(profile.weightKg);
  const [waistCm, setWaistCm] = useState<string>("");
  const [bodyFatPct, setBodyFatPct] = useState<string>("");
  const [sleepHours, setSleepHours] = useState<string>(String(profile.sleepHours));

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    onAddProgress({
      id: `prog-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      weightKg,
      waistCm: waistCm ? Number(waistCm) : undefined,
      bodyFatPct: bodyFatPct ? Number(bodyFatPct) : undefined,
      sleepHours: sleepHours ? Number(sleepHours) : undefined,
    });
  };

  const totalVolume = workouts.reduce((sum, w) => sum + w.totalVolumeKg, 0);
  const totalPrs = workouts.reduce((sum, w) => sum + w.prsAchieved.length, 0);

  // Build simple SVG polyline for weight trend
  const points = progress.slice(-10);
  const minW = points.length ? Math.min(...points.map((p) => p.weightKg)) - 1 : weightKg - 2;
  const maxW = points.length ? Math.max(...points.map((p) => p.weightKg)) + 1 : weightKg + 2;
  const range = Math.max(1, maxW - minW);

  const svgPoints = points
    .map((p, i) => {
      const x = points.length === 1 ? 150 : (i / (points.length - 1)) * 280 + 10;
      const y = 90 - ((p.weightKg - minW) / range) * 70;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Workouts Completed</p>
          <p className="mt-1 text-2xl font-bold">{workouts.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Total Training Volume</p>
          <p className="mt-1 text-2xl font-bold text-blue-500">{totalVolume.toLocaleString()} kg</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Personal Records</p>
          <p className="mt-1 text-2xl font-bold text-lime-500">{totalPrs}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Weight Trend Chart */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-4 flex items-center gap-2 text-base font-bold">
            <TrendingUp className="h-5 w-5 text-blue-500" /> Body Weight Trend
          </h3>
          {points.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">Log your weight on the right to see your trend chart.</p>
          ) : (
            <svg viewBox="0 0 300 100" className="h-40 w-full overflow-visible">
              <polyline
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={svgPoints}
              />
              {points.map((p, i) => {
                const x = points.length === 1 ? 150 : (i / (points.length - 1)) * 280 + 10;
                const y = 90 - ((p.weightKg - minW) / range) * 70;
                return <circle key={p.id} cx={x} cy={y} r="4" fill="var(--muscle-primary)" />;
              })}
            </svg>
          )}
        </div>

        {/* Log Progress */}
        <form
          onSubmit={handleLog}
          className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <h3 className="text-base font-bold">Log Today&apos;s Check-In</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Waist (cm, optional)</label>
              <input
                type="number"
                step="0.5"
                value={waistCm}
                onChange={(e) => setWaistCm(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Body Fat % (optional)</label>
              <input
                type="number"
                step="0.1"
                value={bodyFatPct}
                onChange={(e) => setBodyFatPct(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Sleep (hours)</label>
              <input
                type="number"
                step="0.5"
                value={sleepHours}
                onChange={(e) => setSleepHours(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-slate-950 hover:bg-blue-500"
          >
            Save Check-In
          </button>
        </form>
      </div>
    </div>
  );
}

interface ChallengesModuleProps {
  profile: UserProfile;
  challenges: Challenge[];
  badges: AchievementBadge[];
  workouts: WorkoutSession[];
}

export function ChallengesModule({ profile, challenges, badges, workouts }: ChallengesModuleProps) {
  const [copied, setCopied] = useState(false);

  const shareText = `🔥 ${profile.name} on GYM MATE PRO\nLevel ${profile.level} • ${profile.streakDays}-Day Streak • ${workouts.length} Workouts Completed!\nJoin me with code: ${profile.referralCode}`;

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback
    }
  };

  return (
    <div className="space-y-6">
      {/* Shareable Social Card */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-6 text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full bg-lime-400/20 px-3 py-1 text-xs font-bold text-lime-300">
              LEVEL {profile.level} • {profile.xp} XP
            </span>
            <h2 className="mt-2 text-2xl font-extrabold">{profile.name}&apos;s Fitness Card</h2>
            <p className="mt-1 text-sm text-blue-100">
              {profile.streakDays}-Day Streak • {workouts.length} Workouts • Code: <strong>{profile.referralCode}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyShare}
            className="flex items-center gap-2 rounded-xl bg-lime-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-lime-300"
          >
            {copied ? <Copy className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
            {copied ? "Copied Card!" : "Share Progress Card"}
          </button>
        </div>
        <p className="mt-4 text-xs text-blue-200">
          Invite 3 friends with your referral code to unlock the &ldquo;Community Catalyst&rdquo; badge & future Pro preview perks.
        </p>
      </div>

      {/* Active Challenges */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-4 flex items-center gap-2 text-base font-bold">
          <Flame className="h-5 w-5 text-lime-500" /> Active Challenges
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {challenges.map((c) => {
            const pct = Math.min(100, Math.round((c.progress / c.target) * 100));
            return (
              <div key={c.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-500">{c.type}</span>
                  <span className="text-xs font-semibold text-lime-500">+{c.xpReward} XP</span>
                </div>
                <h4 className="mt-1 font-bold">{c.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">{c.description}</p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div className="h-full bg-blue-600" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1 text-right text-[11px] text-slate-400">
                  {c.progress} / {c.target}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievement Badges */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-4 flex items-center gap-2 text-base font-bold">
          <Trophy className="h-5 w-5 text-blue-500" /> Achievement Badges
        </h3>
        <div className="grid gap-3 sm:grid-cols-3">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl border p-4 ${
                b.unlocked
                  ? "border-lime-500/40 bg-lime-500/5"
                  : "border-slate-200 opacity-55 dark:border-slate-800"
              }`}
            >
              <Award className={`h-6 w-6 ${b.unlocked ? "text-lime-500" : "text-slate-400"}`} />
              <h4 className="mt-2 text-sm font-bold">{b.title}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">{b.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
