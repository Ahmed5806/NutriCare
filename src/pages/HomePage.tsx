import {
  ArrowRight,
  Calculator,
  Camera,
  Droplets,
  GraduationCap,
  HeartPulse,
  MessageSquare,
  Scale,
  Stethoscope,
  Utensils,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  IMG_BIRYANI,
  IMG_BREAKFAST,
  IMG_CHANA_CHAAT,
  IMG_DAAL_ROTI,
  IMG_HERO,
  IMG_PCOS_BOWL,
} from "../data/foods";
import { AppLink, SafeImage } from "../components/ui/Shared";

export function HomePage() {
  const { foods, articles, quickAddFoodToDiary, currentUser } = useApp();

  const featuredFoodIds = ["chicken-biryani", "moong-masoor-daal", "chana-chaat", "oats-cooked"];
  const featuredFoods = featuredFoodIds
    .map((id) => foods.find((f) => f.id === id))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));

  const fallbackImgs = [IMG_BIRYANI, IMG_DAAL_ROTI, IMG_CHANA_CHAAT, IMG_BREAKFAST];

  const calculatorShortcuts = [
    {
      title: "BMI & IBW",
      desc: "Check healthy body weight range using standard anthropometric formulas.",
      icon: Scale,
    },
    {
      title: "BMR & TDEE",
      desc: "Estimate resting metabolism and daily energy needs by activity level.",
      icon: Calculator,
    },
    {
      title: "Macro & Protein",
      desc: "Balance protein, carbohydrates, healthy fats, and daily fiber targets.",
      icon: Utensils,
    },
    {
      title: "Fluid & Exchanges",
      desc: "Calculate hydration estimates and clinical food exchange servings.",
      icon: Droplets,
    },
  ];

  const mealSuggestions = [
    {
      slot: "Breakfast",
      name: "Plain Dahi, Oats, Mango & Chia Bowl",
      calories: 340,
      protein: 14,
      image: IMG_BREAKFAST,
    },
    {
      slot: "Lunch",
      name: "Moong Masoor Daal & 2 Thin Chapatis",
      calories: 399,
      protein: 18.6,
      image: IMG_DAAL_ROTI,
    },
    {
      slot: "Dinner",
      name: "Herb Chicken Tikka, Brown Rice & Greens",
      calories: 445,
      protein: 40,
      image: IMG_PCOS_BOWL,
    },
  ];

  return (
    <div className="bg-[#FBF9F5]">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-[#2E7858] mb-3">
              Evidence-based nutrition & wellness platform
            </p>
            <h1 className="font-display text-[clamp(2.5rem,4.6vw,4rem)] leading-[1.08] font-semibold text-[#113526] tracking-tight text-balance">
              Your Health, Your Nutrition.
            </h1>
            <p className="mt-4 text-lg sm:text-xl text-[#3E554A] font-normal leading-relaxed max-w-xl">
              Smart Nutrition Guidance for a Healthier Life. Explore clinical calculators, Pakistani food nutrition data, PCOS and weight tools, and AI-assisted guidance built for everyday wellness.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <AppLink
                to={currentUser ? "dashboard" : "auth"}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#164431] hover:bg-[#0F3223] text-white font-medium text-sm transition-colors whitespace-nowrap"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </AppLink>
              <AppLink
                to="calculators"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#E2F0E7] hover:bg-[#CBE4D4] text-[#113526] font-medium text-sm transition-colors whitespace-nowrap"
              >
                Open Calculators
              </AppLink>
            </div>
            <p className="mt-7 text-xs text-[#647A6F] flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>12 Clinical Calculators</span>
              <span aria-hidden="true">·</span>
              <span>{foods.length}+ Pakistani Foods</span>
              <span aria-hidden="true">·</span>
              <span>9 Disease Guides</span>
              <span aria-hidden="true">·</span>
              <span>6 Role Dashboards</span>
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] sm:min-h-[380px] rounded-2xl overflow-hidden border border-[#E4DDD0] bg-[#F2EDE3]">
              <SafeImage
                src={IMG_HERO}
                alt="Fresh balanced meal spread with whole wheat roti, daal, greens, pomegranate, grilled chicken, and yogurt"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width Calculator Shortcuts Strip */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {calculatorShortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <AppLink
                key={item.title}
                to="calculators"
                className="group text-left p-5 rounded-2xl bg-white border border-[#E4DDD0] hover:border-[#2E7858]/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EFF7F2] text-[#164431] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-display text-lg font-semibold text-[#113526] flex items-center justify-between">
                  {item.title}
                  <ArrowRight className="w-4 h-4 text-[#647A6F] group-hover:text-[#164431] group-hover:translate-x-0.5 transition-all" />
                </h2>
                <p className="mt-1.5 text-sm text-[#4E6257] leading-relaxed">{item.desc}</p>
              </AppLink>
            );
          })}
        </div>
      </section>

      {/* Featured PCOS & Weight Management */}
      <section className="bg-[#EFF7F2] border-y border-[#DCE9E1] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#CBE4D4] bg-white min-h-[280px]">
              <SafeImage
                src={IMG_PCOS_BOWL}
                alt="Balanced anti-inflammatory meal plate with grilled chicken, roasted broccoli, brown rice, avocado, and walnuts"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-semibold text-[#2E7858] mb-2">
                  Specialized Wellness Programs
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#113526] text-balance">
                  Focused guidance for hormone health and sustainable weight goals
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="p-6 rounded-2xl bg-white border border-[#DCE9E1] flex flex-col justify-between">
                  <div>
                    <HeartPulse className="w-5 h-5 text-[#164431] mb-3" />
                    <h3 className="font-display text-xl font-semibold text-[#113526]">
                      PCOS Management
                    </h3>
                    <p className="mt-2 text-sm text-[#4E6257] leading-relaxed">
                      Insulin resistance education, low-GI meal combinations, include/limit food guides, lifestyle advice, and private symptom & cycle tracking.
                    </p>
                  </div>
                  <AppLink
                    to="pcos"
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#164431] hover:underline w-fit"
                  >
                    Explore PCOS Hub
                    <ArrowRight className="w-4 h-4" />
                  </AppLink>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-[#DCE9E1] flex flex-col justify-between">
                  <div>
                    <Scale className="w-5 h-5 text-[#164431] mb-3" />
                    <h3 className="font-display text-xl font-semibold text-[#113526]">
                      Weight Management
                    </h3>
                    <p className="mt-2 text-sm text-[#4E6257] leading-relaxed">
                      Safe calorie deficit and surplus education, daily intake targets, interactive weight progress charts, and sustainable habits without crash dieting.
                    </p>
                  </div>
                  <AppLink
                    to="weight"
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#164431] hover:underline w-fit"
                  >
                    Start Weight Plan
                    <ArrowRight className="w-4 h-4" />
                  </AppLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Pakistani Foods */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold text-[#2E7858] mb-2">
              Local Food Literacy
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#113526]">
              Popular Pakistani Foods
            </h2>
            <p className="mt-2 text-sm text-[#4E6257] max-w-xl">
              Estimated calories, macronutrients, and fiber for everyday staples like roti, daal, biryani, chana chaat, and seasonal fruits.
            </p>
          </div>
          <AppLink
            to="foods"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#164431] hover:underline whitespace-nowrap"
          >
            Browse all {foods.length} foods
            <ArrowRight className="w-4 h-4" />
          </AppLink>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredFoods.map((food, idx) => (
            <div
              key={food.id}
              className="rounded-2xl bg-white border border-[#E4DDD0] overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#F2EDE3] overflow-hidden">
                <SafeImage
                  src={food.image || fallbackImgs[idx]}
                  alt={food.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#647A6F] mb-1">
                    {food.category} · {food.glycemicHint || "Balanced"} GI
                  </p>
                  <h3 className="font-display text-lg font-semibold text-[#113526] leading-snug">
                    {food.name}
                  </h3>
                  <p className="text-xs text-[#4E6257] mt-1">{food.servingSize}</p>

                  <div className="mt-3 pt-3 border-t border-[#F0EAE0] grid grid-cols-3 gap-2 text-center font-mono tabular-nums">
                    <div>
                      <p className="text-sm font-semibold text-[#113526]">{food.calories}</p>
                      <p className="text-[11px] text-[#647A6F]">kcal</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#113526]">{food.protein}g</p>
                      <p className="text-[11px] text-[#647A6F]">protein</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#113526]">{food.fiber}g</p>
                      <p className="text-[11px] text-[#647A6F]">fiber</p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => quickAddFoodToDiary(food, 1, "Lunch")}
                  className="mt-4 w-full py-2 rounded-lg text-xs font-semibold bg-[#EFF7F2] hover:bg-[#164431] text-[#113526] hover:text-white transition-colors cursor-pointer"
                >
                  + Add to Food Diary
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* AI Nutrition Assistant Preview + Food Label Analyzer */}
      <section className="bg-[#113526] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold text-[#A7D7BA]">
              AI-Assisted Nutrition Tools
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white text-balance">
              Understand meals, macros, and food labels in plain language
            </h2>
            <p className="text-sm sm:text-base text-[#C8DDD1] leading-relaxed">
              Ask NutriCare's AI Nutrition Assistant about balanced food pairings, PCOS nutrition principles, or nutrient deficiencies — or upload a photo of a packaged food label for an instant breakdown of sodium, sugar, fiber, and fats.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <AppLink
                to="ai-assistant"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#E2F0E7] hover:bg-white text-[#113526] font-semibold text-sm transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                Chat with AI Assistant
              </AppLink>
              <AppLink
                to="label-analyzer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/25 hover:bg-white/10 text-white font-medium text-sm transition-colors"
              >
                <Camera className="w-4 h-4" />
                Analyze a Food Label
              </AppLink>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-[#194734] border border-white/10 p-6 space-y-4">
            <div className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#E2F0E7] text-[#113526] px-4 py-3 text-sm leading-relaxed">
                How can I make my afternoon daal chawal meal more balanced for steady energy?
              </div>
            </div>
            <div className="flex justify-start">
              <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-[#0F3223] border border-white/10 text-[#EBF4EF] px-4 py-3.5 text-sm leading-relaxed space-y-2">
                <p>
                  You can keep daal chawal and improve fullness with three small adjustments:
                </p>
                <ul className="list-disc pl-4 space-y-1 text-[#C8DDD1]">
                  <li>Pair 3/4 cup brown or steamed rice with a generous cup of moong/masoor daal.</li>
                  <li>Add a lean protein side like grilled chicken tikka, a boiled egg, or plain dahi.</li>
                  <li>Include a crunchy kachumber salad with lemon to boost fiber and iron absorption.</li>
                </ul>
              </div>
            </div>
            <p className="text-[11px] text-[#9EB9AA] pt-1">
              Educational guidance only — not medical diagnosis or prescription.
            </p>
          </div>
        </div>
      </section>

      {/* Healthy Meal Suggestions & Additional Modules */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold text-[#2E7858] mb-2">
              Daily Inspiration
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#113526]">
              Balanced Meal Suggestions
            </h2>
          </div>
          <AppLink
            to="meal-planner"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#164431] hover:underline"
          >
            Build personalized plan
            <ArrowRight className="w-4 h-4" />
          </AppLink>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {mealSuggestions.map((meal) => (
            <div
              key={meal.name}
              className="rounded-2xl bg-white border border-[#E4DDD0] overflow-hidden"
            >
              <div className="aspect-[4/3] bg-[#F2EDE3]">
                <SafeImage src={meal.image} alt={meal.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-5">
                <p className="text-xs text-[#647A6F] mb-1">
                  {meal.slot} · <span className="font-mono tabular-nums">{meal.calories} kcal</span> ·{" "}
                  <span className="font-mono tabular-nums">{meal.protein}g protein</span>
                </p>
                <h3 className="font-display text-lg font-semibold text-[#113526]">{meal.name}</h3>
              </div>
            </div>
          ))}
        </div>

        {/* Disease Nutrition & Student Corner Split */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6">
          <AppLink
            to="diseases"
            className="text-left p-7 rounded-2xl bg-[#F2EDE3] border border-[#E4DDD0] hover:border-[#2E7858]/50 transition-colors block"
          >
            <Stethoscope className="w-6 h-6 text-[#164431] mb-3" />
            <h3 className="font-display text-2xl font-semibold text-[#113526]">
              Disease-Specific Nutrition Guides
            </h3>
            <p className="mt-2 text-sm text-[#4E6257] leading-relaxed">
              Individual educational sections for Type 1 & 2 Diabetes, Gestational Diabetes, Hypertension, Cardiovascular Disease, Anemia, CKD, Fatty Liver, Thyroid Disorders, and Celiac Disease.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#164431]">
              View all 9 guides <ArrowRight className="w-4 h-4" />
            </span>
          </AppLink>

          <AppLink
            to="student-corner"
            className="text-left p-7 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4] hover:border-[#164431]/40 transition-colors block"
          >
            <GraduationCap className="w-6 h-6 text-[#164431] mb-3" />
            <h3 className="font-display text-2xl font-semibold text-[#113526]">
              Nutrition Student Corner
            </h3>
            <p className="mt-2 text-sm text-[#4E6257] leading-relaxed">
              Practice the Nutrition Care Process (NCP), build PES statements, review food exchange lists, browse RDA/DRI tables, and solve clinical case studies.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#164431]">
              Open learning tools <ArrowRight className="w-4 h-4" />
            </span>
          </AppLink>
        </div>

        {/* Educational Reading Feed */}
        <div className="mt-16 pt-12 border-t border-[#E4DDD0]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#113526]">
              Recent Nutrition Guides
            </h2>
            <AppLink
              to="guides"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#164431] hover:underline whitespace-nowrap"
            >
              Browse all guides <ArrowRight className="w-4 h-4" />
            </AppLink>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {articles.slice(0, 4).map((art) => (
              <AppLink
                key={art.id}
                to="guides"
                className="p-5 rounded-2xl bg-white border border-[#E4DDD0] hover:border-[#2E7858]/50 transition-colors flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs text-[#647A6F] mb-2">
                    {art.category} · {art.readTime}
                  </p>
                  <h3 className="font-display text-base font-semibold text-[#113526] leading-snug">
                    {art.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#4E6257] leading-relaxed">
                    {art.summary}
                  </p>
                </div>
                <p className="mt-4 text-[11px] text-[#647A6F]">{art.audience}</p>
              </AppLink>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
