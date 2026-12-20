import { useState } from "react";
import {
  Activity,
  ArrowRight,
  Calculator,
  Database,
  GraduationCap,
  HeartPulse,
  Plus,
  Scale,
  ShieldCheck,
  Trash2,
  Users,
  Utensils,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { ROLE_DESCRIPTIONS, ROLE_LABELS, type PatientRecord } from "../types";
import { DisclaimerNote, PageHeader } from "../components/ui/Shared";

export function DashboardPage() {
  const {
    currentUser,
    navigate,
    todayISO,
    diary,
    waterByDate,
    weights,
    pcosLogs,
    savedMealPlans,
    patients,
    addPatient,
    deletePatient,
  } = useApp();

  // Professional Patient Form
  const [pName, setPName] = useState("");
  const [pAge, setPAge] = useState(30);
  const [pSex, setPSex] = useState<"female" | "male">("female");
  const [pHeight, setPHeight] = useState(162);
  const [pWeight, setPWeight] = useState(68);
  const [pFocus, setPFocus] = useState("Weight Management");
  const [pNotes, setPNotes] = useState("");
  const [showAddPatient, setShowAddPatient] = useState(false);

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-5">
        <h1 className="font-display text-3xl font-semibold text-[#113526]">
          Sign in to open your personalized dashboard
        </h1>
        <p className="text-sm text-[#4E6257]">
          NutriCare adapts your dashboard for General Users, PCOS Wellness, Weight Management, Nutrition Students, Nutrition Professionals, and Administrators.
        </p>
        <button
          onClick={() => navigate("auth")}
          className="px-6 py-3 rounded-xl bg-[#164431] hover:bg-[#0F3223] text-white text-sm font-semibold cursor-pointer"
        >
          Go to Login & Role Selection
        </button>
      </div>
    );
  }

  const todayCalories = diary
    .filter((d) => d.date === todayISO)
    .reduce((sum, d) => sum + d.calories, 0);
  const todayWater = waterByDate[todayISO] ?? 0;
  const latestWeight = weights[weights.length - 1]?.weightKg ?? currentUser.weightKg ?? 65;

  const handleCreatePatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    const bmr =
      pSex === "male"
        ? 10 * pWeight + 6.25 * pHeight - 5 * pAge + 5
        : 10 * pWeight + 6.25 * pHeight - 5 * pAge - 161;
    const tdee = Math.round((bmr * 1.375) / 10) * 10;
    const record: Omit<PatientRecord, "id"> = {
      name: pName.trim(),
      age: Number(pAge),
      sex: pSex,
      heightCm: Number(pHeight),
      weightKg: Number(pWeight),
      primaryFocus: pFocus,
      activityLevel: "light",
      calorieTarget: tdee,
      proteinTargetG: Math.round(pWeight * 1.1),
      dietaryNotes: pNotes.trim() || "Initial assessment recorded; confirm lab markers before finalizing clinical plan.",
      lastVisit: todayISO,
      status: "Active",
    };
    addPatient(record);
    setPName("");
    setPNotes("");
    setShowAddPatient(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <PageHeader
        eyebrow={`${ROLE_LABELS[currentUser.role]} Dashboard`}
        title={`Welcome, ${currentUser.name}`}
        description={ROLE_DESCRIPTIONS[currentUser.role]}
        action={
          currentUser.role === "admin" ? (
            <button
              onClick={() => navigate("admin")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#164431] text-white text-sm font-semibold cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              Open Admin Console
            </button>
          ) : (
            <button
              onClick={() => navigate("health-tracker")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#164431] text-white text-sm font-semibold cursor-pointer"
            >
              <Activity className="w-4 h-4" />
              Log Today's Meals
            </button>
          )
        }
      />

      {/* Shared Live Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
          <p className="text-xs text-[#647A6F]">Today's Intake</p>
          <p className="font-mono text-3xl font-semibold text-[#113526] tabular-nums mt-1">
            {Math.round(todayCalories)} <span className="text-xs font-sans font-normal text-[#647A6F]">/ {currentUser.dailyCalorieTarget ?? 1850} kcal</span>
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
          <p className="text-xs text-[#647A6F]">Water Glasses</p>
          <p className="font-mono text-3xl font-semibold text-[#113526] tabular-nums mt-1">
            {todayWater} <span className="text-xs font-sans font-normal text-[#647A6F]">/ {currentUser.dailyWaterGlassesTarget ?? 8} cups</span>
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
          <p className="text-xs text-[#647A6F]">Latest Weight</p>
          <p className="font-mono text-3xl font-semibold text-[#113526] tabular-nums mt-1">
            {latestWeight} <span className="text-xs font-sans font-normal text-[#647A6F]">kg</span>
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4]">
          <p className="text-xs text-[#3F6351]">Saved Meal Plans</p>
          <p className="font-mono text-3xl font-semibold text-[#113526] tabular-nums mt-1">
            {savedMealPlans.length}
          </p>
        </div>
      </div>

      {/* Role-Specific Primary Section */}
      {currentUser.role === "nutrition_professional" && (
        <section className="p-6 rounded-2xl bg-white border border-[#E4DDD0] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#113526] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#164431]" />
                Patient Assessment & Roster
              </h2>
              <p className="text-xs text-[#4E6257] mt-0.5">
                Track client anthropometrics, estimated energy targets, dietary notes, and follow-up status.
              </p>
            </div>
            <button
              onClick={() => setShowAddPatient((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#164431] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Patient Record
            </button>
          </div>

          {showAddPatient && (
            <form onSubmit={handleCreatePatient} className="p-4 rounded-xl bg-[#EFF7F2] border border-[#CBE4D4] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input required value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Patient full name" className="px-3 py-2 rounded-lg bg-white border border-[#CBE4D4] text-xs" />
              <input value={pFocus} onChange={(e) => setPFocus(e.target.value)} placeholder="Primary focus (e.g., PCOS)" className="px-3 py-2 rounded-lg bg-white border border-[#CBE4D4] text-xs" />
              <div className="flex gap-2">
                <input type="number" value={pAge} onChange={(e) => setPAge(Number(e.target.value))} placeholder="Age" className="w-1/2 px-2 py-2 rounded-lg bg-white border border-[#CBE4D4] text-xs font-mono" />
                <select value={pSex} onChange={(e) => setPSex(e.target.value as "female" | "male")} className="w-1/2 px-2 py-2 rounded-lg bg-white border border-[#CBE4D4] text-xs">
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input type="number" value={pHeight} onChange={(e) => setPHeight(Number(e.target.value))} placeholder="cm" className="w-1/2 px-2 py-2 rounded-lg bg-white border border-[#CBE4D4] text-xs font-mono" />
                <input type="number" value={pWeight} onChange={(e) => setPWeight(Number(e.target.value))} placeholder="kg" className="w-1/2 px-2 py-2 rounded-lg bg-white border border-[#CBE4D4] text-xs font-mono" />
              </div>
              <input value={pNotes} onChange={(e) => setPNotes(e.target.value)} placeholder="Clinical dietary notes..." className="sm:col-span-2 lg:col-span-3 px-3 py-2 rounded-lg bg-white border border-[#CBE4D4] text-xs" />
              <button type="submit" className="py-2 rounded-lg bg-[#164431] text-white text-xs font-semibold cursor-pointer">
                Save Record
              </button>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FBF9F5] border-y border-[#E4DDD0] text-xs text-[#4E6257]">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">Patient</th>
                  <th className="text-left px-4 py-3 font-semibold">Focus</th>
                  <th className="text-right px-4 py-3 font-semibold">BMI</th>
                  <th className="text-right px-4 py-3 font-semibold">Est. Target</th>
                  <th className="text-left px-4 py-3 font-semibold">Notes</th>
                  <th className="text-right px-4 py-3 font-semibold">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE0]">
                {patients.map((pat) => {
                  const hm = pat.heightCm / 100;
                  const bmi = (pat.weightKg / (hm * hm)).toFixed(1);
                  return (
                    <tr key={pat.id} className="align-top">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#113526]">{pat.name}</p>
                        <p className="text-xs text-[#647A6F]">{pat.age}y · {pat.sex} · Last: {pat.lastVisit}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#2E7858] font-medium">{pat.primaryFocus}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-xs">{bmi}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-xs">
                        {pat.calorieTarget} kcal · {pat.proteinTargetG}g P
                      </td>
                      <td className="px-4 py-3 text-xs text-[#4E6257] max-w-xs">{pat.dietaryNotes}</td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => deletePatient(pat.id)} className="text-[#647A6F] hover:text-[#991B1B] cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {currentUser.role === "pcos_user" && (
        <section className="p-6 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#2E7858]">Your PCOS Tracker</p>
            <h2 className="font-display text-2xl font-semibold text-[#113526] mt-0.5">
              {pcosLogs.length} cycle & symptom logs recorded
            </h2>
            <p className="text-xs text-[#3E554A] mt-1">
              Latest entry: {pcosLogs[0] ? `${pcosLogs[0].date} — ${pcosLogs[0].symptoms.join(", ")}` : "None yet."}
            </p>
          </div>
          <button
            onClick={() => navigate("pcos")}
            className="px-5 py-2.5 rounded-xl bg-[#164431] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            Open PCOS Management
          </button>
        </section>
      )}

      {/* Role-Aware Quick Access Grid */}
      <section>
        <h2 className="font-display text-2xl font-semibold text-[#113526] mb-5">
          Your Recommended Tools
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { id: "calculators" as const, title: "Nutrition Calculators", desc: "BMI, BMR, TDEE, IBW, ABW, protein, fiber, fluid, and food exchanges.", icon: Calculator },
            { id: "foods" as const, title: "Pakistani Food Database", desc: "Search 45+ everyday staples and add portions directly to your diary.", icon: Database },
            { id: "meal-planner" as const, title: "Meal Planner", desc: "Generate daily or 7-day plans tailored to preferences and allergies.", icon: Utensils },
            { id: "pcos" as const, title: "PCOS Management", desc: "Insulin resistance literacy, meal ideas, and symptom/cycle logs.", icon: HeartPulse },
            { id: "weight" as const, title: "Weight Management", desc: "Deficit/surplus education and interactive weight trend charts.", icon: Scale },
            { id: "student-corner" as const, title: "Student Corner", desc: "NCP steps, PES builder, food exchange lists, and case studies.", icon: GraduationCap },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                onClick={() => navigate(card.id)}
                className="group text-left p-5 rounded-2xl bg-white border border-[#E4DDD0] hover:border-[#164431]/50 transition-colors cursor-pointer"
              >
                <Icon className="w-5 h-5 text-[#164431] mb-3" />
                <h3 className="font-display text-lg font-semibold text-[#113526] flex items-center justify-between">
                  {card.title}
                  <ArrowRight className="w-4 h-4 text-[#647A6F] group-hover:text-[#164431]" />
                </h3>
                <p className="mt-1.5 text-xs text-[#4E6257] leading-relaxed">{card.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      <DisclaimerNote compact />
    </div>
  );
}
