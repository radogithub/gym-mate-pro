"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AchievementBadge,
  Challenge,
  LoggedFoodEntry,
  NavSection,
  ProgressEntry,
  ThemeMode,
  UserProfile,
  WorkoutSession,
} from "@/types";
import { storage } from "@/lib/storage";
import { calculateNutritionTargets, goalLabel } from "@/lib/fitnessEngine";
import { OnboardingFlow } from "@/components/OnboardingFlow";
import { WorkoutModule } from "@/components/WorkoutModule";
import { ExerciseLibraryModule } from "@/components/ExerciseLibraryModule";
import { NutritionModule } from "@/components/NutritionModule";
import { ChallengesModule, ProgressModule } from "@/components/ProgressAndSocialModule";
import { GymBuddyModule, ProfileModule } from "@/components/GymBuddyAndProfileModule";
import { CountUp, ToastProvider, haptic, oncePerDay, useToast } from "@/components/delight";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronDown,
  Droplets,
  Dumbbell,
  Flame,
  Home,
  TrendingUp,
  Trophy,
  User,
  Utensils,
} from "lucide-react";

const DEFAULT_CHALLENGES: Challenge[] = [
  {
    id: "ch-daily-1",
    title: "Daily Movement",
    description: "Complete 1 workout session today",
    type: "daily",
    target: 1,
    progress: 0,
    xpReward: 50,
    completed: false,
  },
  {
    id: "ch-weekly-1",
    title: "Consistency Builder",
    description: "Complete 3 workouts this week",
    type: "weekly",
    target: 3,
    progress: 0,
    xpReward: 150,
    completed: false,
  },
];

const DEFAULT_BADGES: AchievementBadge[] = [
  { id: "b-1", title: "First Step", description: "Completed onboarding", icon: "star", unlocked: true },
  { id: "b-2", title: "Iron Starter", description: "Complete your first workout", icon: "dumbbell", unlocked: false },
  { id: "b-3", title: "7-Day Streak", description: "Train consistently for 7 days", icon: "flame", unlocked: false },
];

const MOBILE_NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "workouts", label: "Plan", icon: Dumbbell },
  { id: "library", label: "Exercises", icon: BookOpen },
  { id: "nutrition", label: "Nutrition", icon: Utensils },
  { id: "profile", label: "Profile", icon: User },
];

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "workouts", label: "My Workouts", icon: Dumbbell },
  { id: "library", label: "Exercise Library", icon: BookOpen },
  { id: "muscles", label: "Muscle Explorer", icon: Activity },
  { id: "nutrition", label: "Nutrition", icon: Utensils },
  { id: "progress", label: "Progress", icon: TrendingUp },
  { id: "challenges", label: "Challenges", icon: Trophy },
  { id: "buddy", label: "Gym Buddy", icon: Bot },
  { id: "profile", label: "Profile", icon: User },
];

/** Brand lockup: the G + dumbbell mark from /icon.svg beside the wordmark. */
function BrandLockup({ size = "md" }: { size?: "md" | "lg" }) {
  const mark = size === "lg" ? "h-14 w-14" : "h-9 w-9";
  const word = size === "lg" ? "text-2xl" : "text-base";
  return (
    <span className="flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" aria-hidden="true" className={`${mark} shrink-0 rounded-[22%]`} />
      <span className={`${word} font-extrabold leading-none tracking-tight`}>
        Gym Mate <span className="text-lime-600 dark:text-lime-400">Pro</span>
      </span>
    </span>
  );
}

export default function GymMateProApp() {
  return (
    <ToastProvider>
      <GymMateProAppInner />
    </ToastProvider>
  );
}

