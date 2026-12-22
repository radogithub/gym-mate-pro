"use client";

import React, { useEffect, useMemo, useState } from "react";
import { calculateNutritionTargets, getGymBuddyReply, goalLabel } from "@/lib/fitnessEngine";
import { PROFILE_UPDATED_EVENT, signOut } from "@/lib/auth";
import { storage } from "@/lib/storage";
import { AuthPanel } from "@/components/AuthPanel";
import {
  ACCENT_THEMES,
  AccentThemeId,
  applyAccentTheme,
  getStoredAccentTheme,
  isAccentThemeId,
} from "@/lib/accentThemes";
import { haptic } from "@/components/delight";
import {
  DietRegion,
  DietType,
  EquipmentType,
  FitnessGoal,
  FitnessLevel,
  ThemeMode,
  UserProfile,
  WorkoutLocation,
} from "@/types";
import {
  Bot,
  Check,
  Crown,
  Download,
  FileText,
  LifeBuoy,
  Lock,
  Moon,
  Palette,
  Save,
  Send,
  ShieldAlert,
  Sparkles,
  Sun,
  Trash2,
  User,
} from "lucide-react";

export function GymBuddyModule({ profile }: { profile: UserProfile }) {
  const [messages, setMessages] = useState<{ role: "buddy" | "user"; text: string }[]>([
    {
      role: "buddy",
      text: `Hey ${profile.name}! I'm your Gym Buddy. My tips use your profile — goal, diet and equipment — and work fully offline. Ask me about protein, post-workout food, recovery, missed workouts, or exercise form!`,
    },
  ]);
  const [input, setInput] = useState("");

  const sendQuery = (text: string) => {
    if (!text.trim()) return;
    const reply = getGymBuddyReply(text, profile);
    setMessages((prev) => [...prev, { role: "user", text }, { role: "buddy", text: reply }]);
    setInput("");
  };

  const quickPrompts = [
    "What should I eat after workout?",
    "How much protein do I need?",
    "Can I reduce belly fat only?",
    "I missed a workout, what now?",
    "How much rest do I need?",
  ];

  return (
    <div className="flex h-[72vh] flex-col rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-slate-950">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold">Gym Buddy Coach Tips</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Based on your profile • Works offline
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pr-1">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
              m.role === "user"
                ? "ml-auto bg-blue-600 text-slate-950"
                : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100"
            }`}
          >
            {m.text.split("**").map((part, j) =>
              j % 2 === 1 ? <strong key={j}>{part}</strong> : <span key={j}>{part}</span>
            )}
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {quickPrompts.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendQuery(q)}
            className="rounded-full border border-slate-300 px-3 py-1 text-xs hover:border-blue-500 dark:border-slate-700"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuery(input);
        }}
        className="mt-3 flex gap-2"
      >
        <input
          type="text"
          placeholder="Ask your Gym Buddy..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700"
        />
        <button
          type="submit"
          className="rounded-xl bg-blue-600 px-4 py-2.5 text-slate-950 hover:bg-blue-500"
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

interface ProfileModuleProps {
  profile: UserProfile;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onResetApp: () => void;
  /**
   * Optional: parent can pass this to refresh app-wide profile state
   * (nutrition targets, workout generation) immediately after an edit.
   * Without it, edits still persist to storage and apply on next load;
   * a PROFILE_UPDATED_EVENT is also dispatched on window.
   */
  onProfileUpdate?: (profile: UserProfile) => void;
}

const GOAL_OPTIONS: FitnessGoal[] = [
  "fat_loss",
  "muscle_gain",
  "strength",
  "endurance",
  "mobility",
  "general_health",
];
const LEVEL_OPTIONS: { value: FitnessLevel; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];
const DIET_OPTIONS: { value: DietType; label: string }[] = [
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
  { value: "eggetarian", label: "Eggetarian" },
  { value: "non_vegetarian", label: "Non-vegetarian" },
];
const DIET_REGION_OPTIONS: { value: DietRegion; label: string }[] = [
  { value: "indian", label: "Indian foods" },
  { value: "international", label: "International foods" },
  { value: "both", label: "Both" },
];
const LOCATION_OPTIONS: { value: WorkoutLocation; label: string }[] = [
  { value: "gym", label: "Gym" },
  { value: "home", label: "Home" },
  { value: "both", label: "Gym + Home" },
];
const ACTIVITY_OPTIONS: { value: UserProfile["activityLevel"]; label: string }[] = [
  { value: "sedentary", label: "Sedentary (desk job, little exercise)" },
  { value: "light", label: "Light (1–3 days/week)" },
  { value: "moderate", label: "Moderate (3–5 days/week)" },
  { value: "active", label: "Active (6–7 days/week)" },
  { value: "very_active", label: "Very active (physical job + training)" },
];
const EQUIPMENT_OPTIONS: { value: EquipmentType; label: string }[] = [
  { value: "bodyweight", label: "Bodyweight" },
  { value: "dumbbells", label: "Dumbbells" },
  { value: "barbell", label: "Barbell" },
  { value: "machines", label: "Machines" },
  { value: "cables", label: "Cables" },
  { value: "resistance_bands", label: "Resistance bands" },
  { value: "kettlebell", label: "Kettlebell" },
  { value: "pull_up_bar", label: "Pull-up bar" },
];

const cardClass =
  "rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900";
const labelClass = "mb-1 block text-xs font-semibold text-slate-500 dark:text-slate-400";
const fieldClass =
  "w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900";

export function ProfileModule({
  profile,
  theme,
  onToggleTheme,
  onResetApp,
  onProfileUpdate,
}: ProfileModuleProps) {
  const [current, setCurrent] = useState<UserProfile>(profile);
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [logWeight, setLogWeight] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [accentTheme, setAccentTheme] = useState<AccentThemeId>("volt");

  useEffect(() => {
    const currentAccent = document.documentElement.dataset.accent;
    setAccentTheme(isAccentThemeId(currentAccent) ? currentAccent : getStoredAccentTheme());
  }, []);

  const handleAccentTheme = (next: AccentThemeId) => {
    setAccentTheme(next);
    applyAccentTheme(next);
    haptic(10);
  };

  // Pro interest (local-only until accounts launch)
  const [proEmail, setProEmail] = useState("");
  const [proInterestSaved, setProInterestSaved] = useState(false);
  useEffect(() => {
    const saved = storage.getProInterest();
    if (saved?.interested) {
      setProInterestSaved(true);
      if (saved.email) setProEmail(saved.email);
    }
  }, []);

  const targets = useMemo(() => calculateNutritionTargets(draft), [draft]);
  const weightChanged = draft.weightKg !== current.weightKg;

  const set = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const toggleEquipment = (eq: EquipmentType) =>
    setDraft((d) => ({
      ...d,
      availableEquipment: d.availableEquipment.includes(eq)
        ? d.availableEquipment.filter((e) => e !== eq)
        : [...d.availableEquipment, eq],
    }));

  const handleSaveProfile = async () => {
    setSaveError(null);
    setSaveMessage(null);
    if (!draft.name.trim()) return setSaveError("Please enter your name.");
    if (!(draft.age >= 10 && draft.age <= 100))
      return setSaveError("Age should be between 10 and 100.");
    if (!(draft.heightCm >= 100 && draft.heightCm <= 250))
      return setSaveError("Height should be between 100 and 250 cm.");
    if (!(draft.weightKg >= 30 && draft.weightKg <= 300))
      return setSaveError("Weight should be between 30 and 300 kg.");
    if (!(draft.trainingDaysPerWeek >= 1 && draft.trainingDaysPerWeek <= 7))
      return setSaveError("Training days should be between 1 and 7 per week.");
    if (draft.availableEquipment.length === 0)
      return setSaveError("Pick at least one equipment option (bodyweight always works).");

    setSaving(true);
    try {
      const updated: UserProfile = { ...draft, name: draft.name.trim() };
      await storage.saveProfile(updated);
      storage.stampProfileUpdatedAt();
      if (weightChanged && logWeight) {
        await storage.addProgress({
          id: `prog-${Date.now()}`,
          date: new Date().toISOString().split("T")[0],
          weightKg: updated.weightKg,
        });
      }
      setCurrent(updated);
      setDraft(updated);
      onProfileUpdate?.(updated);
      window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT, { detail: updated }));
      const t = calculateNutritionTargets(updated);
      setSaveMessage(
        `Saved. Your targets are now about ${t.targetCalories} kcal and ${t.proteinG}g protein per day.`
      );
    } catch {
      setSaveError("Could not save on this device. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    const data = await storage.exportAllData();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gym-mate-pro-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = async () => {
    storage.clearProInterest();
    await signOut(); // clears account session only; reset below wipes local data
    onResetApp();
  };

  const handleProInterest = () => {
    const email = proEmail.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSaveError("That email does not look valid — fix it or leave it blank.");
      return;
    }
    storage.saveProInterest({
      interested: true,
      email: email || undefined,
      savedAt: new Date().toISOString(),
    });
    setProInterestSaved(true);
  };

  const handleWithdrawProInterest = () => {
    storage.clearProInterest();
    setProInterestSaved(false);
    setProEmail("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-slate-950">
              <User className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-xl font-bold">{current.name}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {current.age} yrs • {current.heightCm} cm • {current.weightKg} kg •{" "}
                {goalLabel(current.primaryGoal)} • Level {current.level} • {current.xp} XP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-blue-600" />
            )}
            {theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          </button>
        </div>
      </div>

      {/* App colour themes */}
      <section className={cardClass} aria-label="App colour">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <Palette className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-base font-bold">App colour</h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Pick a colour and the whole app changes instantly. Your choice is saved on
              this device and works in dark and light mode.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-4" role="radiogroup" aria-label="App colour themes">
          {ACCENT_THEMES.map((option) => {
            const selected = accentTheme === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`${option.name} app colour`}
                onClick={() => handleAccentTheme(option.id)}
                className={`relative min-h-[104px] rounded-2xl border p-3 text-left transition-all duration-200 ${
                  selected
                    ? "border-transparent bg-[var(--bg-elevated)] shadow-[0_0_0_2px_var(--accent)]"
                    : "border-slate-200 bg-slate-50 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-800/50"
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span
                    aria-hidden="true"
                    className={`relative h-9 w-9 shrink-0 rounded-full border border-black/10 shadow-inner ${selected ? "gmp-pop" : ""}`}
                    style={{ backgroundColor: option.swatch }}
                  >
                    <span
                      className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-slate-900"
                      style={{ backgroundColor: option.secondarySwatch }}
                    />
                  </span>
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="gmp-pop flex h-6 w-6 items-center justify-center rounded-full"
                      style={{ backgroundColor: option.swatch, color: option.swatchInk }}
                    >
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                  )}
                </span>
                <span className="mt-2 block text-[13px] font-extrabold leading-tight">
                  {option.name}
                </span>
                <span className="mt-0.5 block text-[11px] leading-tight text-slate-500 dark:text-slate-400">
                  {option.description}
                </span>
                <span
                  aria-hidden="true"
                  className="mt-2 block h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
                >
                  <span
                    className="block h-full w-2/3 rounded-full transition-all duration-300"
                    style={{ backgroundColor: option.swatch }}
                  />
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400" role="status">
          Current colour:{" "}
          <strong className="text-[var(--accent)]">
            {ACCENT_THEMES.find((option) => option.id === accentTheme)?.name}
          </strong>
          . Muscle highlights automatically shift when needed so they stay easy to spot.
        </p>
      </section>

      {/* Editable profile & settings */}
      <section className={cardClass} aria-label="Edit profile and settings">
        <h3 className="text-base font-bold">Your Profile &amp; Settings</h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Update these anytime — your calorie, protein and workout recommendations are
          recalculated from them.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="profile-name">Name</label>
            <input
              id="profile-name"
              className={fieldClass}
              value={draft.name}
              onChange={(e) => set("name", e.target.value)}
              autoComplete="name"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="profile-goal">Primary goal</label>
            <select
              id="profile-goal"
              className={fieldClass}
              value={draft.primaryGoal}
              onChange={(e) => set("primaryGoal", e.target.value as FitnessGoal)}
            >
              {GOAL_OPTIONS.map((g) => (
                <option key={g} value={g}>{goalLabel(g)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="profile-weight">Weight (kg)</label>
            <input
              id="profile-weight"
              type="number"
              inputMode="decimal"
              min={30}
              max={300}
              step={0.1}
              className={fieldClass}
              value={draft.weightKg}
              onChange={(e) => set("weightKg", Number(e.target.value))}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="profile-height">Height (cm)</label>
            <input
              id="profile-height"
              type="number"
              inputMode="numeric"
              min={100}
              max={250}
              className={fieldClass}
              value={draft.heightCm}
              onChange={(e) => set("heightCm", Number(e.target.value))}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="profile-age">Age</label>
            <input
              id="profile-age"
              type="number"
              inputMode="numeric"
              min={10}
              max={100}
              className={fieldClass}
              value={draft.age}
              onChange={(e) => set("age", Number(e.target.value))}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="profile-level">Experience</label>
            <select
              id="profile-level"
              className={fieldClass}
              value={draft.fitnessLevel}
              onChange={(e) => set("fitnessLevel", e.target.value as FitnessLevel)}
            >
              {LEVEL_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="profile-diet">Diet</label>
            <select
              id="profile-diet"
              className={fieldClass}
              value={draft.dietType}
              onChange={(e) => set("dietType", e.target.value as DietType)}
            >
              {DIET_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="profile-diet-region">Food preference</label>
            <select
              id="profile-diet-region"
              className={fieldClass}
              value={draft.dietRegion}
              onChange={(e) => set("dietRegion", e.target.value as DietRegion)}
            >
              {DIET_REGION_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="profile-location">Where you train</label>
            <select
              id="profile-location"
              className={fieldClass}
              value={draft.location}
              onChange={(e) => set("location", e.target.value as WorkoutLocation)}
            >
              {LOCATION_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="profile-activity">Activity level</label>
            <select
              id="profile-activity"
              className={fieldClass}
              value={draft.activityLevel}
              onChange={(e) =>
                set("activityLevel", e.target.value as UserProfile["activityLevel"])
              }
            >
              {ACTIVITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="profile-days">Training days / week</label>
            <input
              id="profile-days"
              type="number"
              inputMode="numeric"
              min={1}
              max={7}
              className={fieldClass}
              value={draft.trainingDaysPerWeek}
              onChange={(e) => set("trainingDaysPerWeek", Number(e.target.value))}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="profile-duration">Workout length (minutes)</label>
            <select
              id="profile-duration"
              className={fieldClass}
              value={draft.workoutDurationMin}
              onChange={(e) => set("workoutDurationMin", Number(e.target.value))}
            >
              {[20, 30, 45, 60, 75, 90].map((m) => (
                <option key={m} value={m}>{m} minutes</option>
              ))}
            </select>
          </div>
        </div>

        <fieldset className="mt-4">
          <legend className={labelClass}>Equipment you have access to</legend>
          <div className="flex flex-wrap gap-2">
            {EQUIPMENT_OPTIONS.map((o) => {
              const active = draft.availableEquipment.includes(o.value);
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleEquipment(o.value)}
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    active
                      ? "border-lime-500 bg-lime-500/15 text-lime-700 dark:text-lime-300"
                      : "border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                  }`}
                >
                  {active && <Check className="h-3.5 w-3.5" />}
                  {o.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        {weightChanged && (
          <label className="mt-4 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={logWeight}
              onChange={(e) => setLogWeight(e.target.checked)}
              className="h-4 w-4"
            />
            Also log {draft.weightKg} kg as today&apos;s weight in Progress
          </label>
        )}

        <div className="mt-4 rounded-2xl bg-slate-100 p-4 text-sm dark:bg-slate-800">
          <strong>Your daily targets with these settings:</strong> about{" "}
          {targets.targetCalories} kcal • {targets.proteinG}g protein • {targets.carbsG}g
          carbs • {targets.fatG}g fat • {targets.waterLiters}L water.
          <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
            {targets.note}
          </span>
        </div>

        {saveMessage && (
          <p role="status" className="mt-4 rounded-xl bg-lime-500/10 p-3 text-sm text-lime-700 dark:text-lime-300">
            {saveMessage}
          </p>
        )}
        {saveError && (
          <p role="alert" className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">
            {saveError}
          </p>
        )}

        <button
          type="button"
          onClick={handleSaveProfile}
          disabled={saving}
          className="mt-4 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-blue-500 disabled:opacity-50"
        >
          <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save Profile"}
        </button>
      </section>

      <AuthPanel />

      {/* Free vs Pro — honest preview, no checkout yet */}
      <section
        className="rounded-3xl border border-blue-500/30 bg-gradient-to-br from-blue-600/10 to-lime-500/10 p-6"
        aria-label="Free versus Pro plans"
      >
        <div className="flex items-center gap-2">
          <Crown className="h-5 w-5 text-lime-500" />
          <h3 className="text-base font-bold">Free vs Pro</h3>
        </div>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          The core app is free. <strong>Pro is launching soon</strong> at a founding price of{" "}
          <strong>₹999/year</strong> (or ₹199/month), with a 7-day free trial planned at
          launch. There is nothing to pay today and no card is asked for — during early
          access, everything currently in the app stays open.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-300/60 dark:border-slate-700">
                <th className="py-2 pr-3 font-semibold">Feature</th>
                <th className="py-2 pr-3 font-semibold">Free</th>
                <th className="py-2 font-semibold">Pro (soon)</th>
              </tr>
            </thead>
            <tbody className="text-slate-600 dark:text-slate-300">
              {[
                ["Workout plans, exercise library & animations", "✓", "✓"],
                ["Calorie & protein targets, Indian + international food log", "✓", "✓"],
                ["Progress tracking, streaks, challenges, Gym Buddy tips", "✓", "✓"],
                ["Guest mode — data on your device, export anytime", "✓", "✓"],
                ["Account backup & sync across devices", "Early access", "✓"],
                ["Advanced coaching & deeper progress insights", "—", "✓"],
                ["Priority support", "—", "✓"],
              ].map(([feature, free, pro]) => (
                <tr key={feature} className="border-b border-slate-200/60 dark:border-slate-800">
                  <td className="py-2 pr-3">{feature}</td>
                  <td className="py-2 pr-3">{free}</td>
                  <td className="py-2">{pro}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
          If any early-access feature moves behind Pro at launch, we will announce it clearly
          first. Your logged data stays yours and exportable either way.
        </p>

        {proInterestSaved ? (
          <div className="mt-4 rounded-2xl bg-lime-500/10 p-4 text-sm text-lime-700 dark:text-lime-300">
            <p className="flex items-center gap-2 font-semibold">
              <Check className="h-4 w-4" /> You&apos;re on the Pro interest list on this device.
            </p>
            <p className="mt-1 text-xs">
              This is stored only on this device for now — it has not been sent anywhere.
              When accounts launch, we&apos;ll ask before using it to notify you.
            </p>
            <button
              type="button"
              onClick={handleWithdrawProInterest}
              className="mt-2 text-xs font-semibold underline"
            >
              Remove my interest
            </button>
          </div>
        ) : (
          <div className="mt-4">
            <label className={labelClass} htmlFor="pro-interest-email">
              Want the founding ₹999/year price? Leave an email (optional)
            </label>
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <input
                id="pro-interest-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com (optional)"
                value={proEmail}
                onChange={(e) => setProEmail(e.target.value)}
                className={fieldClass}
              />
              <button
                type="button"
                onClick={handleProInterest}
                className="flex items-center justify-center gap-2 rounded-xl bg-lime-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-lime-400"
              >
                <Sparkles className="h-4 w-4" /> I&apos;m Interested in Pro
              </button>
            </div>
            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              Stored on this device only until accounts launch — nothing is sent to a server
              and no payment is taken.
            </p>
          </div>
        )}
      </section>

      {/* Trust: privacy, terms, support */}
      <section className={cardClass} aria-label="Privacy, terms and support">
        <h3 className="text-base font-bold">Privacy, Terms &amp; Support</h3>

        <details className="mt-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
          <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
            <Lock className="h-4 w-4 text-blue-500" /> Privacy — where your data lives
          </summary>
          <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <p>
              <strong>Guest mode (default):</strong> your profile, workouts, food logs,
              progress entries and settings are stored only in this browser on this device
              (IndexedDB/localStorage). They are not uploaded anywhere. Clearing browser
              data or using Reset below deletes them, so export a backup if they matter.
            </p>
            <p>
              <strong>If you sign in</strong> (when login launches, or if it is enabled on
              this deployment): your email address is used only to sign you in, and tapping
              Sync uploads a copy of your profile, workout history, food logs and progress
              to your account so you can restore them on another device. Signing out keeps
              the on-device copy. We do not sell your data and the app carries no ads.
            </p>
            <p>
              <strong>Pro interest email:</strong> if you leave one above, it stays on this
              device until accounts launch; we will ask before sending anything to it.
            </p>
            <p>
              You can export everything as JSON at any time below, and delete the local copy
              with Reset.
            </p>
          </div>
        </details>

        <details className="mt-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
          <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
            <FileText className="h-4 w-4 text-blue-500" /> Terms &amp; fitness disclaimer
          </summary>
          <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <p>
              Gym Mate Pro provides general fitness and nutrition information for healthy
              adults. It is <strong>not medical advice</strong>, does not diagnose or treat
              any condition, and does not replace a doctor, physiotherapist or registered
              dietitian.
            </p>
            <p>
              Consult a qualified healthcare professional before starting a new exercise or
              diet programme, especially if you are pregnant, under 18, or have a medical
              condition, injury, or take medication. Stop exercising and seek medical help
              if you feel chest pain, dizziness, severe breathlessness or sharp joint pain.
            </p>
            <p>
              Calorie and macro targets are estimates from standard formulas (Mifflin-St
              Jeor) and will not be exact for everyone. Exercise at your own risk, use
              weights and progressions appropriate to your experience, and prioritise form
              over load.
            </p>
            <p>
              The free core stays free. Pro pricing shown in the app (₹199/month, ₹999/year
              founding) applies only when Pro launches; no charge is made without your
              explicit payment confirmation at that time.
            </p>
          </div>
        </details>

        <details className="mt-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
          <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
            <LifeBuoy className="h-4 w-4 text-blue-500" /> Support &amp; contact
          </summary>
          <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {/* TODO(Pavan): replace with the real support email before Pro launch.
                Do not invent an address here. */}
            <p>
              A dedicated support email is coming with the Pro launch. Until then, if
              something looks wrong, first export your data below so nothing is lost, then
              try reloading the app.
            </p>
            <p>
              Found a bug or have a feature request? Note what you tapped and what happened —
              that detail will help us fix it fast once support opens.
            </p>
          </div>
        </details>
      </section>

      {/* Data & backup */}
      <div className={cardClass}>
        <h3 className="mb-1 text-base font-bold">Your Data</h3>
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          Export a full JSON backup anytime. Reset permanently deletes the on-device copy
          (profile, workouts, food logs, progress) and signs you out.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-blue-500"
          >
            <Download className="h-4 w-4" /> Export My Data (JSON)
          </button>
          {confirmReset ? (
            <>
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
              >
                <Trash2 className="h-4 w-4" /> Yes, delete everything on this device
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-2 rounded-xl border border-red-500/40 px-4 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10"
            >
              <Trash2 className="h-4 w-4" /> Reset Local Data
            </button>
          )}
        </div>
      </div>

      <p className="text-center text-[11px] text-slate-400">
        Exercise data by{" "}
        <a
          href="https://repdb.co"
          target="_blank"
          rel="nofollow noopener noreferrer"
          className="underline"
        >
          RepDB (repdb.co)
        </a>
      </p>

      {/* Medical Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-600 dark:text-amber-300">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <strong>Medical &amp; Scientific Disclaimer:</strong> GYM MATE PRO uses
          evidence-based guidelines from ACSM, WHO, CDC, NIH, and USDA FoodData Central. It
          does not diagnose medical conditions or replace professional medical advice.
        </div>
      </div>
    </div>
  );
}
