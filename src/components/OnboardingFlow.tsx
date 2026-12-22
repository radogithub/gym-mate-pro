"use client";

import React, { useState } from "react";
import { EquipmentType, FitnessGoal, FitnessLevel, UserProfile } from "@/types";
import { Dumbbell, ShieldCheck, Sparkles, Utensils, ArrowRight, ArrowLeft } from "lucide-react";

interface OnboardingFlowProps {
  onComplete: (profile: UserProfile) => void;
}

const EQUIPMENT_OPTIONS: { id: EquipmentType; label: string }[] = [
  { id: "bodyweight", label: "Bodyweight Only" },
  { id: "dumbbells", label: "Dumbbells" },
  { id: "barbell", label: "Barbell & Plates" },
  { id: "machines", label: "Gym Machines" },
  { id: "cables", label: "Cables" },
  { id: "resistance_bands", label: "Resistance Bands" },
  { id: "kettlebell", label: "Kettlebell" },
  { id: "pull_up_bar", label: "Pull-Up Bar" },
];

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [age, setAge] = useState(26);
  const [gender, setGender] = useState<UserProfile["gender"]>("prefer_not_to_say");
  const [heightCm, setHeightCm] = useState(172);
  const [weightKg, setWeightKg] = useState(72);
  const [country, setCountry] = useState("India");
  const [units, setUnits] = useState<UserProfile["units"]>("metric");

  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>("beginner");
  const [primaryGoal, setPrimaryGoal] = useState<FitnessGoal>("fat_loss");
  const [location, setLocation] = useState<UserProfile["location"]>("gym");
  const [availableEquipment, setAvailableEquipment] = useState<EquipmentType[]>(["bodyweight", "dumbbells", "machines"]);
  const [trainingDaysPerWeek, setTrainingDaysPerWeek] = useState(4);
  const [workoutDurationMin, setWorkoutDurationMin] = useState(45);
  const [activityLevel, setActivityLevel] = useState<UserProfile["activityLevel"]>("moderate");

  const [dietType, setDietType] = useState<UserProfile["dietType"]>("vegetarian");
  const [dietRegion, setDietRegion] = useState<UserProfile["dietRegion"]>("both");
  const [allergies, setAllergies] = useState("");
  const [sleepHours, setSleepHours] = useState(7);
  const [injuries, setInjuries] = useState("");
  const [medicalConditions, setMedicalConditions] = useState("");

  const toggleEquipment = (eq: EquipmentType) => {
    setAvailableEquipment((prev) =>
      prev.includes(eq) ? prev.filter((item) => item !== eq) : [...prev, eq]
    );
  };

  const handleFinish = () => {
    const profile: UserProfile = {
      id: `user-${Date.now()}`,
      name: name.trim() || "Athlete",
      age,
      gender,
      heightCm,
      weightKg,
      country,
      units,
      fitnessLevel,
      primaryGoal,
      location,
      availableEquipment: availableEquipment.length > 0 ? availableEquipment : ["bodyweight"],
      trainingDaysPerWeek,
      workoutDurationMin,
      activityLevel,
      dietType,
      dietRegion,
      allergies,
      sleepHours,
      injuries,
      medicalConditions,
      onboardingCompleted: true,
      createdAt: new Date().toISOString(),
      referralCode: `GMP-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      referralsCount: 0,
      xp: 100,
      level: 1,
      streakDays: 1,
    };
    onComplete(profile);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4 text-slate-100">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">GYM MATE PRO</h1>
              <p className="text-xs text-slate-400">Your AI Trainer. Your Nutrition Coach. Your Gym Buddy.</p>
            </div>
          </div>
          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-lime-400">
            Step {step} of 4
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-lime-500 transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">1. Personal Profile</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Your Name</label>
                <input
                  type="text"
                  placeholder="e.g. Aarav"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Age</label>
                <input
                  type="number"
                  min={13}
                  max={100}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Height (cm)</label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Weight (kg)</label>
                <input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Gender (Optional)</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as UserProfile["gender"])}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm"
                >
                  <option value="prefer_not_to_say">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Units & Country</label>
                <div className="flex gap-2">
                  <select
                    value={units}
                    onChange={(e) => setUnits(e.target.value as UserProfile["units"])}
                    className="w-1/2 rounded-xl border border-slate-700 bg-slate-800 px-2 py-2 text-sm"
                  >
                    <option value="metric">Metric (kg/cm)</option>
                    <option value="imperial">Imperial (lb/ft)</option>
                  </select>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-1/2 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">2. Fitness & Equipment</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Current Level</label>
                <select
                  value={fitnessLevel}
                  onChange={(e) => setFitnessLevel(e.target.value as FitnessLevel)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm"
                >
                  <option value="beginner">Beginner (New or Returning)</option>
                  <option value="intermediate">Intermediate (6+ months)</option>
                  <option value="advanced">Advanced (2+ years)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Primary Goal</label>
                <select
                  value={primaryGoal}
                  onChange={(e) => setPrimaryGoal(e.target.value as FitnessGoal)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm"
                >
                  <option value="fat_loss">Lose Weight & Body Fat</option>
                  <option value="muscle_gain">Build Muscle (Hypertrophy)</option>
                  <option value="strength">Build Strength</option>
                  <option value="endurance">Improve Endurance</option>
                  <option value="mobility">Flexibility & Mobility</option>
                  <option value="general_health">General Health</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Workout Location</label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value as UserProfile["location"])}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm"
                >
                  <option value="gym">Commercial Gym</option>
                  <option value="home">Home Workout</option>
                  <option value="both">Both Gym & Home</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Days / Week & Duration</label>
                <div className="flex gap-2">
                  <select
                    value={trainingDaysPerWeek}
                    onChange={(e) => setTrainingDaysPerWeek(Number(e.target.value))}
                    className="w-1/2 rounded-xl border border-slate-700 bg-slate-800 px-2 py-2 text-sm"
                  >
                    {[2, 3, 4, 5, 6].map((d) => (
                      <option key={d} value={d}>{d} days/wk</option>
                    ))}
                  </select>
                  <select
                    value={workoutDurationMin}
                    onChange={(e) => setWorkoutDurationMin(Number(e.target.value))}
                    className="w-1/2 rounded-xl border border-slate-700 bg-slate-800 px-2 py-2 text-sm"
                  >
                    {[25, 30, 45, 60, 75].map((m) => (
                      <option key={m} value={m}>{m} min</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs text-slate-400">Available Equipment</label>
              <div className="flex flex-wrap gap-2">
                {EQUIPMENT_OPTIONS.map((eq) => {
                  const active = availableEquipment.includes(eq.id);
                  return (
                    <button
                      key={eq.id}
                      type="button"
                      onClick={() => toggleEquipment(eq.id)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? "border-blue-500 bg-blue-500/20 text-blue-300"
                          : "border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600"
                      }`}
                    >
                      {eq.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Utensils className="h-5 w-5 text-lime-400" /> 3. Nutrition & Lifestyle
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Dietary Preference</label>
                <select
                  value={dietType}
                  onChange={(e) => setDietType(e.target.value as UserProfile["dietType"])}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm"
                >
                  <option value="vegetarian">Vegetarian</option>
                  <option value="eggetarian">Eggetarian</option>
                  <option value="non_vegetarian">Non-Vegetarian</option>
                  <option value="vegan">Vegan</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Cuisine Focus</label>
                <select
                  value={dietRegion}
                  onChange={(e) => setDietRegion(e.target.value as UserProfile["dietRegion"])}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm"
                >
                  <option value="both">Indian & International</option>
                  <option value="indian">Indian Diet</option>
                  <option value="international">International Diet</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Daily Activity Level</label>
                <select
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(e.target.value as UserProfile["activityLevel"])}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm"
                >
                  <option value="sedentary">Sedentary (Desk job)</option>
                  <option value="light">Lightly Active</option>
                  <option value="moderate">Moderately Active</option>
                  <option value="active">Very Active</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Average Sleep (hours)</label>
                <input
                  type="number"
                  min={4}
                  max={12}
                  step={0.5}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Food Allergies / Restrictions (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Lactose, Peanuts, Gluten"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <ShieldCheck className="h-5 w-5 text-blue-400" /> 4. Safety & Medical Screening
            </h2>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              <strong>Health Disclaimer:</strong> GYM MATE PRO provides evidence-based fitness and nutrition guidance, not medical advice. Consult a qualified healthcare professional before starting if you have pre-existing conditions.
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Existing Injuries or Joint Pain (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Lower back stiffness, knee pain"
                value={injuries}
                onChange={(e) => setInjuries(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Relevant Medical Conditions (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Asthma, Hypertension"
                value={medicalConditions}
                onChange={(e) => setMedicalConditions(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-lime-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg hover:opacity-95"
            >
              <Sparkles className="h-4 w-4" /> Launch My Plan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
