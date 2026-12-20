import { useState } from "react";
import { Bookmark, Loader2, Sparkles, Trash2, Utensils } from "lucide-react";
import { useApp } from "../context/AppContext";
import type { PlannedDay, SavedMealPlan } from "../types";
import { DisclaimerNote, PageHeader } from "../components/ui/Shared";

function buildInstantPlan(params: {
  goal: string;
  dietType: string;
  condition: string;
  targetCalories: number;
  duration: "daily" | "weekly";
}): SavedMealPlan {
  const isVeg = params.dietType === "Vegetarian";
  const isGF = params.condition === "Celiac / Gluten-Free";
  const scale = params.targetCalories / 1800;

  const s = (v: number) => Math.round(v * scale);

  const dayTemplates: PlannedDay[] = [
    {
      dayLabel: "Day 1",
      meals: [
        { slot: "Breakfast", name: isVeg ? "Plain Dahi, Oats, Chia & Guava Bowl" : "2-Egg Spinach Omelette + " + (isGF ? "Besan Cheela" : "1 Thin Chapati"), portion: "1 bowl + side tea (no sugar)", calories: s(340), protein: s(18), carbs: s(32), fat: s(14), fiber: 6, tip: "Anchor the morning with protein for steadier fullness." },
        { slot: "Morning Snack", name: "Fresh Apple & Soaked Almonds", portion: "1 medium apple + 10 almonds", calories: s(170), protein: s(3), carbs: s(26), fat: s(7), fiber: 5 },
        { slot: "Lunch", name: isVeg ? "Moong Masoor Daal + Kachumber Salad" : "Grilled Chicken Tikka + Moong Daal", portion: isGF ? "1 cup brown rice + 1 cup daal" : "1.5 thin chapati + 1 cup daal", calories: s(520), protein: s(isVeg ? 20 : 38), carbs: s(54), fat: s(15), fiber: 10 },
        { slot: "Evening Snack", name: "Healthy Yogurt Chana Chaat", portion: "1 small bowl (180g)", calories: s(210), protein: s(10), carbs: s(31), fat: s(4), fiber: 7 },
        { slot: "Dinner", name: isVeg ? "Kala Chana Masala + Bhindi Sabzi" : "Grilled Spiced Fish + Roasted Broccoli", portion: isGF ? "3/4 cup steamed rice + veggies" : "1 thin roti + large veggie side", calories: s(460), protein: s(isVeg ? 18 : 34), carbs: s(42), fat: s(18), fiber: 9 },
      ],
    },
    {
      dayLabel: "Day 2",
      meals: [
        { slot: "Breakfast", name: "Oats Dalia with Low-Fat Milk & Flaxseed", portion: "1 cup cooked + 1 tbsp flax", calories: s(330), protein: s(14), carbs: s(45), fat: s(9), fiber: 7 },
        { slot: "Morning Snack", name: "Fresh Guava & Walnuts", portion: "2 small guavas + 5 walnut halves", calories: s(150), protein: s(4), carbs: s(17), fat: s(7), fiber: 6 },
        { slot: "Lunch", name: isVeg ? "Rajma Masala & Brown Rice" : "Home-Style Chicken Biryani (Light Oil) + Raita", portion: "1.25 cups + kachumber salad", calories: s(540), protein: s(isVeg ? 18 : 26), carbs: s(64), fat: s(16), fiber: 6 },
        { slot: "Evening Snack", name: "Namkeen Lassi & Roasted Chickpeas", portion: "1 glass lassi + 30g chana", calories: s(195), protein: s(11), carbs: s(24), fat: s(6), fiber: 4 },
        { slot: "Dinner", name: isVeg ? "Palak Paneer (Low-Fat) + Salad" : "Chicken Vegetable Karahi (1 tsp oil) + Salad", portion: isGF ? "1 makki roti" : "1 thin whole wheat roti", calories: s(475), protein: s(isVeg ? 20 : 32), carbs: s(36), fat: s(20), fiber: 6 },
      ],
    },
    {
      dayLabel: "Day 3",
      meals: [
        { slot: "Breakfast", name: isVeg ? "Besan Vegetable Cheela + Dahi" : "2 Boiled Eggs + " + (isGF ? "GF Toast" : "1 Whole Wheat Roti"), portion: "2 medium cheelas / 1 plate", calories: s(350), protein: s(19), carbs: s(30), fat: s(15), fiber: 6 },
        { slot: "Morning Snack", name: "Pomegranate Arils & Chia Yogurt", portion: "1/2 cup pomegranate + 1/2 cup dahi", calories: s(165), protein: s(7), carbs: s(23), fat: s(5), fiber: 4 },
        { slot: "Lunch", name: "Chana Daal Curry + Fresh Kachumber", portion: isGF ? "1 cup brown rice + 1 cup daal" : "1.5 thin chapati + 1 cup daal", calories: s(515), protein: s(20), carbs: s(65), fat: s(14), fiber: 11 },
        { slot: "Evening Snack", name: "Almonds & Unsweetened Green Tea", portion: "12 almonds + 1 cup tea", calories: s(130), protein: s(4), carbs: s(5), fat: s(11), fiber: 3 },
        { slot: "Dinner", name: isVeg ? "Moong Daal Khichdi + Raita" : "2 Homemade Shami Kababs + Lentil Soup", portion: "1 full bowl + side salad", calories: s(490), protein: s(isVeg ? 16 : 29), carbs: s(48), fat: s(18), fiber: 7 },
      ],
    },
  ];

  const days: PlannedDay[] =
    params.duration === "daily"
      ? [dayTemplates[0]]
      : Array.from({ length: 7 }, (_, i) => ({
          ...dayTemplates[i % dayTemplates.length],
          dayLabel: `Day ${i + 1}`,
        }));

  return {
    id: "mp-" + Date.now(),
    createdAt: new Date().toISOString().slice(0, 10),
    title: `${params.goal} (${params.duration === "weekly" ? "7-Day" : "Daily"} Plan)`,
    summary: `Balanced home-style Pakistani plan targeting roughly ${params.targetCalories} kcal/day · ${params.dietType}${params.condition !== "None" ? ` · Focus: ${params.condition}` : ""}.`,
    goal: params.goal,
    dietType: params.dietType,
    duration: params.duration,
    targetCalories: params.targetCalories,
    days,
    hydrationNote: "Aim for 2.0–2.8 L of water daily spaced evenly between meals; keep chai/coffee light in sugar.",
    source: "instant",
  };
}

