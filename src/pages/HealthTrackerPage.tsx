import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CheckSquare, Droplets, Plus, Square, Trash2 } from "lucide-react";
import { useApp } from "../context/AppContext";
import type { DailyHabits, MealSlot } from "../types";
import { DisclaimerNote, PageHeader } from "../components/ui/Shared";

const HABIT_ITEMS: Array<{ key: keyof DailyHabits; label: string }> = [
  { key: "balancedPlate", label: "Followed half-plate vegetable balance" },
  { key: "proteinBreakfast", label: "Started day with protein-rich breakfast" },
  { key: "veggiesIncluded", label: "Included 2+ servings of colorful vegetables" },
  { key: "noSugaryDrinks", label: "Avoided sodas & sugary beverages" },
  { key: "mindfulEating", label: "Ate main meals calmly without screens" },
  { key: "sleep7h", label: "Slept 7–8+ restful hours last night" },
];

const SLOTS: MealSlot[] = ["Breakfast", "Morning Snack", "Lunch", "Evening Snack", "Dinner"];

export function HealthTrackerPage() {
  const {
    todayISO,
    currentUser,
    foods,
    diary,
    addDiaryEntry,
    removeDiaryEntry,
    quickAddFoodToDiary,
    waterByDate,
    setWaterCount,
    habitsByDate,
    toggleHabit,
    activities,
    addActivity,
    removeActivity,
    navigate,
  } = useApp();

  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [quickFoodId, setQuickFoodId] = useState(foods[0]?.id ?? "");
  const [quickSlot, setQuickSlot] = useState<MealSlot>("Breakfast");
  const [quickServings, setQuickServings] = useState(1);

  const [customName, setCustomName] = useState("");
  const [customCal, setCustomCal] = useState(200);
  const [customPro, setCustomPro] = useState(10);

  const [actName, setActName] = useState("");
  const [actMin, setActMin] = useState(30);
  const [actBurn, setActBurn] = useState(140);

  const dayEntries = diary.filter((d) => d.date === selectedDate);
  const dayActivities = activities.filter((a) => a.date === selectedDate);
  const waterGlasses = waterByDate[selectedDate] ?? 0;
  const waterTarget = currentUser?.dailyWaterGlassesTarget ?? 8;
  const calTarget = currentUser?.dailyCalorieTarget ?? 1850;
  const habits = habitsByDate[selectedDate] ?? {
    balancedPlate: false,
    veggiesIncluded: false,
    proteinBreakfast: false,
    mindfulEating: false,
    sleep7h: false,
    noSugaryDrinks: false,
  };

  const totals = useMemo(
    () =>
      dayEntries.reduce(
        (acc, e) => ({
          calories: acc.calories + e.calories,
          protein: acc.protein + e.protein,
          carbs: acc.carbs + e.carbs,
          fat: acc.fat + e.fat,
          fiber: acc.fiber + e.fiber,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
      ),
    [dayEntries]
  );

  const burnedToday = dayActivities.reduce((s, a) => s + a.caloriesBurned, 0);

  const weeklyChart = useMemo(() => {
    const out: Array<{ label: string; calories: number; water: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const cal = diary.filter((x) => x.date === iso).reduce((s, x) => s + x.calories, 0);
      out.push({
        label: iso.slice(5),
        calories: Math.round(cal),
        water: waterByDate[iso] ?? 0,
      });
    }
    return out;
  }, [diary, waterByDate]);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const f = foods.find((x) => x.id === quickFoodId);
    if (!f) return;
    quickAddFoodToDiary(f, quickServings, quickSlot, selectedDate);
  };

  const handleCustomMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    addDiaryEntry({
      date: selectedDate,
      slot: quickSlot,
      name: customName.trim(),
      servings: 1,
      servingLabel: "Custom entry",
      calories: Math.max(0, Number(customCal) || 0),
      protein: Math.max(0, Number(customPro) || 0),
      carbs: 0,
      fat: 0,
      fiber: 0,
    });
    setCustomName("");
  };

  const handleLogActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actName.trim()) return;
    addActivity({
      date: selectedDate,
      activity: actName.trim(),
      minutes: Math.max(5, Number(actMin) || 30),
      caloriesBurned: Math.max(10, Number(actBurn) || 100),
    });
    setActName("");
  };

  const calPct = Math.min(100, Math.round((totals.calories / Math.max(1, calTarget)) * 100));
  const completedHabits = Object.values(habits).filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <PageHeader
        eyebrow="Daily Wellness Log"
        title="Health Tracker"
        description="Record meals from the Pakistani food database, monitor water intake, physical activity, healthy habits, and review your 7-day calorie trend."
        action={
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#D7CFC1] text-sm font-mono"
          />
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
          <p className="text-xs text-[#647A6F]">Calories Consumed</p>
          <p className="font-mono text-3xl font-semibold text-[#113526] tabular-nums mt-1">
            {Math.round(totals.calories)} <span className="text-xs font-sans font-normal text-[#647A6F]">/ {calTarget} kcal</span>
          </p>
          <div className="mt-2.5 h-2 rounded-full bg-[#E4DDD0] overflow-hidden">
            <div className="h-full bg-[#164431] rounded-full transition-all" style={{ width: `${calPct}%` }} />
          </div>
          <p className="mt-1.5 text-[11px] font-mono text-[#647A6F]">
            P {totals.protein.toFixed(0)}g · C {totals.carbs.toFixed(0)}g · F {totals.fat.toFixed(0)}g · Fib {totals.fiber.toFixed(0)}g
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4]">
          <p className="text-xs text-[#3F6351] flex items-center gap-1.5">
            <Droplets className="w-3.5 h-3.5" />
            Water Intake (250ml glasses)
          </p>
          <p className="font-mono text-3xl font-semibold text-[#113526] tabular-nums mt-1">
            {waterGlasses} <span className="text-xs font-sans font-normal text-[#4E6257]">/ {waterTarget}</span>
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={() => setWaterCount(selectedDate, waterGlasses - 1)}
              className="flex-1 py-1.5 rounded-lg bg-white border border-[#CBE4D4] text-sm font-semibold text-[#113526] cursor-pointer"
            >
              − 1
            </button>
            <button
              onClick={() => setWaterCount(selectedDate, waterGlasses + 1)}
              className="flex-1 py-1.5 rounded-lg bg-[#164431] text-white text-sm font-semibold cursor-pointer"
            >
              + 1 Glass
            </button>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
          <p className="text-xs text-[#647A6F]">Activity Burned</p>
          <p className="font-mono text-3xl font-semibold text-[#113526] tabular-nums mt-1">
            {burnedToday} <span className="text-xs font-sans font-normal text-[#647A6F]">kcal</span>
          </p>
          <p className="mt-2 text-xs text-[#4E6257]">
            {dayActivities.reduce((s, a) => s + a.minutes, 0)} active minutes logged
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
          <p className="text-xs text-[#647A6F]">Daily Healthy Habits</p>
          <p className="font-mono text-3xl font-semibold text-[#113526] tabular-nums mt-1">
            {completedHabits} <span className="text-xs font-sans font-normal text-[#647A6F]">/ {HABIT_ITEMS.length}</span>
          </p>
          <button
            onClick={() => navigate("weight")}
            className="mt-2 text-xs font-semibold text-[#164431] underline cursor-pointer"
          >
            Open Weight Progress Chart
          </button>
        </div>
      </div>

      {/* Diary + Quick Add */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-7 p-6 rounded-2xl bg-white border border-[#E4DDD0] space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#113526]">Daily Food Diary</h2>
            <span className="text-xs text-[#647A6F] font-mono">{selectedDate}</span>
          </div>

          <form onSubmit={handleQuickAdd} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3.5 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0]">
            <select
              value={quickFoodId}
              onChange={(e) => setQuickFoodId(e.target.value)}
              className="sm:col-span-5 px-2.5 py-2 rounded-lg bg-white border border-[#D7CFC1] text-xs"
            >
              {foods.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.calories} kcal)
                </option>
              ))}
            </select>
            <select
              value={quickSlot}
              onChange={(e) => setQuickSlot(e.target.value as MealSlot)}
              className="sm:col-span-3 px-2.5 py-2 rounded-lg bg-white border border-[#D7CFC1] text-xs"
            >
              {SLOTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input
              type="number"
              min={0.5}
              max={6}
              step={0.5}
              value={quickServings}
              onChange={(e) => setQuickServings(Number(e.target.value))}
              className="sm:col-span-2 px-2.5 py-2 rounded-lg bg-white border border-[#D7CFC1] text-xs font-mono"
            />
            <button
              type="submit"
              className="sm:col-span-2 py-2 rounded-lg bg-[#164431] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          {dayEntries.length === 0 ? (
            <p className="text-sm text-[#647A6F] py-8 text-center">
              No meals logged for {selectedDate} yet. Add a food above or from the Pakistani Food Database.
            </p>
          ) : (
            <div className="divide-y divide-[#F0EAE0]">
              {dayEntries.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#2E7858] font-semibold">{item.slot}</p>
                    <p className="text-sm font-semibold text-[#113526]">{item.name}</p>
                    <p className="text-xs text-[#647A6F]">{item.servingLabel}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right font-mono tabular-nums">
                      <p className="text-sm font-semibold text-[#113526]">{item.calories} kcal</p>
                      <p className="text-[11px] text-[#647A6F]">P {item.protein}g · F {item.fiber}g</p>
                    </div>
                    <button
                      onClick={() => removeDiaryEntry(item.id)}
                      aria-label="Remove entry"
                      className="text-[#647A6F] hover:text-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Custom Entry */}
          <form onSubmit={handleCustomMeal} className="pt-4 border-t border-[#F0EAE0] grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Or log custom food (e.g., Homemade Soup)"
              className="sm:col-span-6 px-3 py-2 rounded-lg border border-[#D7CFC1] text-xs"
            />
            <input
              type="number"
              value={customCal}
              onChange={(e) => setCustomCal(Number(e.target.value))}
              placeholder="kcal"
              className="sm:col-span-2 px-2.5 py-2 rounded-lg border border-[#D7CFC1] text-xs font-mono"
            />
            <input
              type="number"
              value={customPro}
              onChange={(e) => setCustomPro(Number(e.target.value))}
              placeholder="P (g)"
              className="sm:col-span-2 px-2.5 py-2 rounded-lg border border-[#D7CFC1] text-xs font-mono"
            />
            <button
              type="submit"
              className="sm:col-span-2 py-2 rounded-lg bg-[#EFF7F2] hover:bg-[#CBE4D4] text-[#113526] text-xs font-semibold cursor-pointer"
            >
              Log Custom
            </button>
          </form>
        </section>

        {/* Habits + Activity */}
        <section className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-[#E4DDD0]">
            <h2 className="font-display text-xl font-semibold text-[#113526] mb-4">
              Healthy Habits Checklist
            </h2>
            <div className="space-y-2.5">
              {HABIT_ITEMS.map((item) => {
                const checked = habits[item.key];
                return (
                  <button
                    key={item.key}
                    onClick={() => toggleHabit(selectedDate, item.key)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left text-sm transition-colors cursor-pointer ${
                      checked
                        ? "bg-[#EFF7F2] border-[#CBE4D4] text-[#113526] font-medium"
                        : "bg-[#FBF9F5] border-[#E4DDD0] text-[#4E6257] hover:bg-[#F2EDE3]"
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-[#164431] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[#8DA096] shrink-0" />
                    )}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#E4DDD0] space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#113526]">
              Physical Activity Log
            </h2>
            <form onSubmit={handleLogActivity} className="grid grid-cols-12 gap-2">
              <input
                value={actName}
                onChange={(e) => setActName(e.target.value)}
                placeholder="e.g., Brisk Walk"
                className="col-span-6 px-3 py-2 rounded-lg border border-[#D7CFC1] text-xs"
              />
              <input
                type="number"
                value={actMin}
                onChange={(e) => setActMin(Number(e.target.value))}
                placeholder="Min"
                className="col-span-2 px-2 py-2 rounded-lg border border-[#D7CFC1] text-xs font-mono"
              />
              <input
                type="number"
                value={actBurn}
                onChange={(e) => setActBurn(Number(e.target.value))}
                placeholder="kcal"
                className="col-span-2 px-2 py-2 rounded-lg border border-[#D7CFC1] text-xs font-mono"
              />
              <button type="submit" className="col-span-2 py-2 rounded-lg bg-[#164431] text-white text-xs font-semibold cursor-pointer">
                Add
              </button>
            </form>

            <div className="divide-y divide-[#F0EAE0]">
              {dayActivities.length === 0 ? (
                <p className="text-xs text-[#647A6F] py-3">No activities logged on {selectedDate}.</p>
              ) : (
                dayActivities.map((a) => (
                  <div key={a.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-[#113526]">{a.activity}</p>
                      <p className="text-[#647A6F]">{a.minutes} min · ~{a.caloriesBurned} kcal</p>
                    </div>
                    <button onClick={() => removeActivity(a.id)} className="text-[#647A6F] hover:text-[#991B1B] cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      {/* 7-Day Calorie Trend */}
      <section className="p-6 rounded-2xl bg-white border border-[#E4DDD0]">
        <h2 className="font-display text-xl font-semibold text-[#113526] mb-1">
          7-Day Calorie Intake Trend
        </h2>
        <p className="text-xs text-[#647A6F] mb-5">
          Estimated daily calories logged across the last seven days.
        </p>
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#4E6257" }} />
              <YAxis tick={{ fontSize: 11, fill: "#4E6257" }} />
              <Tooltip contentStyle={{ borderRadius: 10, borderColor: "#E4DDD0", fontSize: 12 }} />
              <Bar dataKey="calories" fill="#164431" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <DisclaimerNote compact />
    </div>
  );
}
