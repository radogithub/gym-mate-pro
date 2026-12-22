/**
 * Gym Mate Pro — optional account login (Phase 2, zero-spend).
 *
 * Provider: Supabase Auth (free tier) via plain fetch() REST calls.
 * No SDK dependency, no server code: safe for Next.js static export.
 *
 * Guest mode is the default and stays fully functional. Login only
 * activates when BOTH env vars are present at build time:
 *   NEXT_PUBLIC_SUPABASE_URL       e.g. https://<project-ref>.supabase.co
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY  the project's anon / publishable key
 * (NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is also accepted.)
 * The anon/publishable key is designed to be public; data safety comes
 * from Row Level Security policies, never from hiding this key.
 * NEVER put the service_role key in a NEXT_PUBLIC_ variable.
 *
 * Signing out removes only the auth session. All local app data
 * (profile, workouts, food logs, progress) stays on the device.
 *
 * Cloud sync (optional, after login) stores one JSON snapshot per user
 * in a `user_snapshots` table via PostgREST. Create it once in the
 * Supabase SQL editor:
 *
 *   create table public.user_snapshots (
 *     user_id uuid primary key references auth.users (id) on delete cascade,
 *     snapshot jsonb not null,
 *     updated_at timestamptz not null default now()
 *   );
 *   alter table public.user_snapshots enable row level security;
 *   create policy "own snapshot read"   on public.user_snapshots
 *     for select using (auth.uid() = user_id);
 *   create policy "own snapshot insert" on public.user_snapshots
 *     for insert with check (auth.uid() = user_id);
 *   create policy "own snapshot update" on public.user_snapshots
 *     for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
 *
 * Until that table exists, sync calls fail gracefully and local data
 * is untouched.
 */

import { storage } from "./storage";
import type {
  AchievementBadge,
  Challenge,
  LoggedFoodEntry,
  ProgressEntry,
  ThemeMode,
  UserProfile,
  WorkoutSession,
} from "@/types";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  "";

const SESSION_KEY = "gym-mate-pro:auth-session:v1";
const PKCE_VERIFIER_KEY = "gym-mate-pro:auth-pkce-verifier";
export const AUTH_CHANGED_EVENT = "gym-mate-pro:auth-changed";
export const PROFILE_UPDATED_EVENT = "gym-mate-pro:profile-updated";

export interface AuthUser {
  id: string;
  email?: string;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  /** Epoch milliseconds when the access token expires. */
  expiresAt: number;
  user: AuthUser;
}

export function isAuthConfigured(): boolean {
  return SUPABASE_URL.startsWith("https://") && SUPABASE_KEY.length > 20;
}

function emitAuthChanged(): void {
  try {
    window.dispatchEvent(new CustomEvent(AUTH_CHANGED_EVENT));
  } catch {
    // non-browser context
  }
}

// ---------------------------------------------------------------- session

export function getStoredSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.accessToken || !parsed?.refreshToken || !parsed?.user?.id) return null;
    return parsed as AuthSession;
  } catch {
    return null;
  }
}

function storeSession(session: AuthSession | null): void {
  try {
    if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // storage unavailable: session simply will not persist
  }
  emitAuthChanged();
}

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  expires_at?: number;
  user?: { id: string; email?: string };
}

function sessionFromTokenResponse(data: TokenResponse, fallbackUser?: AuthUser): AuthSession {
  const expiresAt = data.expires_at
    ? data.expires_at * 1000
    : Date.now() + (data.expires_in ?? 3600) * 1000;
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt,
    user: data.user?.id
      ? { id: data.user.id, email: data.user.email }
      : fallbackUser ?? { id: "unknown" },
  };
}

