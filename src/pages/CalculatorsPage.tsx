import { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Save } from "lucide-react";
import { useApp } from "../context/AppContext";
import { DisclaimerNote, PageHeader } from "../components/ui/Shared";

type ActivityKey = "sedentary" | "light" | "moderate" | "active" | "very_active";
type GoalKey = "lose_gentle" | "lose_moderate" | "maintain" | "gain_gentle";
type MacroPreset = "balanced" | "pcos_lower_gi" | "high_protein" | "heart_dash";

const ACTIVITY_MULTIPLIERS: Record<ActivityKey, { factor: number; label: string }> = {
  sedentary: { factor: 1.2, label: "Sedentary (desk job, little exercise)" },
  light: { factor: 1.375, label: "Lightly active (1–3 days/week)" },
  moderate: { factor: 1.55, label: "Moderately active (3–5 days/week)" },
  active: { factor: 1.725, label: "Very active (6–7 days/week)" },
  very_active: { factor: 1.9, label: "Extra active (physical labor / athlete)" },
};

const MACRO_PRESETS: Record<MacroPreset, { label: string; carbs: number; protein: number; fat: number }> = {
  balanced: { label: "Balanced (50/20/30)", carbs: 50, protein: 20, fat: 30 },
  pcos_lower_gi: { label: "PCOS / Lower-GI (40/28/32)", carbs: 40, protein: 28, fat: 32 },
  high_protein: { label: "Higher Protein (40/30/30)", carbs: 40, protein: 30, fat: 30 },
  heart_dash: { label: "Heart / Fiber Focus (52/20/28)", carbs: 52, protein: 20, fat: 28 },
};

const COLORS = ["#164431", "#5EA37D", "#C8A97E"];

