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

/** Local-only "notify me about Pro" interest flag (Phase 2). */
export interface ProInterest {
  interested: boolean;
  /** Optional; stored on this device only until accounts launch. */
  email?: string;
  savedAt: string;
}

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

  // --- Phase 2 additive helpers (trust/settings/login) ---
  // Small flags kept in localStorage; they never leave the device
  // unless the user later signs in and explicitly syncs.

  /** Timestamp (ISO) of the last profile edit, for latest-wins merge. */
  getProfileUpdatedAt(): string | null {
    try {
      return window.localStorage.getItem("gym-mate-pro:profile-updated-at");
    } catch {
      return null;
    }
  },

  stampProfileUpdatedAt(at: string = new Date().toISOString()): void {
    try {
      window.localStorage.setItem("gym-mate-pro:profile-updated-at", at);
    } catch {
      // ignore: merge falls back to snapshot export time
    }
  },

  getProInterest(): ProInterest | null {
    try {
      const raw = window.localStorage.getItem("gym-mate-pro:pro-interest");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.savedAt !== "string") return null;
      return {
        interested: Boolean(parsed.interested),
        email: typeof parsed.email === "string" ? parsed.email : undefined,
        savedAt: parsed.savedAt,
      };
    } catch {
      return null;
    }
  },

  saveProInterest(interest: ProInterest): void {
    try {
      window.localStorage.setItem("gym-mate-pro:pro-interest", JSON.stringify(interest));
    } catch {
      // ignore
    }
  },

  clearProInterest(): void {
    try {
      window.localStorage.removeItem("gym-mate-pro:pro-interest");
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