async function authFetch(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`${SUPABASE_URL}/auth/v1${path}`, {
    ...init,
    headers: {
      apikey: SUPABASE_KEY,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
}

async function readError(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    const msg = body?.msg || body?.message || body?.error_description || body?.error;
    if (typeof msg === "string" && msg) return msg;
  } catch {
    // non-JSON error body
  }
  return fallback;
}

/** Refresh the access token if it is expired or about to expire. */
export async function getValidSession(): Promise<AuthSession | null> {
  const session = getStoredSession();
  if (!session || !isAuthConfigured()) return session;
  if (session.expiresAt - Date.now() > 60_000) return session;
  try {
    const res = await authFetch("/token?grant_type=refresh_token", {
      method: "POST",
      body: JSON.stringify({ refresh_token: session.refreshToken }),
    });
    if (!res.ok) {
      // Refresh token rejected (revoked/expired): sign out locally,
      // keep all local app data.
      storeSession(null);
      return null;
    }
    const refreshed = sessionFromTokenResponse(await res.json(), session.user);
    storeSession(refreshed);
    return refreshed;
  } catch {
    // Offline: keep the stored session; guest/local data still works.
    return session;
  }
}

// ------------------------------------------------------------------- PKCE

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function createPkceChallenge(): Promise<string> {
  const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)));
  try {
    window.sessionStorage.setItem(PKCE_VERIFIER_KEY, verifier);
  } catch {
    // sessionStorage unavailable: implicit-flow fallback still handled
  }
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return base64Url(new Uint8Array(digest));
}

function redirectTarget(): string {
  // Single-page static app: always return to the app root. The session
  // in the return URL is captured on load (see initAuthFromUrl below).
  return `${window.location.origin}${window.location.pathname}`;
}

// -------------------------------------------------------------- sign-in

export async function sendMagicLink(email: string): Promise<void> {
  if (!isAuthConfigured()) throw new Error("Login is not configured yet.");
  const challenge = await createPkceChallenge();
  const res = await authFetch(
    `/otp?redirect_to=${encodeURIComponent(redirectTarget())}`,
    {
      method: "POST",
      body: JSON.stringify({
        email: email.trim(),
        create_user: true,
        code_challenge: challenge,
        code_challenge_method: "s256",
      }),
    }
  );
  if (!res.ok) {
    throw new Error(
      await readError(
        res,
        "Could not send the sign-in link. Please wait a minute and try again."
      )
    );
  }
}

export async function signInWithGoogle(): Promise<void> {
  if (!isAuthConfigured()) throw new Error("Login is not configured yet.");
  const challenge = await createPkceChallenge();
  const params = new URLSearchParams({
    provider: "google",
    redirect_to: redirectTarget(),
    code_challenge: challenge,
    code_challenge_method: "s256",
  });
  window.location.assign(`${SUPABASE_URL}/auth/v1/authorize?${params.toString()}`);
}

/**
 * Capture a session returning from a magic link / Google sign-in.
 * Handles both PKCE (?code=...) and implicit (#access_token=...) returns,
 * then strips credentials from the URL. Safe to call on every load.
 * Returns an error message if the provider sent one back.
 */
export async function initAuthFromUrl(): Promise<string | null> {
  if (typeof window === "undefined" || !isAuthConfigured()) return null;
  const url = new URL(window.location.href);
  const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
  const providerError =
    url.searchParams.get("error_description") || hash.get("error_description");
  const code = url.searchParams.get("code");
  const accessToken = hash.get("access_token");
  if (!code && !accessToken && !providerError) return null;

  const cleanUrl = () => {
    url.searchParams.delete("code");
    url.searchParams.delete("error");
    url.searchParams.delete("error_description");
    url.hash = "";
    window.history.replaceState(null, "", url.toString());
  };

  if (providerError) {
    cleanUrl();
    return providerError;
  }

  try {
    if (code) {
      let verifier: string | null = null;
      try {
        verifier = window.sessionStorage.getItem(PKCE_VERIFIER_KEY);
        window.sessionStorage.removeItem(PKCE_VERIFIER_KEY);
      } catch {
        // ignore
      }
      if (!verifier) {
        cleanUrl();
        return "This sign-in link was opened in a different browser. Please request a new link here.";
      }
      const res = await authFetch("/token?grant_type=pkce", {
        method: "POST",
        body: JSON.stringify({ auth_code: code, code_verifier: verifier }),
      });
      if (!res.ok) {
        cleanUrl();
        return await readError(res, "Sign-in link expired. Please request a new one.");
      }
      storeSession(sessionFromTokenResponse(await res.json()));
    } else if (accessToken) {
      const refreshToken = hash.get("refresh_token") ?? "";
      const expiresIn = Number(hash.get("expires_in") ?? 3600);
      const userRes = await authFetch("/user", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!userRes.ok) {
        cleanUrl();
        return "Could not complete sign-in. Please try again.";
      }
      const user = await userRes.json();
      storeSession({
        accessToken,
        refreshToken,
        expiresAt: Date.now() + expiresIn * 1000,
        user: { id: user.id, email: user.email },
      });
    }
    cleanUrl();
    return null;
  } catch {
    cleanUrl();
    return "Network error while signing in. Your local data is safe; please try again.";
  }
}

