"use client";

import React, { useMemo, useState } from "react";
import { FOODS } from "@/data/foods";
import { calculateNutritionTargets } from "@/lib/fitnessEngine";
import { FoodItem, LoggedFoodEntry, MealSlot, UserProfile } from "@/types";
import { Droplets, Plus, Search, Trash2, Utensils } from "lucide-react";
import { CountUp, haptic, oncePerDay, useToast } from "./delight";

interface NutritionModuleProps {
  profile: UserProfile;
  foodLogs: LoggedFoodEntry[];
  waterMl: number;
  onAddFood: (entry: LoggedFoodEntry) => void;
  onRemoveFood: (id: string) => void;
  onAddWater: (ml: number) => void;
}

const MEAL_SLOTS: { id: MealSlot; label: string }[] = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "evening_snack", label: "Evening Snack" },
  { id: "dinner", label: "Dinner" },
  { id: "pre_workout", label: "Pre-Workout" },
  { id: "post_workout", label: "Post-Workout" },
];

export function NutritionModule({
  profile,
  foodLogs,
  waterMl,
  onAddFood,
  onRemoveFood,
  onAddWater,
}: NutritionModuleProps) {
  const targets = useMemo(() => calculateNutritionTargets(profile), [profile]);
  const today = new Date().toISOString().split("T")[0];
  const todayLogs = useMemo(() => foodLogs.filter((l) => l.date === today), [foodLogs, today]);

  const [search, setSearch] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<MealSlot>("breakfast");
  const [showCustom, setShowCustom] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customCal, setCustomCal] = useState(200);
  const [customPro, setCustomPro] = useState(10);
  const [customCarb, setCustomCarb] = useState(25);
  const [customFat, setCustomFat] = useState(6);
  const toast = useToast();

  const totals = useMemo(() => {
    return todayLogs.reduce(
      (acc, item) => ({
        calories: acc.calories + item.food.calories * item.servings,
        protein: acc.protein + item.food.proteinG * item.servings,
        carbs: acc.carbs + item.food.carbsG * item.servings,
        fat: acc.fat + item.food.fatG * item.servings,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [todayLogs]);

  const proteinGap = Math.max(0, Math.round(targets.proteinG - totals.protein));
  // Real Indian portions that close a protein gap. Grams match the food
  // database entries where they exist (soya chunks, paneer, dal, curd...).
  const proteinGapOptions: { label: string; proteinG: number; kcal: number }[] = (() => {
    const all = {
      soya: { label: "Soya chunks curry — 50g dry (1 cup soaked)", proteinG: 26, kcal: 173 },
      paneer: { label: "Paneer bhurji / tikka — 100g paneer", proteinG: 18, kcal: 265 },
      hungCurd: { label: "Hung curd (Greek-style) — 200g with fruit", proteinG: 20, kcal: 190 },
      dal: { label: "Thick dal — 1 big bowl (200g) + 1 roti", proteinG: 15, kcal: 300 },
      sproutsPeanuts: { label: "Sprouts chaat 100g + roasted peanuts 30g", proteinG: 15, kcal: 246 },
      milkPeanuts: { label: "Toned milk 250ml + peanuts 30g", proteinG: 15, kcal: 311 },
      whey: { label: "Whey shake — 1 scoop (optional, not required)", proteinG: 25, kcal: 110 },
      plantShake: { label: "Plant protein shake — 1 scoop (optional)", proteinG: 22, kcal: 130 },
      eggs: { label: "2 boiled eggs + 1 glass milk", proteinG: 20, kcal: 305 },
      chicken: { label: "Grilled chicken breast — 100g cooked", proteinG: 31, kcal: 165 },
    };
    switch (profile.dietType) {
      case "vegan":
        return [all.soya, all.dal, all.sproutsPeanuts, all.plantShake];
      case "vegetarian":
        return [all.soya, all.paneer, all.hungCurd, all.dal, all.sproutsPeanuts, all.whey];
      case "eggetarian":
        return [all.soya, all.eggs, all.paneer, all.hungCurd, all.whey];
      default:
        return [all.chicken, all.eggs, all.soya, all.paneer, all.whey];
    }
  })();

  const filteredFoods = useMemo(() => {
    return FOODS.filter((f) => {
      const matchesDiet = f.dietTypes.includes(profile.dietType);
      const matchesSearch = f.name.toLowerCase().includes(search.toLowerCase());
      return matchesDiet && matchesSearch;
    });
  }, [profile.dietType, search]);

  const handleLogFood = (food: FoodItem) => {
    onAddFood({
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: today,
      mealSlot: selectedSlot,
      food,
      servings: 1,
    });
    haptic(10);
    const newProtein = totals.protein + food.proteinG;
    if (totals.protein < targets.proteinG && newProtein >= targets.proteinG) {
      if (oncePerDay("protein-goal")) {
        toast({
          title: "Protein goal reached!",
          description: `${Math.round(newProtein)}g of ${targets.proteinG}g — your muscles have what they need today.`,
          icon: "protein",
        });
        haptic([16, 40, 16]);
      }
    } else if (food.proteinG >= 10) {
      toast({
        title: `+${food.proteinG}g protein`,
        description: `${food.name} logged. ${Math.max(0, Math.round(targets.proteinG - newProtein))}g to your goal.`,
        icon: "check",
      });
    }
  };

  const handleAddWater = (ml: number) => {
    const goalMl = targets.waterLiters * 1000;
    onAddWater(ml);
    haptic(10);
    if (waterMl < goalMl && waterMl + ml >= goalMl && oncePerDay("water-goal")) {
      toast({
        title: "Hydration goal reached!",
        description: `${targets.waterLiters}L done today. Recovery will thank you.`,
        icon: "water",
      });
      haptic([16, 40, 16]);
    }
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const customFood: FoodItem = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      region: "indian",
      dietTypes: [profile.dietType],
      servingSize: "1 serving",
      calories: customCal,
      proteinG: customPro,
      carbsG: customCarb,
      fatG: customFat,
      fiberG: 0,
      source: "User Custom",
      isVerified: false,
    };
    handleLogFood(customFood);
    setCustomName("");
    setShowCustom(false);
  };

  return (
    <div className="space-y-6">
      {/* Macro & Energy Summary */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold">Personal Nutrition Coach</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              BMR: {targets.bmr} kcal • TDEE: {targets.tdee} kcal • Protein {targets.proteinPerKg}g/kg • {targets.note}
            </p>
          </div>
          <span className="rounded-full bg-lime-500/15 px-3 py-1 text-xs font-semibold text-lime-500">
            Target: {targets.targetCalories} kcal/day
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl bg-slate-100/80 p-4 dark:bg-slate-800/70">
            <p className="text-xs text-slate-500">Calories</p>
            <p className="text-lg font-bold">
              <CountUp value={totals.calories} /> <span className="text-xs font-normal text-slate-400">/ {targets.targetCalories}</span>
            </p>
          </div>
          <div className="rounded-2xl bg-slate-100/80 p-4 dark:bg-slate-800/70">
            <p className="text-xs text-slate-500">Protein</p>
            <p className="text-lg font-bold text-blue-500">
              <CountUp value={totals.protein} />g <span className="text-xs font-normal text-slate-400">/ {targets.proteinG}g</span>
            </p>
          </div>
          <div className="rounded-2xl bg-slate-100/80 p-4 dark:bg-slate-800/70">
            <p className="text-xs text-slate-500">Carbs</p>
            <p className="text-lg font-bold text-lime-500">
              <CountUp value={totals.carbs} />g <span className="text-xs font-normal text-slate-400">/ {targets.carbsG}g</span>
            </p>
          </div>
          <div className="rounded-2xl bg-slate-100/80 p-4 dark:bg-slate-800/70">
            <p className="text-xs text-slate-500">Fat</p>
            <p className="text-lg font-bold">
              <CountUp value={totals.fat} />g <span className="text-xs font-normal text-slate-400">/ {targets.fatG}g</span>
            </p>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>Protein progress</span>
            <span className="tabular-nums text-slate-400">
              {Math.min(100, Math.round((totals.protein / targets.proteinG) * 100))}%
            </span>
          </div>
          <div
            className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            role="progressbar"
            aria-valuenow={Math.min(100, Math.round((totals.protein / targets.proteinG) * 100))}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Protein eaten against today's target"
          >
            <div
              className="gmp-progress-fill h-full rounded-full bg-gradient-to-r from-lime-500 to-lime-300"
              style={{ width: `${Math.min(100, Math.round((totals.protein / targets.proteinG) * 100))}%` }}
            />
          </div>
        </div>

        {/* Hydration */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-3">
          <div className="flex items-center gap-3 text-sm">
            {/* Water glass that fills as you drink */}
            <span
              aria-hidden="true"
              className="relative block h-12 w-8 shrink-0 overflow-hidden rounded-b-xl rounded-t-md border-2 border-blue-500/50"
            >
              <span
                className="gmp-water-fill absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-600/70 to-lime-400/60"
                style={{ height: `${Math.min(100, Math.round((waterMl / (targets.waterLiters * 1000)) * 100))}%` }}
              />
              <Droplets className="absolute inset-0 m-auto h-4 w-4 text-blue-500" />
            </span>
            <span>
              Hydration: <strong>{(waterMl / 1000).toFixed(2)}L</strong> / {targets.waterLiters}L
              <span className="block text-xs font-normal text-slate-400">
                Total fluids for the day (water, chai, milk, dal all count). Add ~500 ml on training days and in summer heat; thirst and pale-yellow urine are good guides.
              </span>
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleAddWater(250)}
              className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-blue-500"
            >
              +250 ml
            </button>
            <button
              type="button"
              onClick={() => handleAddWater(500)}
              className="rounded-lg bg-blue-600/20 px-3 py-1 text-xs font-semibold text-blue-500 hover:bg-blue-600/30"
            >
              +500 ml
            </button>
          </div>
        </div>
      </div>

      {proteinGap >= 10 && (
        <div className="rounded-3xl border border-blue-500/30 bg-blue-500/5 p-6">
          <h3 className="text-base font-bold">
            {Math.round(totals.protein)}g of {targets.proteinG}g protein so far — {proteinGap}g to go
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            No need to hit it exactly; landing within ~10g is fine. Pick one option that fits your remaining calories, or split the gap across your next meals (aim 25-40g protein per meal):
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {proteinGapOptions.map((opt) => (
              <li key={opt.label} className="flex items-center justify-between gap-2 rounded-xl bg-white/70 px-3 py-2 text-sm dark:bg-slate-900/70">
                <span>{opt.label}</span>
                <span className="shrink-0 text-xs font-semibold text-blue-500">
                  +{opt.proteinG}g protein • {opt.kcal} kcal
                </span>
              </li>
            ))}
          </ul>
          {(profile.dietType === "vegetarian" || profile.dietType === "vegan") && (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              Vegetarian tip: dal + roti/rice together, and soya chunks a few times a week, cover your amino acids without any supplement. Whey is a convenience, never a requirement.
            </p>
          )}
        </div>
      )}

      {/* Food Search & Logger */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-base font-bold">
              <Utensils className="h-4 w-4 text-lime-500" /> Verified Food Database
            </h3>
            <button
              type="button"
              onClick={() => setShowCustom((s) => !s)}
              className="text-xs font-semibold text-blue-500 hover:underline"
            >
              {showCustom ? "Cancel Custom" : "+ Custom Food"}
            </button>
          </div>

          {showCustom ? (
            <form onSubmit={handleAddCustom} className="space-y-3 rounded-2xl bg-slate-100/80 p-4 dark:bg-slate-800/60">
              <input
                type="text"
                placeholder="Food name (e.g. Homemade Poha)"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                required
              />
              <div className="grid grid-cols-4 gap-2 text-xs">
                <div>
                  <label className="text-slate-400">Kcal</label>
                  <input type="number" value={customCal} onChange={(e) => setCustomCal(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-slate-400">Protein (g)</label>
                  <input type="number" value={customPro} onChange={(e) => setCustomPro(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-slate-400">Carbs (g)</label>
                  <input type="number" value={customCarb} onChange={(e) => setCustomCarb(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-slate-400">Fat (g)</label>
                  <input type="number" value={customFat} onChange={(e) => setCustomFat(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
                </div>
              </div>
              <button type="submit" className="w-full rounded-xl bg-blue-600 py-2 text-xs font-semibold text-slate-950">
                Log Custom Food (Estimated)
              </button>
            </form>
          ) : (
            <>
              <div className="mb-3 flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search foods..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-transparent py-2 pl-9 pr-3 text-sm dark:border-slate-700"
                  />
                </div>
                <select
                  value={selectedSlot}
                  onChange={(e) => setSelectedSlot(e.target.value as MealSlot)}
                  className="rounded-xl border border-slate-300 bg-transparent px-2 py-2 text-xs dark:border-slate-700"
                >
                  {MEAL_SLOTS.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </div>

              <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {filteredFoods.map((food, foodIndex) => (
                  <div
                    key={food.id}
                    className="gmp-stagger flex items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                    style={{ animationDelay: `${Math.min(foodIndex, 12) * 35}ms` }}
                  >
                    <div>
                      <p className="text-sm font-semibold">{food.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {food.servingSize} • {food.calories} kcal • P: {food.proteinG}g • C: {food.carbsG}g • F: {food.fatG}g
                      </p>
                      <span className="text-[10px] text-lime-500">{food.source}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleLogFood(food)}
                      className="rounded-lg bg-blue-600 p-2 text-slate-950 hover:bg-blue-500"
                      aria-label={`Add ${food.name}`}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Today's Food Log */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-4 text-base font-bold">Today&apos;s Meal Log</h3>
          {todayLogs.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No meals logged today. Tap + on any food to add it to your daily log.
            </p>
          ) : (
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {todayLogs.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between rounded-xl bg-slate-100/70 p-3 dark:bg-slate-800/60"
                >
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-500">
                      {entry.mealSlot.replace("_", " ")}
                    </span>
                    <p className="text-sm font-semibold">{entry.food.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {entry.food.calories} kcal • {entry.food.proteinG}g protein
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveFood(entry.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-500"
                    aria-label="Remove food"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-slate-400">
        Targets are estimates for healthy adults (Mifflin-St Jeor BMR × activity level, with a capped deficit/surplus and a minimum-calorie floor — no crash diets). They are general fitness guidance, not medical or dietetic advice. If you are under 18, pregnant or breastfeeding, or have diabetes, kidney, thyroid, heart or eating-disorder history, please set your targets with a doctor or registered dietitian. Food values are typical portions; home recipes vary.
      </p>
    </div>
  );
}
