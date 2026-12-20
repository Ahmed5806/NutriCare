import { useState } from "react";
import { Check, Info, MinusCircle } from "lucide-react";
import { DISEASE_GUIDES } from "../data/diseases";
import { DisclaimerNote, PageHeader } from "../components/ui/Shared";

export function DiseaseNutritionPage() {
  const [selectedId, setSelectedId] = useState(DISEASE_GUIDES[0].id);
  const guide = DISEASE_GUIDES.find((d) => d.id === selectedId) ?? DISEASE_GUIDES[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader
        eyebrow="Condition-Focused Nutrition Education"
        title="Disease-Specific Nutrition"
        description="Explore evidence-based overviews, foods to emphasize and limit, lifestyle guidance, and sample Pakistani-friendly meal ideas across 9 common health conditions."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Selector */}
        <aside className="lg:col-span-3 flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
          {DISEASE_GUIDES.map((item) => {
            const active = item.id === guide.id;
            return (
              <button
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`px-4 py-2.5 rounded-xl text-left text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? "bg-[#164431] text-white"
                    : "bg-white border border-[#E4DDD0] text-[#384E43] hover:bg-[#EFF7F2]"
                }`}
              >
                {item.shortTitle}
              </button>
            );
          })}
        </aside>

        {/* Guide Content */}
        <article className="lg:col-span-9 space-y-6">
          <div className="p-7 rounded-2xl bg-white border border-[#E4DDD0]">
            <p className="text-xs font-semibold text-[#2E7858] mb-1">Educational Nutrition Guide</p>
            <h2 className="font-display text-3xl font-semibold text-[#113526]">{guide.title}</h2>
            <p className="mt-3 text-sm text-[#4E6257] leading-relaxed">{guide.overview}</p>

            <div className="mt-6 pt-5 border-t border-[#F0EAE0]">
              <h3 className="font-display text-lg font-semibold text-[#113526] mb-3">
                Key Nutrition Considerations
              </h3>
              <ul className="space-y-2 text-sm text-[#3E5248] list-disc pl-5 leading-relaxed">
                {guide.nutritionConsiderations.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4]">
              <h3 className="font-display text-xl font-semibold text-[#113526] mb-3">
                Foods to Emphasize
              </h3>
              <ul className="space-y-2 text-sm text-[#314E40]">
                {guide.foodsToInclude.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#164431] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-[#FBF9F5] border border-[#E4DDD0]">
              <h3 className="font-display text-xl font-semibold text-[#113526] mb-3">
                Foods to Limit or Monitor
              </h3>
              <ul className="space-y-2 text-sm text-[#544A3D]">
                {guide.foodsToLimit.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <MinusCircle className="w-4 h-4 text-[#9A5826] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#E4DDD0] space-y-4">
            <h3 className="font-display text-xl font-semibold text-[#113526]">
              Sample Educational Day of Eating
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0]">
                <p className="text-xs font-semibold text-[#2E7858]">Breakfast</p>
                <p className="mt-1 text-[#113526]">{guide.sampleMeals.breakfast}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0]">
                <p className="text-xs font-semibold text-[#2E7858]">Lunch</p>
                <p className="mt-1 text-[#113526]">{guide.sampleMeals.lunch}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0]">
                <p className="text-xs font-semibold text-[#2E7858]">Dinner</p>
                <p className="mt-1 text-[#113526]">{guide.sampleMeals.dinner}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0]">
                <p className="text-xs font-semibold text-[#2E7858]">Snack</p>
                <p className="mt-1 text-[#113526]">{guide.sampleMeals.snack}</p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#F2EDE3] border border-[#E4DDD0]">
            <h3 className="font-display text-lg font-semibold text-[#113526] mb-2">
              Lifestyle Guidance
            </h3>
            <ul className="space-y-1.5 text-sm text-[#3E5248] list-disc pl-5">
              {guide.lifestyleAdvice.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-2.5 p-4 rounded-xl bg-[#EFF7F2] border border-[#CBE4D4] text-xs text-[#113526]">
            <Info className="w-4 h-4 text-[#164431] shrink-0 mt-0.5" />
            <p><strong>Clinical Oversight Note:</strong> {guide.clinicalNote}</p>
          </div>

          <DisclaimerNote compact />
        </article>
      </div>
    </div>
  );
}