function GymMateProAppInner() {
  const toast = useToast();
  const [hydrated, setHydrated] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [activeNav, setActiveNav] = useState<NavSection>("home");
  // Tab change: clear any stuck modal scroll lock and start at the top,
  // so a page can never arrive frozen mid-scroll.
  useEffect(() => {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    window.scrollTo({ top: 0 });
  }, [activeNav]);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [foodLogs, setFoodLogs] = useState<LoggedFoodEntry[]>([]);
  const [progress, setProgress] = useState<ProgressEntry[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>(DEFAULT_CHALLENGES);
  const [badges, setBadges] = useState<AchievementBadge[]>(DEFAULT_BADGES);
  const [waterMl, setWaterMl] = useState(0);
  const [showScoreInfo, setShowScoreInfo] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const init = async () => {
      const savedTheme = await storage.getTheme();
      setTheme(savedTheme);
      document.documentElement.classList.toggle("dark", savedTheme === "dark");

      setProfile(await storage.getProfile());
      setWorkouts(await storage.getWorkouts());
      setFoodLogs(await storage.getFoodLogs());
      setProgress(await storage.getProgress());
      setChallenges(await storage.getChallenges(DEFAULT_CHALLENGES));
      setBadges(await storage.getBadges(DEFAULT_BADGES));
      setWaterMl(await storage.getWaterMl(today));
      setHydrated(true);
    };
    init();
  }, [today]);

  const toggleTheme = async () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    await storage.saveTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  const handleOnboardingComplete = async (newProfile: UserProfile) => {
    setProfile(newProfile);
    await storage.saveProfile(newProfile);
  };

  const handleSaveWorkout = async (session: WorkoutSession) => {
    // A session with no logged sets earns no XP, streak, challenge
    // progress or badges.
    if (!session.totalSets || session.totalSets <= 0) return;
    const updatedWorkouts = [session, ...workouts];
    setWorkouts(updatedWorkouts);
    await storage.saveWorkouts(updatedWorkouts);

    if (profile) {
      const updatedProfile: UserProfile = {
        ...profile,
        xp: profile.xp + 75,
        level: Math.floor((profile.xp + 75) / 250) + 1,
        streakDays: profile.lastWorkoutDate === today ? profile.streakDays : profile.streakDays + 1,
        lastWorkoutDate: today,
      };
      setProfile(updatedProfile);
      await storage.saveProfile(updatedProfile);

      const milestones = [3, 7, 14, 21, 30, 50, 75, 100];
      if (
        updatedProfile.streakDays !== profile.streakDays &&
        milestones.includes(updatedProfile.streakDays) &&
        oncePerDay(`streak-${updatedProfile.streakDays}`)
      ) {
        toast({
          title: `${updatedProfile.streakDays}-day streak!`,
          description: "Consistency is the whole game — and you are playing it.",
          icon: "flame",
        });
      } else if (updatedProfile.level > profile.level) {
        toast({
          title: `Level ${updatedProfile.level} reached!`,
          description: `${updatedProfile.xp} XP earned. Keep stacking good days.`,
          icon: "trophy",
        });
      }
    }

    const updatedChallenges = challenges.map((c) => {
      const nextProg = Math.min(c.target, c.progress + 1);
      return { ...c, progress: nextProg, completed: nextProg >= c.target };
    });
    setChallenges(updatedChallenges);
    await storage.saveChallenges(updatedChallenges);

    const updatedBadges = badges.map((b) =>
      b.id === "b-2" ? { ...b, unlocked: true, unlockedAt: today } : b
    );
    setBadges(updatedBadges);
    await storage.saveBadges(updatedBadges);
  };

  const handleAddFood = async (entry: LoggedFoodEntry) => {
    const next = [entry, ...foodLogs];
    setFoodLogs(next);
    await storage.saveFoodLogs(next);
  };

  const handleRemoveFood = async (id: string) => {
    const next = foodLogs.filter((f) => f.id !== id);
    setFoodLogs(next);
    await storage.saveFoodLogs(next);
  };

  const handleAddWater = async (ml: number) => {
    const next = waterMl + ml;
    setWaterMl(next);
    await storage.saveWaterMl(today, next);
    haptic(10);
    if (waterMl < 2000 && next >= 2000 && oncePerDay("water-goal")) {
      toast({
        title: "Hydration goal reached!",
        description: "2.0L done today. Recovery will thank you.",
        icon: "water",
      });
    }
  };

  const handleAddProgress = async (entry: ProgressEntry) => {
    const next = [...progress, entry];
    setProgress(next);
    await storage.saveProgress(next);
  };

  const handleResetApp = async () => {
    await storage.clearAllData();
    setProfile(null);
    setWorkouts([]);
    setFoodLogs([]);
    setProgress([]);
    setActiveNav("home");
  };

  const nutritionTargets = useMemo(() => (profile ? calculateNutritionTargets(profile) : null), [profile]);
  const todayCalories = useMemo(
    () =>
      foodLogs
        .filter((f) => f.date === today)
        .reduce((sum, f) => sum + f.food.calories * f.servings, 0),
    [foodLogs, today]
  );
  const todayProtein = useMemo(
    () =>
      foodLogs
        .filter((f) => f.date === today)
        .reduce((sum, f) => sum + f.food.proteinG * f.servings, 0),
    [foodLogs, today]
  );

  if (!hydrated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#1A2129] text-slate-50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.svg" alt="" aria-hidden="true" className="gmp-splash-logo h-20 w-20 rounded-[22%]" />
        <p className="text-xl font-extrabold tracking-tight">
          Gym Mate <span className="text-lime-400">Pro</span>
        </p>
        <p className="text-sm text-slate-400" role="status">
          Loading your plan…
        </p>
      </div>
    );
  }

  if (!profile || !profile.onboardingCompleted) {
    return <OnboardingFlow onComplete={handleOnboardingComplete} />;
  }

  const workedOutToday = workouts.some((w) => w.date === today);
  const proteinTarget = nutritionTargets?.proteinG || 80;
  const calorieTarget = nutritionTargets?.targetCalories || 2000;
  const mealsLoggedToday = foodLogs.filter((f) => f.date === today).length;

  // Daily Fitness Score: points only for things actually done today.
  // No free base points — a fresh morning starts near zero and climbs.
  const scoreParts = [
    {
      label: "Workout done today",
      detail: workedOutToday ? "Session logged" : "No session logged yet",
      earned: workedOutToday ? 40 : 0,
      max: 40,
    },
    {
      label: "Protein target",
      detail: `${Math.round(todayProtein)}g of ${proteinTarget}g`,
      earned: Math.round(30 * Math.min(1, todayProtein / proteinTarget)),
      max: 30,
    },
    {
      label: "Training streak",
      detail: `${profile.streakDays}-day streak (full points at 7 days)`,
      earned: Math.round(20 * Math.min(1, profile.streakDays / 7)),
      max: 20,
    },
    {
      label: "Water",
      detail: `${(waterMl / 1000).toFixed(1)}L of 2.0L`,
      earned: Math.round(10 * Math.min(1, waterMl / 2000)),
      max: 10,
    },
  ];
  const fitnessScore = scoreParts.reduce((sum, p) => sum + p.earned, 0);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = profile.name.trim().split(/\s+/)[0];

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--border-color)] bg-[var(--bg-card)] p-4 lg:flex">
        <div className="mb-1 px-2 pt-1">
          <BrandLockup />
          <p className="mt-2 px-0.5 text-xs text-[var(--text-secondary)]">
            Workout &amp; nutrition coach
          </p>
        </div>

        <nav className="mt-5 flex-1 space-y-1" aria-label="Main">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                aria-current={active ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-lime-400/15 font-semibold text-lime-700 dark:text-lime-400"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon key={active ? "active" : "idle"} className={`h-4 w-4 shrink-0 ${active ? "gmp-pop" : ""}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="gmp-card mt-4 bg-[var(--bg-elevated)] p-3 text-xs">
          <p className="font-bold">
            Level {profile.level} · {profile.xp} XP
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[var(--text-secondary)]">
            <Flame className="h-3.5 w-3.5 text-lime-600 dark:text-lime-400" />
            {profile.streakDays}-day streak
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1 pb-24 lg:pb-8">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[var(--border-color)] bg-[var(--bg-card)]/90 px-4 py-3 backdrop-blur lg:px-8">
          <div className="lg:hidden">
            <BrandLockup />
          </div>
          <h2 className="hidden text-lg font-bold tracking-tight lg:block">
            {NAV_ITEMS.find((n) => n.id === activeNav)?.label}
          </h2>
          <div className="flex shrink-0 items-center gap-2 text-xs font-semibold">
            <span className="flex items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-elevated)] px-3 py-1.5">
              <Flame className="h-3.5 w-3.5 text-lime-600 dark:text-lime-400" />
              {profile.streakDays}-day streak
            </span>
            <button
              type="button"
              onClick={() => setActiveNav("profile")}
              className="max-w-[8rem] truncate rounded-full border border-[var(--border-color)] bg-[var(--bg-elevated)] px-3 py-1.5 transition-colors hover:border-lime-500"
            >
              {profile.name}
            </button>
          </div>
        </header>

        <div key={activeNav} className="gmp-tab-enter mx-auto max-w-5xl p-4 lg:p-8">
          {activeNav === "home" && (
            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {greeting}, {firstName}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Goal: {goalLabel(profile.primaryGoal)} · Level {profile.level} · {profile.xp} XP
                </p>
              </div>

              {/* 1. Today's workout — the main job of the day, first. */}
              <section className="gmp-card gmp-stagger p-5 sm:p-6" aria-label="Today's workout">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="gmp-eyebrow">Today&apos;s workout</p>
                    <h3 className="mt-1.5 text-xl font-bold capitalize tracking-tight">
                      {profile.fitnessLevel}{" "}
                      {profile.location === "both" ? "gym or home" : profile.location} session
                    </h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      About {profile.workoutDurationMin} minutes, matched to your level and
                      equipment.
                    </p>
                    {workedOutToday ? (
                      <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-lime-700 dark:text-lime-400">
                        <CheckCircle2 className="h-4 w-4" /> Done for today — nice work. Recovery
                        counts too.
                      </p>
                    ) : (
                      <p className="mt-3 text-sm text-[var(--text-secondary)]">
                        Not started yet. Even a short session keeps your streak alive.
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveNav("workouts")}
                    className="gmp-btn-primary shrink-0"
                  >
                    {workedOutToday ? "View workout" : "Start workout"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </section>

              {/* 2. Nutrition and daily score. */}
              <div className="grid gap-4 md:grid-cols-2">
                <section className="gmp-card gmp-stagger p-5 sm:p-6" style={{ animationDelay: "70ms" }} aria-label="Today's nutrition">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="gmp-eyebrow">Food today</p>
                      <p className="tabular-nums mt-1.5 text-2xl font-extrabold tracking-tight">
                        <CountUp value={todayCalories} />
                        <span className="text-sm font-semibold text-[var(--text-secondary)]">
                          {" "}
                          / {calorieTarget.toLocaleString("en-IN")} kcal
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveNav("nutrition")}
                      className="gmp-btn-secondary min-h-0 shrink-0 px-3.5 py-2 text-xs"
                    >
                      Log meal
                    </button>
                  </div>

                  <div
                    className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]"
                    role="progressbar"
                    aria-valuenow={Math.min(100, Math.round((todayCalories / calorieTarget) * 100))}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Calories eaten against today's target"
                  >
                    <div
                      className="gmp-progress-fill h-full rounded-full bg-lime-400"
                      style={{
                        width: `${Math.min(100, Math.round((todayCalories / calorieTarget) * 100))}%`,
                      }}
                    />
                  </div>

                  {mealsLoggedToday === 0 ? (
                    <p className="mt-3 text-sm text-[var(--text-secondary)]">
                      No meals logged yet today. Add your first meal to see calories and protein
                      here.
                    </p>
                  ) : (
                    <p className="tabular-nums mt-3 text-sm text-[var(--text-secondary)]">
                      {Math.max(0, calorieTarget - Math.round(todayCalories)).toLocaleString("en-IN")}{" "}
                      kcal left · Protein {Math.round(todayProtein)}g of {proteinTarget}g
                    </p>
                  )}

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border-color)] pt-3">
                    <p className="tabular-nums flex items-center gap-1.5 text-sm font-medium">
                      <Droplets className="h-4 w-4 text-lime-600 dark:text-lime-400" />
                      Water {(waterMl / 1000).toFixed(1)}L
                      <span className="font-normal text-[var(--text-secondary)]">of 2.0L</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => handleAddWater(250)}
                      className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold transition-colors hover:border-lime-500 active:scale-[0.98]"
                    >
                      + 250 ml
                    </button>
                  </div>
                </section>

                <section className="gmp-card gmp-stagger p-5 sm:p-6" style={{ animationDelay: "140ms" }} aria-label="Daily fitness score">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                  <p className="gmp-eyebrow">Daily fitness score</p>
                  <p className="tabular-nums mt-1.5 text-4xl font-extrabold tracking-tight">
                    <CountUp value={fitnessScore} />
                    <span className="text-base font-semibold text-[var(--text-secondary)]">
                      {" "}
                      / 100
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    Points for what you actually do today — workout, protein, streak and water.
                    Nothing is given for free.
                  </p>
                    </div>
                    <svg viewBox="0 0 72 72" className="h-[72px] w-[72px] shrink-0" role="img" aria-label={`Daily fitness score ${fitnessScore} of 100`}>
                      <circle cx="36" cy="36" r="30" fill="none" stroke="var(--bg-elevated)" strokeWidth="7" />
                      <circle
                        cx="36" cy="36" r="30" fill="none"
                        stroke="var(--accent)" strokeWidth="7" strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 30}
                        strokeDashoffset={2 * Math.PI * 30 * (1 - fitnessScore / 100)}
                        transform="rotate(-90 36 36)"
                        className="gmp-ring-fill"
                      />
                      <text x="36" y="41" textAnchor="middle" className="fill-current text-lg font-extrabold">
                        {fitnessScore}
                      </text>
                    </svg>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowScoreInfo((v) => !v)}
                    aria-expanded={showScoreInfo}
                    className="mt-3 flex items-center gap-1 text-sm font-semibold text-lime-700 hover:underline dark:text-lime-400"
                  >
                    How is this calculated?
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${showScoreInfo ? "rotate-180" : ""}`}
                    />
                  </button>

                  {showScoreInfo && (
                    <ul className="mt-3 space-y-2 border-t border-[var(--border-color)] pt-3 text-sm">
                      {scoreParts.map((part) => (
                        <li key={part.label} className="flex items-baseline justify-between gap-3">
                          <span>
                            <span className="font-medium">{part.label}</span>{" "}
                            <span className="text-[var(--text-secondary)]">— {part.detail}</span>
                          </span>
                          <span className="tabular-nums shrink-0 font-semibold">
                            {part.earned}
                            <span className="font-normal text-[var(--text-secondary)]">
                              /{part.max}
                            </span>
                          </span>
                        </li>
                      ))}
                      <li className="pt-1 text-xs text-[var(--text-secondary)]">
                        It is a simple daily habit check, not a medical measure. A low score in the
                        morning is normal — it climbs as you train, eat and drink.
                      </li>
                    </ul>
                  )}

                  <p className="mt-4 border-t border-[var(--border-color)] pt-3 text-sm text-[var(--text-secondary)]">
                    Tonight: aim for {profile.sleepHours}+ hours of sleep to recover.
                  </p>
                </section>
              </div>

              {/* 3. Coach tips. */}
              <button
                type="button"
                onClick={() => setActiveNav("buddy")}
                className="gmp-card flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:border-lime-500 sm:p-6"
              >
                <div>
                  <p className="gmp-eyebrow">Gym Buddy</p>
                  <h3 className="mt-1.5 text-base font-bold tracking-tight">
                    Questions on form, food or motivation?
                  </h3>
                  <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                    Ask your coach — for example, how to hit your protein target with vegetarian
                    meals.
                  </p>
                </div>
                <Bot className="h-8 w-8 shrink-0 text-lime-600 dark:text-lime-400" />
              </button>
            </div>
          )}

          {activeNav === "workouts" && (
            <WorkoutModule profile={profile} history={workouts} onSaveWorkout={handleSaveWorkout} />
          )}
          {activeNav === "library" && <ExerciseLibraryModule initialMode="library" />}
          {activeNav === "muscles" && <ExerciseLibraryModule initialMode="muscles" />}
          {activeNav === "nutrition" && (
            <NutritionModule
              profile={profile}
              foodLogs={foodLogs}
              waterMl={waterMl}
              onAddFood={handleAddFood}
              onRemoveFood={handleRemoveFood}
              onAddWater={handleAddWater}
            />
          )}
          {activeNav === "progress" && (
            <ProgressModule
              profile={profile}
              progress={progress}
              workouts={workouts}
              onAddProgress={handleAddProgress}
            />
          )}
          {activeNav === "challenges" && (
            <ChallengesModule
              profile={profile}
              challenges={challenges}
              badges={badges}
              workouts={workouts}
            />
          )}
          {activeNav === "buddy" && <GymBuddyModule profile={profile} />}
          {activeNav === "profile" && (
            <ProfileModule
              profile={profile}
              onProfileUpdate={setProfile}
              theme={theme}
              onToggleTheme={toggleTheme}
              onResetApp={handleResetApp}
            />
          )}
        </div>
      </main>

      {/* Mobile bottom navigation: 5 tabs, full labels */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 flex items-stretch justify-around border-t border-[var(--border-color)] bg-[var(--bg-card)]/95 px-1 pb-[max(0.375rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur lg:hidden"
        aria-label="Main"
      >
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveNav(item.id)}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-[44px] flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[11px] font-semibold transition-colors ${
                active
                  ? "text-lime-700 dark:text-lime-400"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-2 top-0.5 h-7 rounded-full bg-lime-400/15 transition-all duration-300 ${
                  active ? "scale-100 opacity-100" : "scale-75 opacity-0"
                }`}
              />
              <Icon key={active ? "active" : "idle"} className={`relative h-5 w-5 ${active ? "gmp-pop" : ""}`} />
              <span className="relative whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