export function CalculatorsPage() {
  const { currentUser, updateProfile, notify } = useApp();

  const [age, setAge] = useState(currentUser?.age ?? 28);
  const [sex, setSex] = useState<"female" | "male">(currentUser?.sex ?? "female");
  const [heightCm, setHeightCm] = useState(currentUser?.heightCm ?? 164);
  const [weightKg, setWeightKg] = useState(currentUser?.weightKg ?? 65);
  const [activity, setActivity] = useState<ActivityKey>(currentUser?.activityLevel ?? "light");
  const [goal, setGoal] = useState<GoalKey>("maintain");
  const [proteinFactor, setProteinFactor] = useState(1.2);
  const [macroPreset, setMacroPreset] = useState<MacroPreset>("balanced");

  // Food Exchange Inputs
  const [exStarch, setExStarch] = useState(6);
  const [exFruit, setExFruit] = useState(2);
  const [exVeg, setExVeg] = useState(4);
  const [exMilk, setExMilk] = useState(2);
  const [exMeat, setExMeat] = useState(5);
  const [exFat, setExFat] = useState(4);

  const results = useMemo(() => {
    const h = Math.max(100, Math.min(240, Number(heightCm) || 165));
    const w = Math.max(25, Math.min(250, Number(weightKg) || 65));
    const a = Math.max(10, Math.min(110, Number(age) || 28));
    const hm = h / 100;

    // 1. BMI
    const bmi = w / (hm * hm);
    let bmiCategory = "Normal range";
    if (bmi < 18.5) bmiCategory = "Underweight";
    else if (bmi < 25) bmiCategory = "Normal weight";
    else if (bmi < 30) bmiCategory = "Overweight";
    else bmiCategory = "Obesity";

    // South Asian BMI context note
    const southAsianNote =
      bmi >= 23 && bmi < 25
        ? "Note: Asian-Pacific cutoffs often consider 23.0–24.9 kg/m² as elevated cardiometabolic risk."
        : bmi >= 27.5
        ? "Consider discussing waist circumference and metabolic labs with a clinician."
        : "BMI is a screening measure and does not directly assess body composition.";

    // 2. BMR (Mifflin-St Jeor)
    const bmr =
      sex === "male"
        ? 10 * w + 6.25 * h - 5 * a + 5
        : 10 * w + 6.25 * h - 5 * a - 161;

    // 3. TDEE
    const tdee = bmr * ACTIVITY_MULTIPLIERS[activity].factor;

    // 4. IBW (Devine Formula)
    const heightInches = h / 2.54;
    const inchesOver60 = Math.max(0, heightInches - 60);
    const ibw = sex === "male" ? 50 + 2.3 * inchesOver60 : 45.5 + 2.3 * inchesOver60;

    // 5. ABW (Clinical Adjusted Body Weight when actual > IBW)
    const abw = w > ibw ? ibw + 0.25 * (w - ibw) : w;

    // 6. Daily Calorie Target
    const goalAdj =
      goal === "lose_gentle" ? -300 : goal === "lose_moderate" ? -500 : goal === "gain_gentle" ? 300 : 0;
    const floor = sex === "male" ? 1500 : 1200;
    const dailyCalories = Math.max(floor, Math.round((tdee + goalAdj) / 10) * 10);

    // 7. Protein requirement (range + chosen factor)
    const proteinMin = Math.round(0.8 * w);
    const proteinMax = Math.round(1.6 * w);
    const proteinChosen = Math.round(proteinFactor * w);

    // 8. Macro Distribution
    const preset = MACRO_PRESETS[macroPreset];
    const carbG = Math.round((dailyCalories * (preset.carbs / 100)) / 4);
    const proteinG = Math.round((dailyCalories * (preset.protein / 100)) / 4);
    const fatG = Math.round((dailyCalories * (preset.fat / 100)) / 9);

    // 9. Fiber requirement (14g per 1000 kcal)
    const fiberG = Math.max(25, Math.round((dailyCalories / 1000) * 14));

    // 10. Fluid requirement (30-35 ml/kg)
    const fluidMinMl = Math.round(w * 30);
    const fluidMaxMl = Math.round(w * 35);
    const fluidAvgL = ((fluidMinMl + fluidMaxMl) / 2 / 1000).toFixed(1);
    const fluidGlasses = Math.round(((fluidMinMl + fluidMaxMl) / 2) / 250);

    return {
      bmi,
      bmiCategory,
      southAsianNote,
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      ibw: ibw.toFixed(1),
      abw: abw.toFixed(1),
      isAbwApplicable: w > ibw * 1.2,
      dailyCalories,
      proteinMin,
      proteinMax,
      proteinChosen,
      carbG,
      proteinG,
      fatG,
      fiberG,
      fluidMinMl,
      fluidMaxMl,
      fluidAvgL,
      fluidGlasses,
      macroData: [
        { name: "Carbs", value: carbG, pct: preset.carbs },
        { name: "Protein", value: proteinG, pct: preset.protein },
        { name: "Fat", value: fatG, pct: preset.fat },
      ],
    };
  }, [age, sex, heightCm, weightKg, activity, goal, proteinFactor, macroPreset]);

  const exchanges = useMemo(() => {
    const carbs = exStarch * 15 + exFruit * 15 + exVeg * 5 + exMilk * 12;
    const protein = exStarch * 3 + exVeg * 2 + exMilk * 8 + exMeat * 7;
    const fat = exStarch * 1 + exMilk * 2 + exMeat * 3 + exFat * 5;
    const kcal = exStarch * 80 + exFruit * 60 + exVeg * 25 + exMilk * 100 + exMeat * 55 + exFat * 45;
    return { carbs, protein, fat, kcal };
  }, [exStarch, exFruit, exVeg, exMilk, exMeat, exFat]);

  const handleSaveToProfile = () => {
    if (!currentUser) {
      notify("Sign in to save these targets directly to your profile.", "info");
      return;
    }
    updateProfile({
      age,
      sex,
      heightCm,
      weightKg,
      activityLevel: activity,
      dailyCalorieTarget: results.dailyCalories,
      dailyWaterGlassesTarget: Math.max(6, Math.min(14, results.fluidGlasses)),
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader
        eyebrow="12 Functional Nutrition Calculators"
        title="Clinical & Wellness Calculators"
        description="Enter your details once to compute BMI, BMR, TDEE, Ideal & Adjusted Body Weight, daily calories, protein, carbs, fats, fiber, fluid requirements, macro splits, and food exchanges."
        action={
          <button
            onClick={handleSaveToProfile}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#164431] hover:bg-[#0F3223] text-white text-sm font-medium cursor-pointer whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            Save Targets to Profile
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Inputs Column */}
        <section className="lg:col-span-4 p-6 rounded-2xl bg-white border border-[#E4DDD0] space-y-4 lg:sticky lg:top-20">
          <h2 className="font-display text-xl font-semibold text-[#113526]">Your Details</h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#4E6257] mb-1">Age (years)</label>
              <input
                type="number"
                min={10}
                max={110}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] bg-[#FBF9F5] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4E6257] mb-1">Biological Sex</label>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value as "female" | "male")}
                className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] bg-[#FBF9F5] text-sm"
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#4E6257] mb-1">Height (cm)</label>
              <input
                type="number"
                min={100}
                max={240}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] bg-[#FBF9F5] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4E6257] mb-1">Weight (kg)</label>
              <input
                type="number"
                min={25}
                max={250}
                step="0.5"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] bg-[#FBF9F5] text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E6257] mb-1">Activity Level</label>
            <select
              value={activity}
              onChange={(e) => setActivity(e.target.value as ActivityKey)}
              className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] bg-[#FBF9F5] text-sm"
            >
              {(Object.keys(ACTIVITY_MULTIPLIERS) as ActivityKey[]).map((k) => (
                <option key={k} value={k}>
                  {ACTIVITY_MULTIPLIERS[k].label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E6257] mb-1">Calorie Goal</label>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value as GoalKey)}
              className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] bg-[#FBF9F5] text-sm"
            >
              <option value="lose_gentle">Gentle weight loss (−300 kcal/day)</option>
              <option value="lose_moderate">Moderate weight loss (−500 kcal/day)</option>
              <option value="maintain">Maintain weight (TDEE)</option>
              <option value="gain_gentle">Healthy weight gain (+300 kcal/day)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E6257] mb-1">
              Protein Factor: <span className="font-mono text-[#113526]">{proteinFactor.toFixed(1)} g/kg</span>
            </label>
            <input
              type="range"
              min={0.8}
              max={2.0}
              step={0.1}
              value={proteinFactor}
              onChange={(e) => setProteinFactor(Number(e.target.value))}
              className="w-full accent-[#164431]"
            />
            <div className="flex justify-between text-[11px] text-[#647A6F] font-mono">
              <span>0.8 (RDA)</span>
              <span>1.2 (Active)</span>
              <span>2.0 (Athletic)</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E6257] mb-1">Macronutrient Split</label>
            <select
              value={macroPreset}
              onChange={(e) => setMacroPreset(e.target.value as MacroPreset)}
              className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] bg-[#FBF9F5] text-sm"
            >
              {(Object.keys(MACRO_PRESETS) as MacroPreset[]).map((k) => (
                <option key={k} value={k}>
                  {MACRO_PRESETS[k].label}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Results Column */}
        <section className="lg:col-span-8 space-y-6">
          {/* Core Anthropometric & Energy Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
              <p className="text-xs text-[#647A6F]">Body Mass Index (BMI)</p>
              <p className="mt-1 font-mono text-3xl font-semibold text-[#113526] tabular-nums">
                {results.bmi.toFixed(1)} <span className="text-xs font-sans font-normal text-[#647A6F]">kg/m²</span>
              </p>
              <p className="mt-1 text-xs font-semibold text-[#2E7858]">{results.bmiCategory}</p>
              <p className="mt-2 text-[11px] text-[#4E6257] leading-relaxed">{results.southAsianNote}</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
              <p className="text-xs text-[#647A6F]">Basal Metabolic Rate (BMR)</p>
              <p className="mt-1 font-mono text-3xl font-semibold text-[#113526] tabular-nums">
                {results.bmr} <span className="text-xs font-sans font-normal text-[#647A6F]">kcal</span>
              </p>
              <p className="mt-1 text-xs text-[#4E6257]">Mifflin-St Jeor estimate</p>
              <p className="mt-2 text-[11px] text-[#647A6F] leading-relaxed">
                Energy your body uses at complete rest for breathing, circulation, and organ function.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
              <p className="text-xs text-[#647A6F]">Daily Energy Needs (TDEE)</p>
              <p className="mt-1 font-mono text-3xl font-semibold text-[#113526] tabular-nums">
                {results.tdee} <span className="text-xs font-sans font-normal text-[#647A6F]">kcal</span>
              </p>
              <p className="mt-1 text-xs text-[#4E6257]">BMR × {ACTIVITY_MULTIPLIERS[activity].factor}</p>
              <p className="mt-2 text-[11px] text-[#647A6F] leading-relaxed">
                Estimated maintenance calories factoring in your typical weekly movement.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4]">
              <p className="text-xs text-[#3F6351]">Goal Calorie Requirement</p>
              <p className="mt-1 font-mono text-3xl font-semibold text-[#113526] tabular-nums">
                {results.dailyCalories} <span className="text-xs font-sans font-normal text-[#4E6257]">kcal/day</span>
              </p>
              <p className="mt-2 text-[11px] text-[#3E554A] leading-relaxed">
                Safe educational estimate (floor set at 1,200 kcal F / 1,500 kcal M).
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
              <p className="text-xs text-[#647A6F]">Ideal Body Weight (IBW)</p>
              <p className="mt-1 font-mono text-3xl font-semibold text-[#113526] tabular-nums">
                {results.ibw} <span className="text-xs font-sans font-normal text-[#647A6F]">kg</span>
              </p>
              <p className="mt-2 text-[11px] text-[#647A6F] leading-relaxed">
                Devine clinical reference equation based on height and sex. Not a rigid aesthetic target.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
              <p className="text-xs text-[#647A6F]">Adjusted Body Weight (ABW)</p>
              <p className="mt-1 font-mono text-3xl font-semibold text-[#113526] tabular-nums">
                {results.abw} <span className="text-xs font-sans font-normal text-[#647A6F]">kg</span>
              </p>
              <p className="mt-2 text-[11px] text-[#647A6F] leading-relaxed">
                {results.isAbwApplicable
                  ? "Used in clinical practice when actual weight exceeds 120% of IBW."
                  : "Currently equal or close to IBW; standard weight dosing typically applies."}
              </p>
            </div>
          </div>

          {/* Macro Split + Fiber + Fluid */}
          <div className="p-6 rounded-2xl bg-white border border-[#E4DDD0]">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={results.macroData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {results.macroData.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val, name) => [`${val} g/day`, name]}
                      contentStyle={{ borderRadius: 10, borderColor: "#E4DDD0", fontSize: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="md:col-span-7 space-y-4">
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#113526]">
                    Macronutrient, Fiber & Fluid Requirements
                  </h3>
                  <p className="text-xs text-[#647A6F] mt-0.5">
                    Based on {results.dailyCalories} kcal/day · {MACRO_PRESETS[macroPreset].label}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 font-mono tabular-nums">
                  <div className="p-3 rounded-xl bg-[#EFF7F2]">
                    <p className="text-[11px] font-sans text-[#4E6257]">Carbohydrates</p>
                    <p className="text-xl font-semibold text-[#164431]">{results.carbG}g</p>
                    <p className="text-[11px] text-[#647A6F]">{MACRO_PRESETS[macroPreset].carbs}%</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F2EDE3]">
                    <p className="text-[11px] font-sans text-[#4E6257]">Protein</p>
                    <p className="text-xl font-semibold text-[#113526]">{results.proteinG}g</p>
                    <p className="text-[11px] text-[#647A6F]">{MACRO_PRESETS[macroPreset].protein}%</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0]">
                    <p className="text-[11px] font-sans text-[#4E6257]">Healthy Fats</p>
                    <p className="text-xl font-semibold text-[#113526]">{results.fatG}g</p>
                    <p className="text-[11px] text-[#647A6F]">{MACRO_PRESETS[macroPreset].fat}%</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-[#F0EAE0]">
                  <div>
                    <p className="text-[#647A6F]">Protein (by weight)</p>
                    <p className="font-mono font-semibold text-[#113526] text-sm tabular-nums mt-0.5">
                      {results.proteinChosen}g <span className="font-normal text-[#647A6F]">({results.proteinMin}–{results.proteinMax}g)</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[#647A6F]">Fiber Target</p>
                    <p className="font-mono font-semibold text-[#113526] text-sm tabular-nums mt-0.5">
                      {results.fiberG} g/day
                    </p>
                  </div>
                  <div>
                    <p className="text-[#647A6F]">Fluid Requirement</p>
                    <p className="font-mono font-semibold text-[#113526] text-sm tabular-nums mt-0.5">
                      {results.fluidAvgL} L ({results.fluidGlasses} cups)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 12. Food Exchange Calculator */}
          <div className="p-6 rounded-2xl bg-white border border-[#E4DDD0] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#113526]">
                  Food Exchange Calculator
                </h3>
                <p className="text-xs text-[#4E6257] mt-0.5">
                  Adjust daily exchanges to estimate total energy and macros (standard ADA/clinical exchange values).
                </p>
              </div>
              <div className="text-right font-mono tabular-nums">
                <p className="text-2xl font-semibold text-[#164431]">{exchanges.kcal} kcal</p>
                <p className="text-[11px] text-[#647A6F]">
                  C {exchanges.carbs}g · P {exchanges.protein}g · F {exchanges.fat}g
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {[
                { label: "Starch / Grain (80 kcal)", val: exStarch, set: setExStarch },
                { label: "Fruit (60 kcal)", val: exFruit, set: setExFruit },
                { label: "Vegetables (25 kcal)", val: exVeg, set: setExVeg },
                { label: "Low-Fat Milk (100 kcal)", val: exMilk, set: setExMilk },
                { label: "Lean Meat/Protein (55 kcal)", val: exMeat, set: setExMeat },
                { label: "Fats / Oils (45 kcal)", val: exFat, set: setExFat },
              ].map((item) => (
                <div key={item.label} className="p-3 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0]">
                  <label className="block text-[11px] font-medium text-[#4E6257] mb-1.5">
                    {item.label}
                  </label>
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => item.set(Math.max(0, item.val - 1))}
                      className="w-7 h-7 rounded-md bg-white border border-[#D7CFC1] text-[#113526] font-semibold cursor-pointer"
                    >
                      −
                    </button>
                    <span className="font-mono font-semibold text-[#113526] tabular-nums">{item.val}</span>
                    <button
                      onClick={() => item.set(Math.min(20, item.val + 1))}
                      className="w-7 h-7 rounded-md bg-white border border-[#D7CFC1] text-[#113526] font-semibold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <DisclaimerNote
            text="Educational estimates vs. clinical verification: These equations provide standardized starting points. Medical conditions (such as CKD, pregnancy, edema, thyroid disorders, or eating disorders) require individualized clinical assessment by a registered dietitian or physician."
          />
        </section>
      </div>
    </div>
  );
}
