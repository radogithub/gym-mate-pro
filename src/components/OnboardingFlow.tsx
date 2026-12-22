"use client";

import React, { useState } from "react";
import { EquipmentType, FitnessGoal, FitnessLevel, UserProfile } from "@/types";
import { CheckCircle2, ShieldCheck, Utensils, ArrowRight, ArrowLeft } from "lucide-react";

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
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] p-4 text-[var(--text-primary)]">
      <div className="gmp-card w-full max-w-2xl p-6 sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icon.svg"
              alt=""
              aria-hidden="true"
              className="h-12 w-12 shrink-0 rounded-[22%]"
            />
            <div>
              <h1 className="text-xl font-extrabold leading-tight tracking-tight">
                Gym Mate <span className="text-lime-600 dark:text-lime-400">Pro</span>
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">
                Workout plans, form guides and Indian nutrition coaching.
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-full border border-[var(--border-color)] bg-[var(--bg-elevated)] px-3 py-1 text-xs font-semibold">
            Step {step} of 4
          </span>
        </div>

        {/* Progress through the four setup steps */}
        <div
          className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]"
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={4}
          aria-label={`Setup step ${step} of 4`}
        >
          <div
            className="h-full rounded-full bg-lime-400 transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        {step === 1 && (
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold tracking-tight">
              Start training with a plan that fits your life
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Made for beginners in India — at the gym or at home, with food you actually eat.
              Answer a few questions and we will build your plan. It takes about a minute, works
              offline, and needs no account.
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              {[
                "A simple weekly plan matched to your level and equipment",
                "Clear form guides so you lift safely from day one",
                "Vegetarian-aware Indian meals with honest protein targets",
              ].map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lime-600 dark:text-lime-400" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold tracking-tight">About you</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="gmp-label">Your Name</label>
                <input
                  type="text"
                  placeholder="e.g. Aarav"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="gmp-input"
                />
              </div>
              <div>
                <label className="gmp-label">Age</label>
                <input
                  type="number"
                  min={13}
                  max={100}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="gmp-input"
                />
              </div>
              <div>
                <label className="gmp-label">Height (cm)</label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="gmp-input"
                />
              </div>
              <div>
                <label className="gmp-label">Weight (kg)</label>
                <input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="gmp-input"
                />
              </div>
              <div>
                <label className="gmp-label">Gender (Optional)</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as UserProfile["gender"])}
                  className="gmp-input"
                >
                  <option value="prefer_not_to_say">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="gmp-label">Units & Country</label>
                <div className="flex gap-2">
                  <select
                    value={units}
                    onChange={(e) => setUnits(e.target.value as UserProfile["units"])}
                    className="gmp-input w-1/2"
                  >
                    <option value="metric">Metric (kg/cm)</option>
                    <option value="imperial">Imperial (lb/ft)</option>
                  </select>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="gmp-input w-1/2"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold tracking-tight">Your training</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="gmp-label">Current Level</label>
                <select
                  value={fitnessLevel}
                  onChange={(e) => setFitnessLevel(e.target.value as FitnessLevel)}
                  className="gmp-input"
                >
                  <option value="beginner">Beginner (New or Returning)</option>
                  <option value="intermediate">Intermediate (6+ months)</option>
                  <option value="advanced">Advanced (2+ years)</option>
                </select>
              </div>
              <div>
                <label className="gmp-label">Primary Goal</label>
                <select
                  value={primaryGoal}
                  onChange={(e) => setPrimaryGoal(e.target.value as FitnessGoal)}
                  className="gmp-input"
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
                <label className="gmp-label">Workout Location</label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value as UserProfile["location"])}
                  className="gmp-input"
                >
                  <option value="gym">Commercial Gym</option>
                  <option value="home">Home Workout</option>
                  <option value="both">Both Gym & Home</option>
                </select>
              </div>
              <div>
                <label className="gmp-label">Days / Week & Duration</label>
                <div className="flex gap-2">
                  <select
                    value={trainingDaysPerWeek}
                    onChange={(e) => setTrainingDaysPerWeek(Number(e.target.value))}
                    className="gmp-input w-1/2"
                  >
                    {[2, 3, 4, 5, 6].map((d) => (
                      <option key={d} value={d}>{d} days/wk</option>
                    ))}
                  </select>
                  <select
                    value={workoutDurationMin}
                    onChange={(e) => setWorkoutDurationMin(Number(e.target.value))}
                    className="gmp-input w-1/2"
                  >
                    {[25, 30, 45, 60, 75].map((m) => (
                      <option key={m} value={m}>{m} min</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="gmp-label">Available Equipment</label>
              <div className="flex flex-wrap gap-2">
                {EQUIPMENT_OPTIONS.map((eq) => {
                  const active = availableEquipment.includes(eq.id);
                  return (
                    <button
                      key={eq.id}
                      type="button"
                      onClick={() => toggleEquipment(eq.id)}
                      aria-pressed={active}
                      className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "border-lime-500 bg-lime-400/15 font-semibold text-lime-700 dark:text-lime-400"
                          : "border-[var(--border-color)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-lime-500 hover:text-[var(--text-primary)]"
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
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <Utensils className="h-5 w-5 text-lime-600 dark:text-lime-400" /> Food &amp; lifestyle
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="gmp-label">Dietary Preference</label>
                <select
                  value={dietType}
                  onChange={(e) => setDietType(e.target.value as UserProfile["dietType"])}
                  className="gmp-input"
                >
                  <option value="vegetarian">Vegetarian</option>
                  <option value="eggetarian">Eggetarian</option>
                  <option value="non_vegetarian">Non-Vegetarian</option>
                  <option value="vegan">Vegan</option>
                </select>
              </div>
              <div>
                <label className="gmp-label">Cuisine Focus</label>
                <select
                  value={dietRegion}
                  onChange={(e) => setDietRegion(e.target.value as UserProfile["dietRegion"])}
                  className="gmp-input"
                >
                  <option value="both">Indian & International</option>
                  <option value="indian">Indian Diet</option>
                  <option value="international">International Diet</option>
                </select>
              </div>
              <div>
                <label className="gmp-label">Daily Activity Level</label>
                <select
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(e.target.value as UserProfile["activityLevel"])}
                  className="gmp-input"
                >
                  <option value="sedentary">Sedentary (Desk job)</option>
                  <option value="light">Lightly Active</option>
                  <option value="moderate">Moderately Active</option>
                  <option value="active">Very Active</option>
                </select>
              </div>
              <div>
                <label className="gmp-label">Average Sleep (hours)</label>
                <input
                  type="number"
                  min={4}
                  max={12}
                  step={0.5}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(Number(e.target.value))}
                  className="gmp-input"
                />
              </div>
            </div>
            <div>
              <label className="gmp-label">Food Allergies / Restrictions (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Lactose, Peanuts, Gluten"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                className="gmp-input"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <ShieldCheck className="h-5 w-5 text-lime-600 dark:text-lime-400" /> Staying safe
            </h2>
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
              <strong>Please note:</strong> Gym Mate Pro gives general fitness and nutrition guidance, not medical advice. If you have a health condition or injury, check with a doctor before starting.
            </div>
            <div>
              <label className="gmp-label">Existing Injuries or Joint Pain (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Lower back stiffness, knee pain"
                value={injuries}
                onChange={(e) => setInjuries(e.target.value)}
                className="gmp-input"
              />
            </div>
            <div>
              <label className="gmp-label">Relevant Medical Conditions (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Asthma, Hypertension"
                value={medicalConditions}
                onChange={(e) => setMedicalConditions(e.target.value)}
                className="gmp-input"
              />
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="gmp-btn-secondary"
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
              className="gmp-btn-primary"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="gmp-btn-primary px-6"
            >
              Create my plan <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
