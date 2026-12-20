import { useState } from "react";
import { ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  FOOD_EXCHANGE_LISTS,
  FUNCTIONAL_FOODS,
  NCP_STEPS,
  RDA_REFERENCE,
  STUDENT_CASE_STUDIES,
} from "../data/studentData";
import { DisclaimerNote, PageHeader } from "../components/ui/Shared";

type StudentTab = "ncp" | "exchanges" | "cases" | "rda" | "functional";

export function StudentCornerPage() {
  const { navigate } = useApp();
  const [tab, setTab] = useState<StudentTab>("ncp");

  // PES Statement Builder
  const [pesP, setPesP] = useState("Excessive carbohydrate intake");
  const [pesE, setPesE] = useState("frequent refined grain and sweetened beverage intake");
  const [pesS, setPesS] = useState("24-hr recall showing 310 g/day carbs and HbA1c of 7.4%");

  // Case Study Quiz Answers
  const [answers, setAnswers] = useState<Record<string, number>>({});

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <PageHeader
        eyebrow="Academic & Clinical Training"
        title="Nutrition Student Corner"
        description="Structured learning tools for dietetics and nutrition students: Nutrition Care Process (NCP), PES statement builder, food exchange lists, clinical case studies, RDA/DRI references, and functional foods."
        action={
          <button
            onClick={() => navigate("calculators")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#164431] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Clinical Calculators <ArrowRight className="w-3.5 h-3.5" />
          </button>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-[#F2EDE3] w-fit">
        {[
          { id: "ncp", label: "NCP & PES Tool" },
          { id: "exchanges", label: "Food Exchange Lists" },
          { id: "cases", label: "Clinical Case Studies" },
          { id: "rda", label: "RDA / DRI & Screening" },
          { id: "functional", label: "Functional Foods" },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id as StudentTab)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === item.id ? "bg-white text-[#113526] shadow-sm" : "text-[#4E6257] hover:text-[#113526]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "ncp" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {NCP_STEPS.map((s) => (
              <div key={s.step} className="p-6 rounded-2xl bg-white border border-[#E4DDD0] space-y-3">
                <h2 className="font-display text-xl font-semibold text-[#113526]">{s.step}</h2>
                <p className="text-sm text-[#4E6257]">{s.description}</p>
                <ul className="space-y-1.5 text-xs text-[#3E5248] list-disc pl-4 leading-relaxed">
                  {s.details.map((d) => <li key={d}>{d}</li>)}
                </ul>
              </div>
            ))}
          </div>

          <section className="p-6 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4] space-y-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#113526]">
                Interactive PES Statement Builder
              </h2>
              <p className="text-xs text-[#3E554A] mt-1">
                Practice writing clear, non-judgmental Problem–Etiology–Signs/Symptoms statements.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#113526] mb-1">P — Problem</label>
                <input value={pesP} onChange={(e) => setPesP(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-white border border-[#CBE4D4] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#113526] mb-1">E — Etiology (related to...)</label>
                <input value={pesE} onChange={(e) => setPesE(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-white border border-[#CBE4D4] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#113526] mb-1">S — Signs/Symptoms (as evidenced by...)</label>
                <input value={pesS} onChange={(e) => setPesS(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-white border border-[#CBE4D4] text-sm" />
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#CBE4D4] text-sm text-[#113526] leading-relaxed">
              <strong className="text-[#164431]">{pesP || "[Problem]"}</strong> related to{" "}
              <span className="underline decoration-[#9DC6AE]">{pesE || "[etiology]"}</span> as evidenced by{" "}
              <span className="italic">{pesS || "[signs and symptoms]"}</span>.
            </div>
          </section>
        </div>
      )}

      {tab === "exchanges" && (
        <div className="rounded-2xl bg-white border border-[#E4DDD0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FBF9F5] border-b border-[#E4DDD0] text-xs text-[#4E6257]">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold">Exchange Group</th>
                  <th className="text-right px-4 py-3 font-semibold">Carbs (g)</th>
                  <th className="text-right px-4 py-3 font-semibold">Protein (g)</th>
                  <th className="text-right px-4 py-3 font-semibold">Fat (g)</th>
                  <th className="text-right px-4 py-3 font-semibold">kcal</th>
                  <th className="text-left px-5 py-3 font-semibold">1-Exchange Examples (South Asian Focus)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE0]">
                {FOOD_EXCHANGE_LISTS.map((ex) => (
                  <tr key={ex.group} className="align-top">
                    <td className="px-5 py-4 font-semibold text-[#113526] whitespace-nowrap">{ex.group}</td>
                    <td className="px-4 py-4 text-right font-mono tabular-nums">{ex.carbsG}</td>
                    <td className="px-4 py-4 text-right font-mono tabular-nums">{ex.proteinG}</td>
                    <td className="px-4 py-4 text-right font-mono tabular-nums">{ex.fatG}</td>
                    <td className="px-4 py-4 text-right font-mono tabular-nums font-semibold text-[#164431]">{ex.calories}</td>
                    <td className="px-5 py-4 text-xs text-[#4E6257] space-y-1">
                      {ex.examples.map((item) => <p key={item}>· {item}</p>)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "cases" && (
        <div className="space-y-6">
          {STUDENT_CASE_STUDIES.map((cs) => {
            const chosen = answers[cs.id];
            const answered = chosen !== undefined;
            const correct = chosen === cs.correctIndex;
            return (
              <div key={cs.id} className="p-6 rounded-2xl bg-white border border-[#E4DDD0] space-y-4">
                <div>
                  <p className="text-xs font-semibold text-[#2E7858]">Level: {cs.level}</p>
                  <h2 className="font-display text-2xl font-semibold text-[#113526] mt-0.5">{cs.title}</h2>
                  <p className="text-sm text-[#4E6257] mt-1.5">{cs.scenario}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0]">
                    <p className="font-semibold text-[#113526] mb-1">Anthropometrics</p>
                    <p className="text-[#4E6257]">{cs.anthropometrics}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0]">
                    <p className="font-semibold text-[#113526] mb-1">Biochemical Labs</p>
                    <p className="text-[#4E6257]">{cs.labs}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0]">
                    <p className="font-semibold text-[#113526] mb-1">24-Hr Dietary Recall</p>
                    <p className="text-[#4E6257]">{cs.dietRecall}</p>
                  </div>
                </div>

                <p className="text-sm font-semibold text-[#113526] pt-2">{cs.question}</p>

                <div className="space-y-2">
                  {cs.options.map((opt, idx) => {
                    const isSelected = chosen === idx;
                    const isCorrectOpt = idx === cs.correctIndex;
                    let cls = "bg-[#FBF9F5] border-[#E4DDD0] hover:bg-[#EFF7F2]";
                    if (answered) {
                      if (isCorrectOpt) cls = "bg-[#EFF7F2] border-[#164431] text-[#113526]";
                      else if (isSelected) cls = "bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]";
                    }
                    return (
                      <button
                        key={opt}
                        onClick={() => setAnswers((prev) => ({ ...prev, [cs.id]: idx }))}
                        className={`w-full text-left p-3.5 rounded-xl border text-sm transition-colors cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div className={`p-4 rounded-xl border text-xs space-y-2 ${correct ? "bg-[#EFF7F2] border-[#CBE4D4] text-[#164431]" : "bg-[#FBF9F5] border-[#E4DDD0] text-[#3E5248]"}`}>
                    <p className="font-semibold flex items-center gap-1.5">
                      {correct ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4 text-[#991B1B]" />}
                      {correct ? "Correct clinical reasoning." : "Review the rationale below:"}
                    </p>
                    <p>{cs.explanation}</p>
                    <p className="pt-1 border-t border-black/10"><strong>Sample PES:</strong> {cs.samplePES}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === "rda" && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white border border-[#E4DDD0] overflow-hidden">
            <div className="px-5 py-3.5 bg-[#FBF9F5] border-b border-[#E4DDD0]">
              <h2 className="font-display text-xl font-semibold text-[#113526]">Adult RDA / DRI Quick Reference</h2>
              <p className="text-xs text-[#647A6F]">General reference values for healthy adults (ages 19–50) — pregnancy, illness, and athletics alter needs.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-[#E4DDD0] text-xs text-[#4E6257]">
                  <tr>
                    <th className="text-left px-5 py-3 font-semibold">Nutrient</th>
                    <th className="text-left px-4 py-3 font-semibold">Adult Male</th>
                    <th className="text-left px-4 py-3 font-semibold">Adult Female</th>
                    <th className="text-left px-5 py-3 font-semibold">Common Dietary Sources</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EAE0]">
                  {RDA_REFERENCE.map((r) => (
                    <tr key={r.nutrient}>
                      <td className="px-5 py-3 font-semibold text-[#113526]">{r.nutrient}</td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums">{r.adultMale}</td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums">{r.adultFemale}</td>
                      <td className="px-5 py-3 text-xs text-[#4E6257]">{r.keySources}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { title: "MUST Screening", text: "Malnutrition Universal Screening Tool evaluating BMI, unintentional weight loss (3–6 months), and acute illness effect." },
              { title: "NRS-2002", text: "Hospital inpatient screening assessing impaired nutritional status alongside severity of disease and age ≥70." },
              { title: "Dietary Assessment Methods", text: "24-Hour Recall (short-term intake), Food Frequency Questionnaire (long-term pattern), and 3-Day Weighed Food Record." },
            ].map((card) => (
              <div key={card.title} className="p-5 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4]">
                <h3 className="font-display text-lg font-semibold text-[#113526]">{card.title}</h3>
                <p className="mt-1.5 text-xs text-[#3E554A] leading-relaxed">{card.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "functional" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FUNCTIONAL_FOODS.map((ff) => (
            <div key={ff.name} className="p-6 rounded-2xl bg-white border border-[#E4DDD0] space-y-2.5">
              <h2 className="font-display text-xl font-semibold text-[#113526]">{ff.name}</h2>
              <p className="text-xs font-semibold text-[#2E7858]">{ff.compounds}</p>
              <p className="text-xs text-[#4E6257] leading-relaxed">{ff.benefits}</p>
              <p className="text-xs text-[#113526] pt-2 border-t border-[#F0EAE0]">
                <strong>Culinary use:</strong> {ff.usage}
              </p>
            </div>
          ))}
        </div>
      )}

      <DisclaimerNote compact text="Academic resources are intended for nutrition education and exam preparation. Always verify institution-specific clinical protocols with faculty and preceptors." />
    </div>
  );
}
