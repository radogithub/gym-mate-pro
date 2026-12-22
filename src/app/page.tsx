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
import {
  Activity,
  BookOpen,
  Bot,
  Dumbbell,
  Flame,
  Home,
  Sparkles,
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

export default function GymMateProApp() {
  const [hydrated, setHydrated] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [activeNav, setActiveNav] = useState<NavSection>("home");
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [foodLogs, setFoodLogs] = useState<LoggedFoodEntry[]>([]);
  const [progress, setProgress] = useState<ProgressEntry[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>(DEFAULT_CHALLENGES);
  const [badges, setBadges] = useState<AchievementBadge[]>(DEFAULT_BADGES);
  const [waterMl, setWaterMl] = useState(0);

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
    // Integrity guard: a session with no logged sets earns no XP,
    // streak, challenge progress or badges.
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
    return <div className="min-h-screen bg-slate-950" />;
  }

  if (!profile || !profile.onboardingCompleted) {
    return <OnboardingFlow onComplete={handleOnboardingComplete} />;
  }

  const fitnessScore = Math.min(
    100,
    40 + (workouts.some((w) => w.date === today) ? 30 : 0) + (todayProtein >= (nutritionTargets?.proteinG || 80) * 0.7 ? 20 : 10) + Math.min(10, profile.streakDays * 2)
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--border-color)] bg-[var(--bg-card)] p-4 lg:flex">
        <div className="mb-6 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-slate-950">
            <Dumbbell className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight">GYM MATE PRO</h1>
            <p className="text-[10px] text-slate-400">Workout & Nutrition Coach</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-blue-600 text-slate-950 shadow-sm"
                    : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/70"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-4 rounded-2xl bg-slate-100 p-3 text-xs dark:bg-slate-800/80">
          <p className="font-bold">Level {profile.level} • {profile.xp} XP</p>
          <p className="text-slate-500 dark:text-slate-400">{profile.streakDays}-day streak 🔥</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pb-24 lg:pb-8">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[var(--border-color)] bg-[var(--bg-card)]/90 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center gap-2 lg:hidden">
            <Dumbbell className="h-5 w-5 text-blue-500" />
            <span className="font-extrabold tracking-tight">GYM MATE PRO</span>
          </div>
          <h2 className="hidden text-lg font-bold lg:block">
            {NAV_ITEMS.find((n) => n.id === activeNav)?.label}
          </h2>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="flex items-center gap-1 rounded-full bg-lime-500/15 px-3 py-1 text-lime-500">
              <Flame className="h-3.5 w-3.5" /> {profile.streakDays}d Streak
            </span>
            <button
              type="button"
              onClick={() => setActiveNav("profile")}
              className="rounded-full bg-blue-600/15 px-3 py-1 text-blue-500"
            >
              {profile.name}
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-5xl p-4 lg:p-8">
          {activeNav === "home" && (
            <div className="space-y-6">
              {/* Fitnest-Style Hero: Electric Lime Calorie Gauge + Daily Score */}
              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex flex-col justify-between rounded-3xl bg-lime-400 p-6 text-slate-950 shadow-lg md:col-span-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="rounded-full bg-slate-950/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
                        {goalLabel(profile.primaryGoal)}
                      </span>
                      <h2 className="mt-3 text-2xl font-extrabold">Your Daily Calories</h2>
                      <p className="text-xs font-medium text-slate-800">
                        {Math.round(todayCalories)} eaten • {Math.max(0, (nutritionTargets?.targetCalories || 2000) - Math.round(todayCalories))} kcal remaining
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-black">{nutritionTargets?.targetCalories}</p>
                      <p className="text-[11px] font-bold uppercase">kcal target</p>
                    </div>
                  </div>

                  {/* Semi-circular progress bar */}
                  <div className="mt-5">
                    <div className="h-3 w-full overflow-hidden rounded-full bg-slate-950/15">
                      <div
                        className="h-full rounded-full bg-slate-950 transition-all duration-500"
                        style={{
                          width: `${Math.min(100, Math.round((todayCalories / (nutritionTargets?.targetCalories || 2000)) * 100))}%`,
                        }}
                      />
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs font-bold">
                      <span>Protein: {Math.round(todayProtein)}g / {nutritionTargets?.proteinG}g</span>
                      <button
                        type="button"
                        onClick={() => setActiveNav("nutrition")}
                        className="rounded-full bg-slate-950 px-3 py-1 text-lime-400 hover:bg-slate-800"
                      >
                        Log Meal →
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Daily Fitness Score</p>
                    <p className="mt-2 text-4xl font-black text-lime-500">{fitnessScore}</p>
                    <p className="text-xs text-slate-500">out of 100</p>
                  </div>
                  <div className="mt-4 rounded-2xl bg-slate-100 p-3 text-xs dark:bg-slate-800/80">
                    <p className="font-semibold">Recovery Reminder</p>
                    <p className="text-slate-500 dark:text-slate-400">Aim for {profile.sleepHours}+ hrs sleep tonight.</p>
                  </div>
                </div>
              </div>

              {/* Today's Exercise & Coach Buddy Cards */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center justify-between rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <div>
                    <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-blue-500">
                      Today&apos;s Exercise
                    </span>
                    <h3 className="mt-2 text-lg font-bold capitalize">{profile.fitnessLevel} {profile.location} Session</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {profile.workoutDurationMin} Minutes • Adaptive Split
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveNav("workouts")}
                    className="rounded-2xl bg-lime-400 px-4 py-3 text-xs font-extrabold text-slate-950 hover:bg-lime-300"
                  >
                    Start →
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveNav("buddy")}
                  className="flex items-center justify-between rounded-3xl border border-slate-200 bg-white p-6 text-left transition hover:border-blue-500/50 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-lime-500">
                      <Sparkles className="h-4 w-4" /> Coach Tips
                    </p>
                    <h3 className="mt-1 text-base font-bold">Need form tips or motivation?</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      &ldquo;Master form before adding weight. Tap to chat!&rdquo;
                    </p>
                  </div>
                  <Bot className="h-8 w-8 shrink-0 text-blue-500" />
                </button>
              </div>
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
              theme={theme}
              onToggleTheme={toggleTheme}
              onResetApp={handleResetApp}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation: 5 tabs, full labels, no truncation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-stretch justify-around border-t border-[var(--border-color)] bg-[var(--bg-card)]/95 px-1 py-1.5 backdrop-blur lg:hidden">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveNav(item.id)}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[44px] flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[11px] font-semibold ${
                active ? "text-lime-400" : "text-slate-400"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
