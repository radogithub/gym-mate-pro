import { openDB, DBSchema, IDBPDatabase } from "idb";
import {
  AchievementBadge,
  Challenge,
  LoggedFoodEntry,
  ProgressEntry,
  ThemeMode,
  UserProfile,
  WorkoutSession,
} from "@/types";

interface GymMateDB extends DBSchema {
  profile: {
    key: string;
    value: UserProfile;
  };
  workouts: {
    key: string;
    value: WorkoutSession;
    indexes: { "by-date": string };
  };
  foodLogs: {
    key: string;
    value: LoggedFoodEntry;
    indexes: { "by-date": string; "by-meal": string };
  };
  progress: {
    key: string;
    value: ProgressEntry;
    indexes: { "by-date": string };
  };
  challenges: {
    key: string;
    value: Challenge;
  };
  badges: {
    key: string;
    value: AchievementBadge;
  };
  settings: {
    key: string;
    value: ThemeMode;
  };
  waterTracking: {
    key: string;
    value: Record<string, number>;
  };
}

const DB_NAME = "gym-mate-pro";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<GymMateDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<GymMateDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("profile")) {
          db.createObjectStore("profile");
        }
        if (!db.objectStoreNames.contains("workouts")) {
          const workoutStore = db.createObjectStore("workouts", { keyPath: "id" });
          workoutStore.createIndex("by-date", "date");
        }
        if (!db.objectStoreNames.contains("foodLogs")) {
          const foodStore = db.createObjectStore("foodLogs", { keyPath: "id" });
          foodStore.createIndex("by-date", "date");
          foodStore.createIndex("by-meal", "mealSlot");
        }
        if (!db.objectStoreNames.contains("progress")) {
          const progressStore = db.createObjectStore("progress", { keyPath: "id" });
          progressStore.createIndex("by-date", "date");
        }
        if (!db.objectStoreNames.contains("challenges")) {
          db.createObjectStore("challenges", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("badges")) {
          db.createObjectStore("badges", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("settings")) {
          db.createObjectStore("settings");
        }
        if (!db.objectStoreNames.contains("waterTracking")) {
          db.createObjectStore("waterTracking");
        }
      },
    });
  }
  return dbPromise;
}

const KEYS = {
  PROFILE: "profile",
  WORKOUTS: "workouts",
  FOOD_LOGS: "foodLogs",
  PROGRESS: "progress",
  CHALLENGES: "challenges",
  BADGES: "badges",
  THEME: "theme",
  WATER_ML: "water_ml",
} as const;