/** Sign out of the account only. Local app data is never deleted here. */
export async function signOut(): Promise<void> {
  const session = getStoredSession();
  storeSession(null);
  if (session && isAuthConfigured()) {
    try {
      await authFetch("/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.accessToken}` },
        body: JSON.stringify({}),
      });
    } catch {
      // best effort: local session is already cleared
    }
  }
}

// ------------------------------------------------- local snapshot & merge

export interface LocalSnapshot {
  version: 1;
  exportedAt: string;
  /** Last profile edit time (ISO), used for latest-profile-wins merge. */
  profileUpdatedAt: string | null;
  profile: UserProfile | null;
  workouts: WorkoutSession[];
  foodLogs: LoggedFoodEntry[];
  progress: ProgressEntry[];
  challenges: Challenge[];
  badges: AchievementBadge[];
  theme: ThemeMode;
}

export async function exportLocalSnapshot(): Promise<LocalSnapshot> {
  const [profile, workouts, foodLogs, progress, challenges, badges, theme] =
    await Promise.all([
      storage.getProfile(),
      storage.getWorkouts(),
      storage.getFoodLogs(),
      storage.getProgress(),
      storage.getChallenges([]),
      storage.getBadges([]),
      storage.getTheme(),
    ]);
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    profileUpdatedAt: storage.getProfileUpdatedAt(),
    profile,
    workouts,
    foodLogs,
    progress,
    challenges,
    badges,
    theme,
  };
}

function unionById<T extends { id: string }>(
  local: T[],
  remote: T[],
  preferRemoteOnConflict: boolean,
  pickWinner?: (a: T, b: T) => T
): T[] {
  const byId = new Map<string, T>();
  const first = preferRemoteOnConflict ? local : remote;
  const second = preferRemoteOnConflict ? remote : local;
  for (const item of first) byId.set(item.id, item);
  for (const item of second) {
    const existing = byId.get(item.id);
    byId.set(item.id, existing && pickWinner ? pickWinner(existing, item) : item);
  }
  return Array.from(byId.values());
}

/**
 * Merge strategy (local guest data + account data):
 * - Workouts / food logs / progress / challenges / badges: union by id,
 *   so nothing logged on either side is ever lost. For a workout edited
 *   on both sides, the more complete version wins (completed, then more
 *   logged sets, then more volume).
 * - Profile: latest edit wins (profileUpdatedAt, falling back to the
 *   snapshot export time). XP/streak counters take the max so progress
 *   earned on either device is kept.
 * - Theme: local device preference wins.
 */
export function mergeSnapshots(local: LocalSnapshot, remote: LocalSnapshot): LocalSnapshot {
  const remoteIsNewer =
    (remote.profileUpdatedAt ?? remote.exportedAt) >
    (local.profileUpdatedAt ?? local.exportedAt);

  let profile: UserProfile | null = remoteIsNewer ? remote.profile : local.profile;
  if (local.profile && remote.profile && profile) {
    profile = {
      ...profile,
      xp: Math.max(local.profile.xp, remote.profile.xp),
      level: Math.max(local.profile.level, remote.profile.level),
      streakDays: Math.max(local.profile.streakDays, remote.profile.streakDays),
      referralsCount: Math.max(local.profile.referralsCount, remote.profile.referralsCount),
    };
  } else {
    profile = profile ?? local.profile ?? remote.profile;
  }

  const workouts = unionById(local.workouts, remote.workouts, remoteIsNewer, (a, b) => {
    if (a.completed !== b.completed) return a.completed ? a : b;
    if (a.totalSets !== b.totalSets) return a.totalSets > b.totalSets ? a : b;
    return a.totalVolumeKg >= b.totalVolumeKg ? a : b;
  }).sort((a, b) => b.date.localeCompare(a.date));

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    profileUpdatedAt: remoteIsNewer ? remote.profileUpdatedAt : local.profileUpdatedAt,
    profile,
    workouts,
    foodLogs: unionById(local.foodLogs, remote.foodLogs, remoteIsNewer).sort((a, b) =>
      b.date.localeCompare(a.date)
    ),
    progress: unionById(local.progress, remote.progress, remoteIsNewer).sort((a, b) =>
      a.date.localeCompare(b.date)
    ),
    challenges: unionById(local.challenges, remote.challenges, remoteIsNewer, (a, b) =>
      a.progress >= b.progress ? a : b
    ),
    badges: unionById(local.badges, remote.badges, remoteIsNewer, (a, b) =>
      a.unlocked ? a : b
    ),
    theme: local.theme,
  };
}