export function MealPlannerPage() {
  const { currentUser, savedMealPlans, saveMealPlan, deleteMealPlan, notify } = useApp();

  const [goal, setGoal] = useState("Balanced Wellness");
  const [dietType, setDietType] = useState("Balanced Omnivore");
  const [condition, setCondition] = useState("None");
  const [allergies, setAllergies] = useState("");
  const [targetCalories, setTargetCalories] = useState(currentUser?.dailyCalorieTarget ?? 1800);
  const [duration, setDuration] = useState<"daily" | "weekly">("daily");
  const [activePlan, setActivePlan] = useState<SavedMealPlan | null>(null);
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiError, setAiError] = useState("");

  const handleInstant = () => {
    setAiError("");
    const plan = buildInstantPlan({ goal, dietType, condition, targetCalories, duration });
    setActivePlan(plan);
    setActiveDayIdx(0);
  };

  const handleGenerateAI = async () => {
    setAiError("");
    setLoadingAI(true);
    try {
      const res = await fetch("/api/ai/meal-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal, dietType, allergies, condition, targetCalories, duration }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || "Unable to generate AI meal plan right now.");
        return;
      }
      const p = data.plan;
      setActivePlan({
        id: "mp-ai-" + Date.now(),
        createdAt: new Date().toISOString().slice(0, 10),
        title: p.title || `${goal} Plan`,
        summary: p.summary || "Personalized AI-assisted educational meal plan.",
        goal,
        dietType,
        duration,
        targetCalories,
        days: p.days,
        hydrationNote: p.hydrationNote || "Stay hydrated with 8+ cups of plain water daily.",
        source: "ai",
      });
      setActiveDayIdx(0);
      notify("Personalized AI meal plan generated.");
    } catch {
      setAiError("Network error contacting the AI meal planning service. Try the instant template builder instead.");
    } finally {
      setLoadingAI(false);
    }
  };

  const currentDay = activePlan?.days[activeDayIdx];
  const dayTotals = currentDay?.meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
      fiber: acc.fiber + m.fiber,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader
        eyebrow="Personalized Daily & Weekly Planning"
        title="Meal Planner"
        description="Generate practical 5-meal plans (Breakfast, Morning Snack, Lunch, Evening Snack, Dinner) tailored to your goals, dietary preferences, allergies, and Pakistani kitchen staples."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls */}
        <section className="lg:col-span-4 p-6 rounded-2xl bg-white border border-[#E4DDD0] space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#113526]">Plan Preferences</h2>

          <div>
            <label className="block text-xs font-semibold text-[#4E6257] mb-1">Nutritional Goal</label>
            <select value={goal} onChange={(e) => setGoal(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] bg-[#FBF9F5] text-sm">
              <option>Balanced Wellness</option>
              <option>Sustainable Weight Loss</option>
              <option>Healthy Weight Gain</option>
              <option>PCOS & Insulin Support</option>
              <option>Muscle & Protein Focus</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E6257] mb-1">Dietary Preference</label>
            <select value={dietType} onChange={(e) => setDietType(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] bg-[#FBF9F5] text-sm">
              <option>Balanced Omnivore</option>
              <option>Vegetarian</option>
              <option>High Protein</option>
              <option>Lower Glycemic Load</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E6257] mb-1">Health Consideration</label>
            <select value={condition} onChange={(e) => setCondition(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] bg-[#FBF9F5] text-sm">
              <option>None</option>
              <option>PCOS</option>
              <option>Type 2 Diabetes</option>
              <option>Hypertension (Low Sodium)</option>
              <option>Anemia (Iron-Rich)</option>
              <option>Celiac / Gluten-Free</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E6257] mb-1">Food Allergies / Avoidances</label>
            <input
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              placeholder="e.g., peanuts, lactose, shellfish"
              className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] bg-[#FBF9F5] text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#4E6257] mb-1">Target kcal/day</label>
              <input
                type="number"
                min={1200}
                max={4000}
                step={50}
                value={targetCalories}
                onChange={(e) => setTargetCalories(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] bg-[#FBF9F5] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4E6257] mb-1">Duration</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value as "daily" | "weekly")}
                className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] bg-[#FBF9F5] text-sm"
              >
                <option value="daily">1 Day Plan</option>
                <option value="weekly">7 Day Plan</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              onClick={handleInstant}
              className="w-full py-2.5 rounded-xl bg-[#164431] hover:bg-[#0F3223] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Build Instant Meal Plan
            </button>
            <button
              onClick={handleGenerateAI}
              disabled={loadingAI}
              className="w-full py-2.5 rounded-xl bg-[#E2F0E7] hover:bg-[#CBE4D4] disabled:opacity-60 text-[#113526] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {loadingAI ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating with AI...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Custom Plan with AI
                </>
              )}
            </button>
          </div>

          {aiError && (
            <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] p-3 rounded-xl">
              {aiError}
            </p>
          )}

          {savedMealPlans.length > 0 && (
            <div className="pt-4 border-t border-[#E4DDD0] space-y-2">
              <p className="text-xs font-semibold text-[#4E6257]">Saved Plans ({savedMealPlans.length})</p>
              {savedMealPlans.map((sp) => (
                <div key={sp.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#FBF9F5] border border-[#E4DDD0]">
                  <button
                    onClick={() => {
                      setActivePlan(sp);
                      setActiveDayIdx(0);
                    }}
                    className="text-left text-xs truncate cursor-pointer flex-1"
                  >
                    <p className="font-semibold text-[#113526] truncate">{sp.title}</p>
                    <p className="text-[11px] text-[#647A6F]">{sp.createdAt} · {sp.targetCalories} kcal</p>
                  </button>
                  <button onClick={() => deleteMealPlan(sp.id)} className="text-[#647A6F] hover:text-[#991B1B] cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Plan Output */}
        <section className="lg:col-span-8 space-y-6">
          {!activePlan ? (
            <div className="p-12 rounded-2xl bg-white border border-[#E4DDD0] text-center space-y-3">
              <Utensils className="w-9 h-9 text-[#2E7858] mx-auto opacity-70" />
              <h2 className="font-display text-2xl font-semibold text-[#113526]">
                Ready to build your meal plan
              </h2>
              <p className="text-sm text-[#4E6257] max-w-md mx-auto">
                Select your goals and preferences on the left, then click Build Instant Meal Plan or use AI to customize for allergies and health considerations.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="p-6 rounded-2xl bg-white border border-[#E4DDD0]">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#2E7858] font-semibold">
                      {activePlan.source === "ai" ? "AI-Generated Educational Plan" : "Instant Balanced Template"} · {activePlan.duration === "weekly" ? "7 Days" : "1 Day"}
                    </p>
                    <h2 className="font-display text-2xl font-semibold text-[#113526] mt-1">
                      {activePlan.title}
                    </h2>
                    <p className="text-sm text-[#4E6257] mt-1">{activePlan.summary}</p>
                  </div>
                  <button
                    onClick={() => saveMealPlan(activePlan)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EFF7F2] hover:bg-[#164431] text-[#113526] hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    Save Plan
                  </button>
                </div>

                {activePlan.days.length > 1 && (
                  <div className="flex flex-wrap gap-1.5 mt-5 pt-4 border-t border-[#F0EAE0]">
                    {activePlan.days.map((d, idx) => (
                      <button
                        key={d.dayLabel}
                        onClick={() => setActiveDayIdx(idx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                          activeDayIdx === idx
                            ? "bg-[#164431] text-white"
                            : "bg-[#F2EDE3] text-[#3E5248] hover:bg-[#E4DDD0]"
                        }`}
                      >
                        {d.dayLabel}
                      </button>
                    ))}
                  </div>
                )}

                {dayTotals && (
                  <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-3 p-3.5 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0] text-center font-mono tabular-nums">
                    <div><p className="text-base font-semibold text-[#113526]">{Math.round(dayTotals.calories)}</p><p className="text-[11px] font-sans text-[#647A6F]">Total kcal</p></div>
                    <div><p className="text-base font-semibold text-[#113526]">{Math.round(dayTotals.protein)}g</p><p className="text-[11px] font-sans text-[#647A6F]">Protein</p></div>
                    <div><p className="text-base font-semibold text-[#113526]">{Math.round(dayTotals.carbs)}g</p><p className="text-[11px] font-sans text-[#647A6F]">Carbs</p></div>
                    <div><p className="text-base font-semibold text-[#113526]">{Math.round(dayTotals.fat)}g</p><p className="text-[11px] font-sans text-[#647A6F]">Fat</p></div>
                    <div><p className="text-base font-semibold text-[#2E7858]">{Math.round(dayTotals.fiber)}g</p><p className="text-[11px] font-sans text-[#647A6F]">Fiber</p></div>
                  </div>
                )}
              </div>

              <div className="divide-y divide-[#E4DDD0] rounded-2xl bg-white border border-[#E4DDD0] overflow-hidden">
                {currentDay?.meals.map((meal, i) => (
                  <div key={`${meal.slot}-${i}`} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-[#2E7858]">{meal.slot}</p>
                      <h3 className="font-display text-lg font-semibold text-[#113526] mt-0.5">{meal.name}</h3>
                      <p className="text-xs text-[#4E6257] mt-0.5">Portion: {meal.portion}</p>
                      {meal.tip && <p className="text-xs text-[#647A6F] mt-1">{meal.tip}</p>}
                    </div>
                    <div className="flex sm:flex-col items-end justify-between gap-1 font-mono tabular-nums text-right shrink-0">
                      <span className="text-base font-semibold text-[#113526]">{Math.round(meal.calories)} kcal</span>
                      <span className="text-[11px] text-[#647A6F]">
                        P {Math.round(meal.protein)}g · C {Math.round(meal.carbs)}g · F {Math.round(meal.fat)}g · Fib {Math.round(meal.fiber)}g
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-xs text-[#3E5248] bg-[#EFF7F2] border border-[#CBE4D4] px-4 py-3 rounded-xl">
                <strong>Hydration note:</strong> {activePlan.hydrationNote}
              </p>
            </div>
          )}

          <DisclaimerNote compact />
        </section>
      </div>
    </div>
  );
}
