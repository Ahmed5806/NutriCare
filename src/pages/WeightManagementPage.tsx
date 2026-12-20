import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Plus } from "lucide-react";
import { useApp } from "../context/AppContext";
import { DisclaimerNote, PageHeader } from "../components/ui/Shared";

export function WeightManagementPage() {
  const { weights, addWeightEntry, diary, currentUser, todayISO, navigate } = useApp();
  const [goalMode, setGoalMode] = useState<"loss" | "gain">("loss");
  const [newWeight, setNewWeight] = useState<string>(
    String(weights[weights.length - 1]?.weightKg ?? currentUser?.weightKg ?? 62)
  );
  const [newDate, setNewDate] = useState(todayISO);
  const [newNote, setNewNote] = useState("");

  const latestWeight = weights[weights.length - 1]?.weightKg ?? currentUser?.weightKg ?? 62;
  const startWeight = weights[0]?.weightKg ?? latestWeight;
  const delta = Number((latestWeight - startWeight).toFixed(1));
  const todayCalories = diary
    .filter((d) => d.date === todayISO)
    .reduce((sum, d) => sum + d.calories, 0);
  const calorieTarget = currentUser?.dailyCalorieTarget ?? 1850;
  const pct = Math.min(100, Math.round((todayCalories / Math.max(1, calorieTarget)) * 100));

  const handleLogWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(newWeight);
    if (!val || val < 25 || val > 250) return;
    addWeightEntry({ date: newDate, weightKg: Number(val.toFixed(1)), note: newNote.trim() || undefined });
    setNewNote("");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <PageHeader
        eyebrow="Sustainable Energy Balance"
        title="Weight Management"
        description="Practical, safe guidance for gradual weight loss or healthy weight gain—pairing calorie awareness, Pakistani meal ideas, and interactive progress tracking."
        action={
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F2EDE3]">
            <button
              onClick={() => setGoalMode("loss")}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                goalMode === "loss" ? "bg-[#164431] text-white" : "text-[#3E5248]"
              }`}
            >
              Weight Loss Guide
            </button>
            <button
              onClick={() => setGoalMode("gain")}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                goalMode === "gain" ? "bg-[#164431] text-white" : "text-[#3E5248]"
              }`}
            >
              Weight Gain Guide
            </button>
          </div>
        }
      />

      {/* Top KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
          <p className="text-xs text-[#647A6F]">Latest Recorded Weight</p>
          <p className="font-mono text-3xl font-semibold text-[#113526] tabular-nums mt-1">
            {latestWeight} <span className="text-xs font-sans font-normal">kg</span>
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
          <p className="text-xs text-[#647A6F]">Change Since Start</p>
          <p className={`font-mono text-3xl font-semibold tabular-nums mt-1 ${delta <= 0 ? "text-[#164431]" : "text-[#9A5826]"}`}>
            {delta > 0 ? `+${delta}` : delta} <span className="text-xs font-sans font-normal text-[#647A6F]">kg</span>
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
          <p className="text-xs text-[#647A6F]">Today's Logged Intake</p>
          <p className="font-mono text-3xl font-semibold text-[#113526] tabular-nums mt-1">
            {Math.round(todayCalories)} <span className="text-xs font-sans font-normal text-[#647A6F]">/ {calorieTarget} kcal</span>
          </p>
          <div className="mt-2 h-2 rounded-full bg-[#E4DDD0] overflow-hidden">
            <div className="h-full bg-[#164431] rounded-full" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4] flex flex-col justify-between">
          <p className="text-xs text-[#3F6351]">Need Updated Targets?</p>
          <button
            onClick={() => navigate("calculators")}
            className="mt-2 py-2 px-3 rounded-lg bg-[#164431] text-white text-xs font-semibold cursor-pointer"
          >
            Recalculate TDEE & BMI
          </button>
        </div>
      </div>

      {/* Weight Chart + Log Entry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 p-6 rounded-2xl bg-white border border-[#E4DDD0]">
          <h2 className="font-display text-xl font-semibold text-[#113526] mb-1">
            Weight Progress Chart
          </h2>
          <p className="text-xs text-[#647A6F] mb-5">
            Track weekly trends rather than single-day water fluctuations.
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weights} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#4E6257" }} />
                <YAxis
                  domain={["dataMin - 2", "dataMax + 2"]}
                  tick={{ fontSize: 11, fill: "#4E6257" }}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 10, borderColor: "#E4DDD0", fontSize: 12 }}
                  formatter={(v) => [`${v} kg`, "Weight"]}
                />
                <Line
                  type="monotone"
                  dataKey="weightKg"
                  stroke="#164431"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#164431" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <form onSubmit={handleLogWeight} className="lg:col-span-4 p-6 rounded-2xl bg-white border border-[#E4DDD0] space-y-4">
          <h3 className="font-display text-xl font-semibold text-[#113526]">Log Weight Entry</h3>
          <div>
            <label className="block text-xs font-semibold text-[#4E6257] mb-1">Date</label>
            <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4E6257] mb-1">Weight (kg)</label>
            <input type="number" step="0.1" min={25} max={250} value={newWeight} onChange={(e) => setNewWeight(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] text-sm font-mono tabular-nums" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4E6257] mb-1">Note (optional)</label>
            <input value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="e.g., Consistent evening walks" className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] text-sm" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#164431] hover:bg-[#0F3223] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
            <Plus className="w-4 h-4" />
            Save Entry
          </button>
        </form>
      </div>

      {/* Education: Deficit vs Surplus */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4] space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#113526]">
            {goalMode === "loss" ? "Healthy Calorie Deficit" : "Healthy Calorie Surplus"}
          </h2>
          {goalMode === "loss" ? (
            <ul className="space-y-2.5 text-sm text-[#3E554A] list-disc pl-5 leading-relaxed">
              <li>A gentle deficit of <strong>300–500 kcal/day</strong> typically supports ~0.25–0.5 kg/week while preserving energy and muscle.</li>
              <li>Anchor every meal with lean protein (eggs, chicken, fish, daal, plain dahi) and high-fiber vegetables for natural fullness.</li>
              <li>Limit liquid calories like sugary chai, sodas, and packaged juices rather than banning roti or rice.</li>
              <li>Avoid extreme starvation plans or cutting below 1,200 kcal/day (F) / 1,500 kcal/day (M) without direct medical supervision.</li>
            </ul>
          ) : (
            <ul className="space-y-2.5 text-sm text-[#3E554A] list-disc pl-5 leading-relaxed">
              <li>A steady surplus of <strong>300–500 kcal/day</strong> helps support gradual weight and muscle gain comfortably.</li>
              <li>Prioritize nutrient-dense whole foods: whole milk, dahi, eggs, peanut butter, almonds, walnuts, dates, oats, banana, and rice/roti.</li>
              <li>Eat smaller, more frequent meals (3 main meals + 2–3 hearty snacks) if appetite fills up quickly.</li>
              <li>Combine extra nutrition with progressive strength training so weight gained supports healthy lean tissue.</li>
            </ul>
          )}
        </div>

        <div className="p-6 rounded-2xl bg-white border border-[#E4DDD0] space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#113526]">
            {goalMode === "loss" ? "Sample Smart Swaps" : "Nutrient-Dense Meal Boosters"}
          </h2>
          {goalMode === "loss" ? (
            <div className="divide-y divide-[#F0EAE0] text-sm">
              <p className="py-2.5 flex justify-between gap-4"><span className="text-[#647A6F]">Bakery Naan (270 kcal)</span><span className="font-semibold text-[#164431]">→ Thin Chapati (92 kcal)</span></p>
              <p className="py-2.5 flex justify-between gap-4"><span className="text-[#647A6F]">Sugary Chai + Biscuits</span><span className="font-semibold text-[#164431]">→ Light Chai + Roasted Chana</span></p>
              <p className="py-2.5 flex justify-between gap-4"><span className="text-[#647A6F]">Deep-Fried Pakoras</span><span className="font-semibold text-[#164431]">→ Yogurt Chana Chaat</span></p>
              <p className="py-2.5 flex justify-between gap-4"><span className="text-[#647A6F]">Full Plate Plain Rice</span><span className="font-semibold text-[#164431]">→ Half Rice + Daal + Tikka + Salad</span></p>
            </div>
          ) : (
            <div className="divide-y divide-[#F0EAE0] text-sm">
              <p className="py-2.5 flex justify-between gap-4"><span className="text-[#113526] font-medium">Banana, Milk & Oats Shake</span><span className="font-mono text-[#2E7858]">~420 kcal</span></p>
              <p className="py-2.5 flex justify-between gap-4"><span className="text-[#113526] font-medium">2 Eggs + Whole Wheat Paratha</span><span className="font-mono text-[#2E7858]">~390 kcal</span></p>
              <p className="py-2.5 flex justify-between gap-4"><span className="text-[#113526] font-medium">Handful Almonds, Walnuts & 2 Dates</span><span className="font-mono text-[#2E7858]">~310 kcal</span></p>
              <p className="py-2.5 flex justify-between gap-4"><span className="text-[#113526] font-medium">Chicken Haleem + Whole Wheat Roti</span><span className="font-mono text-[#2E7858]">~445 kcal</span></p>
            </div>
          )}
        </div>
      </div>

      <DisclaimerNote compact />
    </div>
  );
}
