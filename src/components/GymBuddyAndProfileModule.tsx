"use client";

import React, { useState } from "react";
import { getGymBuddyReply, goalLabel } from "@/lib/fitnessEngine";
import { storage } from "@/lib/storage";
import { ThemeMode, UserProfile } from "@/types";
import { Bot, Download, Moon, Send, ShieldAlert, Sparkles, Sun, Trash2, User } from "lucide-react";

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
}

export function ProfileModule({ profile, theme, onToggleTheme, onResetApp }: ProfileModuleProps) {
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

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-slate-950">
              <User className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-xl font-bold">{profile.name}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {profile.age} yrs • {profile.heightCm} cm • {profile.weightKg} kg • {goalLabel(profile.primaryGoal)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
          >
            {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-blue-600" />}
            {theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          </button>
        </div>
      </div>

      {/* Monetization-Ready Free vs Future Pro Preview */}
      <div className="rounded-3xl border border-blue-500/30 bg-gradient-to-br from-blue-600/10 to-lime-500/10 p-6">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-lime-500" />
          <h3 className="text-base font-bold">Gym Mate Pro — Early Access</h3>
        </div>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
          You are using Gym Mate Pro during early access, so every feature is open right now and there is nothing to pay. A Pro plan with cloud sync and advanced coaching is planned for later; we will announce pricing clearly before anything changes, and your logged data stays yours.
        </p>
      </div>

      {/* Data & Privacy */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-4 text-base font-bold">Data Privacy & Backup (100% Local)</h3>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-blue-500"
          >
            <Download className="h-4 w-4" /> Export My Data (JSON)
          </button>
          <button
            type="button"
            onClick={onResetApp}
            className="flex items-center gap-2 rounded-xl border border-red-500/40 px-4 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10"
          >
            <Trash2 className="h-4 w-4" /> Reset Local Data
          </button>
        </div>
      </div>

      <p className="text-center text-[11px] text-slate-400">
        Exercise data by{" "}
        <a href="https://repdb.co" target="_blank" rel="nofollow noopener noreferrer" className="underline">
          RepDB (repdb.co)
        </a>
      </p>

      {/* Medical Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-600 dark:text-amber-300">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <strong>Medical & Scientific Disclaimer:</strong> GYM MATE PRO uses evidence-based guidelines from ACSM, WHO, CDC, NIH, and USDA FoodData Central. It does not diagnose medical conditions or replace professional medical advice.
        </div>
      </div>
    </div>
  );
}