export const idbStorage = {
  async getProfile(): Promise<UserProfile | null> {
    const db = await getDB();
    return (await db.get("profile", KEYS.PROFILE)) ?? null;
  },

  async saveProfile(profile: UserProfile): Promise<void> {
    const db = await getDB();
    await db.put("profile", profile, KEYS.PROFILE);
  },

  async getWorkouts(): Promise<WorkoutSession[]> {
    const db = await getDB();
    return await db.getAll("workouts");
  },

  async saveWorkouts(sessions: WorkoutSession[]): Promise<void> {
    const db = await getDB();
    const tx = db.transaction("workouts", "readwrite");
    await Promise.all([
      ...sessions.map((s) => tx.store.put(s)),
      tx.done,
    ]);
  },

  async addWorkout(session: WorkoutSession): Promise<void> {
    const db = await getDB();
    await db.put("workouts", session);
  },

  async deleteWorkout(id: string): Promise<void> {
    const db = await getDB();
    await db.delete("workouts", id);
  },

  async getFoodLogs(): Promise<LoggedFoodEntry[]> {
    const db = await getDB();
    return await db.getAll("foodLogs");
  },

  async saveFoodLogs(logs: LoggedFoodEntry[]): Promise<void> {
    const db = await getDB();
    const tx = db.transaction("foodLogs", "readwrite");
    await Promise.all([
      ...logs.map((l) => tx.store.put(l)),
      tx.done,
    ]);
  },

  async addFoodLog(log: LoggedFoodEntry): Promise<void> {
    const db = await getDB();
    await db.put("foodLogs", log);
  },

  async deleteFoodLog(id: string): Promise<void> {
    const db = await getDB();
    await db.delete("foodLogs", id);
  },

  async getFoodLogsByDate(date: string): Promise<LoggedFoodEntry[]> {
    const db = await getDB();
    return await db.getAllFromIndex("foodLogs", "by-date", date);
  },

  async getProgress(): Promise<ProgressEntry[]> {
    const db = await getDB();
    return await db.getAll("progress");
  },

  async saveProgress(entries: ProgressEntry[]): Promise<void> {
    const db = await getDB();
    const tx = db.transaction("progress", "readwrite");
    await Promise.all([
      ...entries.map((e) => tx.store.put(e)),
      tx.done,
    ]);
  },

  async addProgress(entry: ProgressEntry): Promise<void> {
    const db = await getDB();
    await db.put("progress", entry);
  },

  async getChallenges(defaults: Challenge[]): Promise<Challenge[]> {
    const db = await getDB();
    const stored = await db.getAll("challenges");
    if (stored.length === 0) {
      const tx = db.transaction("challenges", "readwrite");
      await Promise.all([
        ...defaults.map((c) => tx.store.put(c)),
        tx.done,
      ]);
      return defaults;
    }
    return stored;
  },

  async saveChallenges(challenges: Challenge[]): Promise<void> {
    const db = await getDB();
    const tx = db.transaction("challenges", "readwrite");
    await Promise.all([
      ...challenges.map((c) => tx.store.put(c)),
      tx.done,
    ]);
  },

  async getBadges(defaults: AchievementBadge[]): Promise<AchievementBadge[]> {
    const db = await getDB();
    const stored = await db.getAll("badges");
    if (stored.length === 0) {
      const tx = db.transaction("badges", "readwrite");
      await Promise.all([
        ...defaults.map((b) => tx.store.put(b)),
        tx.done,
      ]);
      return defaults;
    }
    return stored;
  },

  async saveBadges(badges: AchievementBadge[]): Promise<void> {
    const db = await getDB();
    const tx = db.transaction("badges", "readwrite");
    await Promise.all([
      ...badges.map((b) => tx.store.put(b)),
      tx.done,
    ]);
  },

  async getTheme(): Promise<ThemeMode> {
    const db = await getDB();
    const value = await db.get("settings", KEYS.THEME);
    return (value as ThemeMode) ?? "dark";
  },

  async saveTheme(theme: ThemeMode): Promise<void> {
    const db = await getDB();
    await db.put("settings", theme, KEYS.THEME);
  },

  async getWaterMl(date: string): Promise<number> {
    const db = await getDB();
    const map = (await db.get("waterTracking", KEYS.WATER_ML)) ?? {};
    return map[date] ?? 0;
  },

  async saveWaterMl(date: string, ml: number): Promise<void> {
    const db = await getDB();
    const map = (await db.get("waterTracking", KEYS.WATER_ML)) ?? {};
    map[date] = ml;
    await db.put("waterTracking", map, KEYS.WATER_ML);
  },

  async exportAllData(): Promise<string> {
    const [
      profile,
      workouts,
      foodLogs,
      progress,
      challenges,
      badges,
      theme,
      waterMl,
    ] = await Promise.all([
      this.getProfile(),
      this.getWorkouts(),
      this.getFoodLogs(),
      this.getProgress(),
      this.getChallenges([]),
      this.getBadges([]),
      this.getTheme(),
      this.getWaterMl(""),
    ]);

    return JSON.stringify(
      {
        profile,
        workouts,
        foodLogs,
        progress,
        challenges,
        badges,
        theme,
        waterMl,
        exportedAt: new Date().toISOString(),
      },
      null,
      2
    );
  },

  async clearAllData(): Promise<void> {
    const db = await getDB();
    const tx = db.transaction(
      ["profile", "workouts", "foodLogs", "progress", "challenges", "badges", "settings", "waterTracking"],
      "readwrite"
    );
    await Promise.all([
      tx.objectStore("profile").clear(),
      tx.objectStore("workouts").clear(),
      tx.objectStore("foodLogs").clear(),
      tx.objectStore("progress").clear(),
      tx.objectStore("challenges").clear(),
      tx.objectStore("badges").clear(),
      tx.objectStore("settings").clear(),
      tx.objectStore("waterTracking").clear(),
      tx.done,
    ]);
  },

  async migrateFromLocalStorage(): Promise<void> {
    if (typeof window === "undefined") return;

    const hasMigrated = await this.getTheme().then(() => true).catch(() => false);
    if (hasMigrated) return;

    const profile = localStorage.getItem("gmp_profile_v1");
    const workouts = localStorage.getItem("gmp_workouts_v1");
    const foodLogs = localStorage.getItem("gmp_food_logs_v1");
    const progress = localStorage.getItem("gmp_progress_v1");
    const challenges = localStorage.getItem("gmp_challenges_v1");
    const badges = localStorage.getItem("gmp_badges_v1");
    const theme = localStorage.getItem("gmp_theme_v1");
    const waterMl = localStorage.getItem("gmp_water_ml_v1");

    if (profile) await this.saveProfile(JSON.parse(profile));
    if (workouts) await this.saveWorkouts(JSON.parse(workouts));
    if (foodLogs) await this.saveFoodLogs(JSON.parse(foodLogs));
    if (progress) await this.saveProgress(JSON.parse(progress));
    if (challenges) await this.saveChallenges(JSON.parse(challenges));
    if (badges) await this.saveBadges(JSON.parse(badges));
    if (theme) await this.saveTheme(JSON.parse(theme));
    if (waterMl) await this.saveWaterMl("", JSON.parse(waterMl));

    localStorage.removeItem("gmp_profile_v1");
    localStorage.removeItem("gmp_workouts_v1");
    localStorage.removeItem("gmp_food_logs_v1");
    localStorage.removeItem("gmp_progress_v1");
    localStorage.removeItem("gmp_challenges_v1");
    localStorage.removeItem("gmp_badges_v1");
    localStorage.removeItem("gmp_theme_v1");
    localStorage.removeItem("gmp_water_ml_v1");
  },
};