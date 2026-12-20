import { useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { useApp } from "../context/AppContext";
import { PCOS_EDUCATION } from "../data/pcosData";
import { IMG_PCOS_BOWL } from "../data/foods";
import type { PCOSLogEntry } from "../types";
import { DisclaimerNote, PageHeader, SafeImage } from "../components/ui/Shared";

const SYMPTOM_OPTIONS = [
  "Fatigue",
  "Sugar Cravings",
  "Mild Bloating",
  "Acne Flare",
  "Mood Swing",
  "Cramps",
  "Headache",
  "Clear Energy",
];

export function PcosPage() {
  const { pcosLogs, addPCOSLog, deletePCOSLog, todayISO } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Log form
  const [date, setDate] = useState(todayISO);
  const [cycleDay, setCycleDay] = useState<string>("1");
  const [periodStatus, setPeriodStatus] = useState<PCOSLogEntry["periodStatus"]>("None");
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [energyLevel, setEnergyLevel] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [mood, setMood] = useState<PCOSLogEntry["mood"]>("Balanced");
  const [notes, setNotes] = useState("");

  const toggleSymptom = (sym: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    addPCOSLog({
      date,
      cycleDay: cycleDay ? Number(cycleDay) : undefined,
      periodStatus,
      symptoms: selectedSymptoms.length > 0 ? selectedSymptoms : ["No notable symptoms"],
      energyLevel,
      mood,
      notes: notes.trim(),
    });
    setSelectedSymptoms([]);
    setNotes("");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <PageHeader
        eyebrow="Hormone & Metabolic Wellness"
        title="PCOS Management Hub"
        description="Evidence-based PCOS nutrition education, insulin resistance guidance, balanced South Asian meal ideas, lifestyle pillars, and private symptom & menstrual cycle tracking."
      />

      {/* Overview & Insulin Resistance Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 p-7 rounded-2xl bg-white border border-[#E4DDD0] space-y-5">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#113526]">
              Understanding PCOS & Nutrition
            </h2>
            <p className="mt-2.5 text-sm text-[#4E6257] leading-relaxed">
              {PCOS_EDUCATION.overview}
            </p>
          </div>
          <div className="pt-4 border-t border-[#F0EAE0]">
            <h3 className="font-display text-lg font-semibold text-[#113526] mb-2.5">
              How Insulin Resistance Fits In
            </h3>
            <ul className="space-y-2 text-sm text-[#3E5248] list-disc pl-5 leading-relaxed">
              {PCOS_EDUCATION.insulinResistance.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E4DDD0] bg-[#F2EDE3] min-h-[260px]">
          <SafeImage
            src={IMG_PCOS_BOWL}
            alt="Balanced PCOS-friendly plate with lean chicken, broccoli, brown rice, avocado, and walnuts"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Foods to Include vs Limit */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4] space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#113526]">Foods to Include Often</h2>
          <div className="space-y-3">
            {PCOS_EDUCATION.foodsToInclude.map((item) => (
              <div key={item.group} className="pb-3 border-b border-[#DCE9E1] last:border-b-0 last:pb-0">
                <p className="text-sm font-semibold text-[#164431]">{item.group}</p>
                <p className="text-xs text-[#3E554A] mt-0.5 leading-relaxed">{item.items}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#FBF9F5] border border-[#E4DDD0] space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#113526]">Foods to Limit & Balance</h2>
          <div className="space-y-3">
            {PCOS_EDUCATION.foodsToLimit.map((item) => (
              <div key={item.group} className="pb-3 border-b border-[#E4DDD0] last:border-b-0 last:pb-0">
                <p className="text-sm font-semibold text-[#7A3F1D]">{item.group}</p>
                <p className="text-xs text-[#4E6257] mt-0.5 leading-relaxed">{item.items}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Balanced Meal Suggestions */}
      <section>
        <h2 className="font-display text-2xl font-semibold text-[#113526] mb-5">
          Balanced PCOS Meal Suggestions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PCOS_EDUCATION.mealIdeas.map((meal) => (
            <div key={meal.title} className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
              <p className="text-xs font-semibold text-[#2E7858]">{meal.slot}</p>
              <h3 className="font-display text-lg font-semibold text-[#113526] mt-1">{meal.title}</h3>
              <p className="text-xs text-[#4E6257] mt-2 leading-relaxed">{meal.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Lifestyle & Weight Perspective */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {PCOS_EDUCATION.lifestylePillars.map((pillar) => (
          <div key={pillar.title} className="p-5 rounded-2xl bg-[#F2EDE3] border border-[#E4DDD0]">
            <h3 className="font-display text-lg font-semibold text-[#113526]">{pillar.title}</h3>
            <p className="text-xs text-[#4E6257] mt-2 leading-relaxed">{pillar.text}</p>
          </div>
        ))}
      </section>

      {/* Symptom & Cycle Tracker */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleSaveLog} className="lg:col-span-5 p-6 rounded-2xl bg-white border border-[#E4DDD0] space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#113526]">
            Symptom & Cycle Tracker
          </h2>
          <p className="text-xs text-[#4E6257]">
            Track patterns privately to share helpful context during gynecology or dietitian appointments.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#4E6257] mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4E6257] mb-1">Cycle Day (optional)</label>
              <input
                type="number"
                min={1}
                max={90}
                value={cycleDay}
                onChange={(e) => setCycleDay(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#4E6257] mb-1">Period Flow</label>
              <select
                value={periodStatus}
                onChange={(e) => setPeriodStatus(e.target.value as PCOSLogEntry["periodStatus"])}
                className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] text-sm"
              >
                <option>None</option>
                <option>Spotting</option>
                <option>Light</option>
                <option>Moderate</option>
                <option>Heavy</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4E6257] mb-1">Mood</label>
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value as PCOSLogEntry["mood"])}
                className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] text-sm"
              >
                <option>Balanced</option>
                <option>Energized</option>
                <option>Tired</option>
                <option>Stressed</option>
                <option>Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E6257] mb-1.5">Symptoms</label>
            <div className="flex flex-wrap gap-1.5">
              {SYMPTOM_OPTIONS.map((sym) => {
                const active = selectedSymptoms.includes(sym);
                return (
                  <button
                    type="button"
                    key={sym}
                    onClick={() => toggleSymptom(sym)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-[#164431] text-white"
                        : "bg-[#F2EDE3] text-[#3E5248] hover:bg-[#E2F0E7]"
                    }`}
                  >
                    {sym}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E6257] mb-1">
              Energy Level: <span className="font-mono text-[#113526]">{energyLevel} / 5</span>
            </label>
            <input
              type="range"
              min={1}
              max={5}
              value={energyLevel}
              onChange={(e) => setEnergyLevel(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
              className="w-full accent-[#164431]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E6257] mb-1">Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Sleep, cravings, meals, or walks that helped today..."
              className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#164431] hover:bg-[#0F3223] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Save Daily Entry
          </button>
        </form>

        <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-[#E4DDD0]">
          <h3 className="font-display text-xl font-semibold text-[#113526] mb-4">
            Recent Logs ({pcosLogs.length})
          </h3>
          {pcosLogs.length === 0 ? (
            <p className="text-sm text-[#647A6F] py-8 text-center">No cycle or symptom logs yet.</p>
          ) : (
            <div className="divide-y divide-[#F0EAE0]">
              {pcosLogs.map((log) => (
                <div key={log.id} className="py-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-[#647A6F] font-mono">
                      {log.date} {log.cycleDay ? `· Cycle Day ${log.cycleDay}` : ""} · Flow: {log.periodStatus}
                    </p>
                    <p className="text-sm font-semibold text-[#113526]">
                      {log.symptoms.join(", ")}
                    </p>
                    <p className="text-xs text-[#4E6257]">
                      Mood: {log.mood} · Energy: {log.energyLevel}/5
                    </p>
                    {log.notes && <p className="text-xs text-[#647A6F] italic">"{log.notes}"</p>}
                  </div>
                  <button
                    onClick={() => deletePCOSLog(log.id)}
                    aria-label="Delete log entry"
                    className="p-1.5 text-[#647A6F] hover:text-[#991B1B] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FAQs */}
      <section>
        <h2 className="font-display text-2xl font-semibold text-[#113526] mb-5">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-[#E4DDD0] rounded-2xl bg-white border border-[#E4DDD0] overflow-hidden">
          {PCOS_EDUCATION.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q}>
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left gap-4 hover:bg-[#FBF9F5] cursor-pointer"
                >
                  <span className="font-semibold text-sm text-[#113526]">{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-[#647A6F] shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-[#4E6257] leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <DisclaimerNote />
    </div>
  );
}
