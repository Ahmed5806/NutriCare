import { ArrowRight, CheckCircle2, HeartHandshake, ShieldCheck, Users } from "lucide-react";
import { useApp } from "../context/AppContext";
import { AppLink, DisclaimerNote, PageHeader } from "../components/ui/Shared";
import { ROLE_DESCRIPTIONS, ROLE_LABELS, type UserRole } from "../types";

export function AboutPage() {
  const { articles } = useApp();
  const roles = Object.keys(ROLE_LABELS) as UserRole[];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader
        eyebrow="About NutriCare"
        title="Practical, evidence-based nutrition designed for real kitchens"
        description="NutriCare bridges clinical nutrition science with culturally relevant everyday eating—helping families, individuals managing health conditions, students, and dietitians learn and plan with clarity."
        action={
          <div className="flex flex-wrap gap-2.5">
            <AppLink
              to="contact"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#D7CFC1] hover:bg-[#F2EDE3] text-[#113526] text-sm font-medium whitespace-nowrap"
            >
              Contact Us
            </AppLink>
            <AppLink
              to="auth"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#164431] hover:bg-[#0F3223] text-white text-sm font-medium whitespace-nowrap"
            >
              Join NutriCare
              <ArrowRight className="w-4 h-4" />
            </AppLink>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
        <div className="p-6 rounded-2xl bg-white border border-[#E4DDD0]">
          <HeartHandshake className="w-6 h-6 text-[#164431] mb-3" />
          <h2 className="font-display text-xl font-semibold text-[#113526]">Culturally Grounded</h2>
          <p className="mt-2 text-sm text-[#4E6257] leading-relaxed">
            Most wellness apps overlook South Asian staples. We include estimated nutrition profiles for roti, chapati, daal, biryani, chana chaat, dahi, and seasonal fruits so guidance fits everyday meals.
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-white border border-[#E4DDD0]">
          <ShieldCheck className="w-6 h-6 text-[#164431] mb-3" />
          <h2 className="font-display text-xl font-semibold text-[#113526]">Safety First</h2>
          <p className="mt-2 text-sm text-[#4E6257] leading-relaxed">
            We clearly separate educational estimates from clinically verified prescriptions. NutriCare never promotes crash diets, miracle cures, or unmonitored medication changes.
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-white border border-[#E4DDD0]">
          <Users className="w-6 h-6 text-[#164431] mb-3" />
          <h2 className="font-display text-xl font-semibold text-[#113526]">Built for 6 Audiences</h2>
          <p className="mt-2 text-sm text-[#4E6257] leading-relaxed">
            Role-based dashboards adapt the experience for general users, PCOS management, weight goals, nutrition students, registered dietitians, and platform administrators.
          </p>
        </div>
      </div>

      <section className="mb-14">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#113526] mb-6">
          Who NutriCare Supports
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {roles.map((r) => (
            <div key={r} className="p-5 rounded-2xl bg-[#EFF7F2] border border-[#DCE9E1]">
              <h3 className="font-display text-lg font-semibold text-[#113526]">{ROLE_LABELS[r]}</h3>
              <p className="mt-2 text-sm text-[#445A50] leading-relaxed">{ROLE_DESCRIPTIONS[r]}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-12 p-7 rounded-2xl bg-white border border-[#E4DDD0]">
        <h2 className="font-display text-2xl font-semibold text-[#113526] mb-4">
          Our Evidence Standards
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-[#3E5248]">
          {[
            "Calculations use established equations (Mifflin-St Jeor, Devine IBW, WHO BMI).",
            "Pakistani food values are transparently marked as recipe-based estimates.",
            "Disease-specific modules emphasize working alongside licensed clinicians.",
            "AI assistant responses operate within strict non-diagnostic safety boundaries.",
            "Student corner aligns with standard Nutrition Care Process (NCP) frameworks.",
            "User health diaries and profile entries remain stored in your browser workspace.",
          ].map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#2E7858] shrink-0 mt-0.5" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <h2 className="font-display text-2xl font-semibold text-[#113526]">
            Published Learning Resources
          </h2>
          <AppLink
            to="guides"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#164431] hover:underline whitespace-nowrap"
          >
            View all guides
            <ArrowRight className="w-4 h-4" />
          </AppLink>
        </div>
        <div className="divide-y divide-[#E4DDD0] rounded-2xl bg-white border border-[#E4DDD0]">
          {articles.map((art) => (
            <AppLink
              key={art.id}
              to="guides"
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#FBF9F5] transition-colors"
            >
              <div>
                <p className="text-xs text-[#647A6F]">
                  {art.category} · {art.readTime} · {art.publishedDate}
                </p>
                <h3 className="font-display text-lg font-semibold text-[#113526] mt-0.5">{art.title}</h3>
                <p className="text-sm text-[#4E6257] mt-1 max-w-3xl">{art.summary}</p>
              </div>
              <span className="text-xs font-medium text-[#2E7858] whitespace-nowrap shrink-0">
                {art.audience}
              </span>
            </AppLink>
          ))}
        </div>
      </section>

      <div className="mb-8 flex flex-wrap gap-3 text-xs font-semibold">
        <AppLink to="privacy-policy" className="px-4 py-2 rounded-xl bg-white border border-[#E4DDD0] text-[#113526] hover:bg-[#EFF7F2]">
          Privacy Policy
        </AppLink>
        <AppLink to="terms" className="px-4 py-2 rounded-xl bg-white border border-[#E4DDD0] text-[#113526] hover:bg-[#EFF7F2]">
          Terms of Use
        </AppLink>
        <AppLink to="disclaimer" className="px-4 py-2 rounded-xl bg-white border border-[#E4DDD0] text-[#113526] hover:bg-[#EFF7F2]">
          Medical Disclaimer
        </AppLink>
      </div>

      <DisclaimerNote />
    </div>
  );
}