export interface MergeSummary {
  workouts: number;
  foodLogs: number;
  progressEntries: number;
}

export async function applySnapshot(snapshot: LocalSnapshot): Promise<MergeSummary> {
  if (snapshot.profile) {
    await storage.saveProfile(snapshot.profile);
    if (snapshot.profileUpdatedAt) storage.stampProfileUpdatedAt(snapshot.profileUpdatedAt);
    try {
      window.dispatchEvent(
        new CustomEvent(PROFILE_UPDATED_EVENT, { detail: snapshot.profile })
      );
    } catch {
      // non-browser context
    }
  }
  await Promise.all([
    storage.saveWorkouts(snapshot.workouts),
    storage.saveFoodLogs(snapshot.foodLogs),
    storage.saveProgress(snapshot.progress),
    storage.saveChallenges(snapshot.challenges),
    storage.saveBadges(snapshot.badges),
  ]);
  return {
    workouts: snapshot.workouts.length,
    foodLogs: snapshot.foodLogs.length,
    progressEntries: snapshot.progress.length,
  };
}

// ------------------------------------------------------------ cloud sync
// One JSON snapshot row per user in public.user_snapshots (SQL in the
// file header). Fails gracefully until the table is created.

async function restFetch(
  session: AuthSession,
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  return fetch(`${SUPABASE_URL}/rest/v1${path}`, {
    ...init,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${session.accessToken}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
}

export async function downloadRemoteSnapshot(
  session: AuthSession
): Promise<LocalSnapshot | null> {
  const res = await restFetch(
    session,
    `/user_snapshots?user_id=eq.${encodeURIComponent(session.user.id)}&select=snapshot`
  );
  if (res.status === 404) {
    throw new Error("Cloud sync table is not set up yet. Your local data is safe.");
  }
  if (!res.ok) throw new Error(await readError(res, "Could not download your synced data."));
  const rows = await res.json();
  return Array.isArray(rows) && rows[0]?.snapshot ? (rows[0].snapshot as LocalSnapshot) : null;
}

export async function uploadSnapshot(
  session: AuthSession,
  snapshot: LocalSnapshot
): Promise<void> {
  const res = await restFetch(session, "/user_snapshots", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({
      user_id: session.user.id,
      snapshot,
      updated_at: new Date().toISOString(),
    }),
  });
  if (res.status === 404) {
    throw new Error("Cloud sync table is not set up yet. Your local data is safe.");
  }
  if (!res.ok) throw new Error(await readError(res, "Could not upload your data for sync."));
}

/**
 * Full sync: download account snapshot (if any), merge with local guest
 * data (union history, latest profile), save merged result locally and
 * upload it. Local data is only ever added to, never replaced blindly.
 */
export async function syncNow(): Promise<MergeSummary> {
  const session = await getValidSession();
  if (!session) throw new Error("Please sign in first.");
  const local = await exportLocalSnapshot();
  const remote = await downloadRemoteSnapshot(session);
  const merged = remote ? mergeSnapshots(local, remote) : local;
  const summary = await applySnapshot(merged);
  await uploadSnapshot(session, merged);
  return summary;
}

// Capture magic-link / Google returns as soon as the app loads, even
// though the login UI lives in the Profile tab and the provider returns
// the user to the app root. No-op in guest mode / when unconfigured.
// (If page.tsx later calls initAuthFromUrl() itself, this can be removed.)
if (typeof window !== "undefined" && isAuthConfigured()) {
  void initAuthFromUrl();
}
