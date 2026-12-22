"use client";

/**
 * Optional account login panel (Phase 2).
 * Guest mode is the default: without Supabase env keys this renders a
 * "login coming soon" card and the app works exactly as before.
 * With keys, it offers email magic link + Google sign-in, session
 * state, manual cloud sync, and sign-out that keeps local data.
 */

import React, { useCallback, useEffect, useState } from "react";
import {
  AUTH_CHANGED_EVENT,
  AuthSession,
  getStoredSession,
  getValidSession,
  initAuthFromUrl,
  isAuthConfigured,
  sendMagicLink,
  signInWithGoogle,
  signOut,
  syncNow,
} from "@/lib/auth";
import { CloudUpload, LogIn, LogOut, Mail } from "lucide-react";

const cardClass =
  "rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900";
const inputClass =
  "w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700";
const primaryBtnClass =
  "flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50";
const secondaryBtnClass =
  "flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700";

export function AuthPanel() {
  const configured = isAuthConfigured();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refreshSession = useCallback(async () => {
    setSession(getStoredSession());
    if (configured) setSession(await getValidSession());
  }, [configured]);

  useEffect(() => {
    if (!configured) return;
    let cancelled = false;
    (async () => {
      const urlError = await initAuthFromUrl();
      if (!cancelled && urlError) setError(urlError);
      if (!cancelled) await refreshSession();
    })();
    const onChange = () => void refreshSession();
    window.addEventListener(AUTH_CHANGED_EVENT, onChange);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_CHANGED_EVENT, onChange);
    };
  }, [configured, refreshSession]);

  if (!configured) {
    return (
      <section className={cardClass} aria-label="Account login">
        <div className="flex items-center gap-2">
          <LogIn className="h-5 w-5 text-blue-500" />
          <h3 className="text-base font-bold">Account &amp; Sync — Coming Soon</h3>
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          You are using Gym Mate Pro in <strong>guest mode</strong>. Everything works, and
          your profile, workouts, food logs and progress stay only on this device.
        </p>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Optional login (email link or Google) is being prepared so you can back up and
          sync across devices. When it launches, signing in will merge your existing
          on-device history into your account — nothing you have logged will be lost, and
          guest mode will keep working if you prefer it.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2" aria-hidden="true">
          <button type="button" disabled className={secondaryBtnClass}>
            <Mail className="h-4 w-4" /> Email sign-in link (soon)
          </button>
          <button type="button" disabled className={secondaryBtnClass}>
            Continue with Google (soon)
          </button>
        </div>
      </section>
    );
  }

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("email");
    setError(null);
    setMessage(null);
    try {
      await sendMagicLink(email);
      setMessage(
        `Sign-in link sent to ${email.trim()}. Open it on this device to finish signing in. ` +
          "If it does not arrive in a few minutes, check spam, then try Google sign-in."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the sign-in link.");
    } finally {
      setBusy(null);
    }
  };

  const handleGoogle = async () => {
    setBusy("google");
    setError(null);
    try {
      await signInWithGoogle(); // redirects to Google, then back here
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
      setBusy(null);
    }
  };

  const handleSync = async () => {
    setBusy("sync");
    setError(null);
    setMessage(null);
    try {
      const summary = await syncNow();
      setMessage(
        `Synced. Your account now holds ${summary.workouts} workouts, ` +
          `${summary.foodLogs} food entries and ${summary.progressEntries} progress entries ` +
          "(merged with anything already in your account — nothing was deleted)."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sync failed. Your local data is safe.");
    } finally {
      setBusy(null);
    }
  };

  const handleSignOut = async () => {
    setBusy("signout");
    await signOut();
    setSession(null);
    setBusy(null);
    setMessage(
      "Signed out. Your profile, workouts and logs are still on this device in guest mode."
    );
  };

  return (
    <section className={cardClass} aria-label="Account login">
      <div className="flex items-center gap-2">
        <LogIn className="h-5 w-5 text-blue-500" />
        <h3 className="text-base font-bold">Account &amp; Sync</h3>
      </div>

      {session ? (
        <>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Signed in{session.user.email ? (
              <>
                {" "}as <strong>{session.user.email}</strong>
              </>
            ) : null}
            . Tap Sync to merge this device&apos;s history with your account backup.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleSync}
              disabled={busy !== null}
              className={primaryBtnClass}
            >
              <CloudUpload className="h-4 w-4" />
              {busy === "sync" ? "Syncing…" : "Sync Now"}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={busy !== null}
              className={secondaryBtnClass}
            >
              <LogOut className="h-4 w-4" /> Sign Out (keeps local data)
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Optional: sign in to back up and sync across devices. Your existing on-device
            history will be merged into your account, and guest mode keeps working if you
            skip this.
          </p>
          <form onSubmit={handleMagicLink} className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
            <label className="sr-only" htmlFor="auth-email">
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
            <button type="submit" disabled={busy !== null} className={primaryBtnClass}>
              <Mail className="h-4 w-4" />
              {busy === "email" ? "Sending…" : "Email Me a Sign-In Link"}
            </button>
          </form>
          <button
            type="button"
            onClick={handleGoogle}
            disabled={busy !== null}
            className={`${secondaryBtnClass} mt-3 w-full sm:w-auto`}
          >
            {busy === "google" ? "Redirecting…" : "Continue with Google"}
          </button>
          <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
            No password to remember. We only use your email to sign you in and sync your
            data — no ads, no selling your data.
          </p>
        </>
      )}

      {message && (
        <p role="status" className="mt-4 rounded-xl bg-lime-500/10 p-3 text-sm text-lime-700 dark:text-lime-300">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">
          {error}
        </p>
      )}
    </section>
  );
}
