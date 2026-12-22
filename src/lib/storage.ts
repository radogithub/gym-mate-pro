import {
  AchievementBadge,
  Challenge,
  LoggedFoodEntry,
  ProgressEntry,
  ThemeMode,
  UserProfile,
  WorkoutSession,
} from "@/types";
import { idbStorage } from "./indexedDB";

let migrationDone = false;

async function ensureMigration(): Promise<void> {
  if (!migrationDone && typeof window !== "undefined") {
    await idbStorage.migrateFromLocalStorage();
    migrationDone = true;
  }
}

export const storage = {
  async getProfile(): Promise<UserProfile | null> {
    await ensureMigration();
    return idbStorage.getProfile();
  },

  async saveProfile(profile: UserProfile): Promise<void> {
    await ensureMigration();
    return idbStorage.saveProfile(profile);
  },

  async getWorkouts(): Promise<WorkoutSession[]> {
    await ensureMigration();
    return idbStorage.getWorkouts();
  },

  async saveWorkouts(sessions: WorkoutSession[]): Promise<void> {
    await ensureMigration();
    return idbStorage.saveWorkouts(sessions);
  },

  async addWorkout(session: WorkoutSession): Promise<void> {
    await ensureMigration();
    return idbStorage.addWorkout(session);
  },

  async deleteWorkout(id: string): Promise<void> {
    await ensureMigration();
    return idbStorage.deleteWorkout(id);
  },

  async getFoodLogs(): Promise<LoggedFoodEntry[]> {
    await ensureMigration();
    return idbStorage.getFoodLogs();
  },

  async saveFoodLogs(logs: LoggedFoodEntry[]): Promise<void> {
    await ensureMigration();
    return idbStorage.saveFoodLogs(logs);
  },

  async addFoodLog(log: LoggedFoodEntry): Promise<void> {
    await ensureMigration();
    return idbStorage.addFoodLog(log);
  },

  async deleteFoodLog(id: string): Promise<void> {
    await ensureMigration();
    return idbStorage.deleteFoodLog(id);
  },

  async getFoodLogsByDate(date: string): Promise<LoggedFoodEntry[]> {
    await ensureMigration();
    return idbStorage.getFoodLogsByDate(date);
  },

  async getProgress(): Promise<ProgressEntry[]> {
    await ensureMigration();
    return idbStorage.getProgress();
  },

  async saveProgress(entries: ProgressEntry[]): Promise<void> {
    await ensureMigration();
    return idbStorage.saveProgress(entries);
  },

  async addProgress(entry: ProgressEntry): Promise<void> {
    await ensureMigration();
    return idbStorage.addProgress(entry);
  },

  async getChallenges(defaults: Challenge[]): Promise<Challenge[]> {
    await ensureMigration();
    return idbStorage.getChallenges(defaults);
  },

  async saveChallenges(challenges: Challenge[]): Promise<void> {
    await ensureMigration();
    return idbStorage.saveChallenges(challenges);
  },

  async getBadges(defaults: AchievementBadge[]): Promise<AchievementBadge[]> {
    await ensureMigration();
    return idbStorage.getBadges(defaults);
  },

  async saveBadges(badges: AchievementBadge[]): Promise<void> {
    await ensureMigration();
    return idbStorage.saveBadges(badges);
  },

  async getTheme(): Promise<ThemeMode> {
    await ensureMigration();
    return idbStorage.getTheme();
  },

  async saveTheme(theme: ThemeMode): Promise<void> {
    await ensureMigration();
    return idbStorage.saveTheme(theme);
  },

  async getWaterMl(date: string): Promise<number> {
    await ensureMigration();
    return idbStorage.getWaterMl(date);
  },

  async saveWaterMl(date: string, ml: number): Promise<void> {
    await ensureMigration();
    return idbStorage.saveWaterMl(date, ml);
  },

  async exportAllData(): Promise<string> {
    await ensureMigration();
    return idbStorage.exportAllData();
  },

  // In-progress workout: kept in localStorage so it survives tab
  // switches, reloads and phone locks. Shape is versioned for safety.
  saveInProgressWorkout(session: WorkoutSession, elapsedSec: number): void {
    try {
      window.localStorage.setItem(
        "gym-mate-pro:in-progress-workout",
        JSON.stringify({ v: 1, session, elapsedSec, savedAt: Date.now() })
      );
    } catch {
      // storage full/unavailable: session simply will not resume
    }
  },

  getInProgressWorkout(): { session: WorkoutSession; elapsedSec: number } | null {
    try {
      const raw = window.localStorage.getItem("gym-mate-pro:in-progress-workout");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed?.v !== 1 || !parsed.session?.exercises) return null;
      return { session: parsed.session, elapsedSec: parsed.elapsedSec ?? 0 };
    } catch {
      return null;
    }
  },

  clearInProgressWorkout(): void {
    try {
      window.localStorage.removeItem("gym-mate-pro:in-progress-workout");
    } catch {
      // ignore
    }
  },

  async clearAllData(): Promise<void> {
    this.clearInProgressWorkout();
    await ensureMigration();
    return idbStorage.clearAllData();
  },
};