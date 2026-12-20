import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, Calendar, Search, Users } from "lucide-react";
import { useApp } from "../context/AppContext";
import { AppLink, DisclaimerNote, PageHeader } from "../components/ui/Shared";
import type { PageId } from "../types";

const CATEGORY_LINKS: Record<string, { label: string; to: PageId }> = {
  "Everyday Nutrition": { label: "Explore Food Database", to: "foods" },
  "PCOS Wellness": { label: "Open PCOS Hub", to: "pcos" },
  "Label Literacy": { label: "Try Label Analyzer", to: "label-analyzer" },
  Micronutrients: { label: "View Disease Guides", to: "diseases" },
};

const ARTICLE_EXPANDED_POINTS: Record<string, string[]> = {
  "art-1": [
    "Fill half your plate with seasonal vegetables or kachumber salad (cucumber, tomato, onion, cabbage, or cooked sabzi).",
    "Keep a quarter of the plate for protein such as moong/masoor daal, grilled chicken tikka, fish, eggs, or plain dahi.",
    "Reserve the remaining quarter for whole-grain staples like thin whole wheat chapati, brown rice, or a modest serving of steamed basmati.",
    "Use measured teaspoons of cooking oil rather than pouring directly from the bottle to keep everyday energy balanced.",
  ],
  "art-2": [
    "Start the day with 20–30g of protein (eggs, besan chilla, Greek yogurt/dahi, or cottage cheese) instead of sweet chai and refined biscuits.",
    "Pair carbohydrates with fiber, healthy fats, or protein—for example, apple slices with almonds or roasted chana.",
    "Take a relaxed 10–15 minute walk after your largest meal to support healthier post-meal blood glucose response.",
    "Track sleep, stress, cycle patterns, and energy alongside food habits rather than relying on the scale alone.",
  ],
  "art-3": [
    "Check Serving Size and Servings Per Container first so you do not accidentally double or triple the listed calories and sodium.",
    "Review Added Sugars separately from total naturally occurring sugars found in plain dairy or whole fruits.",
    "Watch sodium closely: packaged snacks, instant noodles, sauces, and cured meats can contribute a large share of daily intake.",
    "Look for higher fiber (3g+ per serving) and lower saturated fat when comparing similar breads, cereals, or crackers.",
  ],
  "art-4": [
    "Pair plant iron sources like daal, chana, and spinach with vitamin C (lemon juice, guava, tomato, bell pepper) to boost absorption.",
    "Leave a 60–90 minute gap between meals and tea (chai) or coffee because tannins can reduce non-heme iron uptake.",
    "Include bioavailable iron options when culturally appropriate, such as eggs, fish, poultry, or lean meat.",
    "Always confirm suspected deficiency with a physician and standard blood tests before starting high-dose iron supplements.",
  ],
};

export function GuidesPage() {
  const { articles } = useApp();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [expandedId, setExpandedId] = useState<string | null>(articles[0]?.id ?? null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(articles.map((a) => a.category)));
    return ["All", ...unique];
  }, [articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((art) => {
      const catOk = selectedCategory === "All" || art.category === selectedCategory;
      const textOk =
        !q ||
        art.title.toLowerCase().includes(q) ||
        art.summary.toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q) ||
        art.audience.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [articles, query, selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <PageHeader
        eyebrow="Learning Library"
        title="Nutrition Guides & Resources"
        description="Practical, plain-language articles covering balanced Pakistani meals, PCOS lifestyle basics, food label literacy, and micronutrient absorption."
        action={
          <AppLink
            to="ai-assistant"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#164431] hover:bg-[#0F3223] text-white text-sm font-medium whitespace-nowrap"
          >
            Ask AI Assistant
            <ArrowRight className="w-4 h-4" />
          </AppLink>
        }
      />

      <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#164431] text-white"
                    : "bg-white border border-[#E4DDD0] text-[#3E5248] hover:bg-[#EFF7F2]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#647A6F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#D7CFC1] text-sm focus:border-[#164431] outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-[#E4DDD0] text-center space-y-2">
          <BookOpen className="w-8 h-8 text-[#647A6F] mx-auto opacity-70" />
          <p className="font-display text-xl font-semibold text-[#113526]">No guides match your filter</p>
          <p className="text-sm text-[#4E6257]">Try clearing your search or choosing another category.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((art) => {
            const isOpen = expandedId === art.id;
            const related = CATEGORY_LINKS[art.category] ?? { label: "Open Calculators", to: "calculators" as PageId };
            const points = ARTICLE_EXPANDED_POINTS[art.id];
            return (
              <article
                key={art.id}
                className="rounded-2xl bg-white border border-[#E4DDD0] overflow-hidden"
              >
                <div className="p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#647A6F]">
                      <span className="font-semibold text-[#2E7858]">{art.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{art.readTime}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {art.publishedDate}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {art.audience}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl font-semibold text-[#113526] leading-snug">
                      {art.title}
                    </h2>
                    <p className="text-sm text-[#4E6257] leading-relaxed">{art.summary}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {points && (
                      <button
                        onClick={() => setExpandedId(isOpen ? null : art.id)}
                        className="px-4 py-2 rounded-xl bg-[#EFF7F2] hover:bg-[#CBE4D4] text-[#113526] text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        {isOpen ? "Hide Takeaways" : "Read Takeaways"}
                      </button>
                    )}
                    <AppLink
                      to={related.to}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#164431] hover:underline whitespace-nowrap"
                    >
                      {related.label}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </AppLink>
                  </div>
                </div>

                {isOpen && points && (
                  <div className="px-6 pb-6 pt-4 border-t border-[#F0EAE0] bg-[#FBF9F5]">
                    <p className="text-xs font-semibold text-[#113526] mb-3">Key Practical Takeaways</p>
                    <ul className="space-y-2 text-sm text-[#3E5248] list-disc pl-5">
                      {points.map((pt) => (
                        <li key={pt} className="leading-relaxed">{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
        <AppLink
          to="diseases"
          className="p-5 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4] hover:border-[#164431]/40 transition-colors"
        >
          <p className="font-display text-lg font-semibold text-[#113526]">Disease Nutrition Guides</p>
          <p className="mt-1 text-xs text-[#445A50]">Browse 9 condition-focused educational overviews.</p>
        </AppLink>
        <AppLink
          to="student-corner"
          className="p-5 rounded-2xl bg-[#F2EDE3] border border-[#E4DDD0] hover:border-[#164431]/40 transition-colors"
        >
          <p className="font-display text-lg font-semibold text-[#113526]">Nutrition Student Corner</p>
          <p className="mt-1 text-xs text-[#445A50]">Study NCP workflows, food exchanges, and case prompts.</p>
        </AppLink>
        <AppLink
          to="about"
          className="p-5 rounded-2xl bg-white border border-[#E4DDD0] hover:border-[#164431]/40 transition-colors"
        >
          <p className="font-display text-lg font-semibold text-[#113526]">About Our Standards</p>
          <p className="mt-1 text-xs text-[#445A50]">See how we approach evidence, safety, and local foods.</p>
        </AppLink>
      </div>

      <DisclaimerNote />
    </div>
  );
}
