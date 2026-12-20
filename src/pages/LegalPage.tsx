import { ArrowRight, FileText, Lock, ShieldAlert } from "lucide-react";
import { AppLink, DisclaimerNote, PageHeader } from "../components/ui/Shared";
import type { PageId } from "../types";

interface LegalSection {
  heading: string;
  body: string[];
}

function LegalLayout({
  activeId,
  eyebrow,
  title,
  description,
  icon: Icon,
  updatedDate,
  sections,
}: {
  activeId: PageId;
  eyebrow: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  updatedDate: string;
  sections: LegalSection[];
}) {
  const navItems: Array<{ id: PageId; label: string }> = [
    { id: "privacy-policy", label: "Privacy Policy" },
    { id: "terms", label: "Terms of Use" },
    { id: "disclaimer", label: "Medical Disclaimer" },
    { id: "about", label: "About Us" },
    { id: "contact", label: "Contact Us" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <PageHeader eyebrow={eyebrow} title={title} description={description} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0] space-y-2">
            <p className="text-xs font-semibold text-[#647A6F] mb-3">Platform Policies & Info</p>
            {navItems.map((item) => {
              const isActive = item.id === activeId;
              return (
                <AppLink
                  key={item.id}
                  to={item.id}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-colors ${
                    isActive
                      ? "bg-[#164431] text-white font-semibold"
                      : "text-[#294035] hover:bg-[#EFF7F2]"
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowRight className={`w-3.5 h-3.5 ${isActive ? "opacity-90" : "opacity-40"}`} />
                </AppLink>
              );
            })}
          </div>

          <div className="p-5 rounded-2xl bg-[#EFF7F2] border border-[#DCE9E1] space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#113526]">
              <Icon className="w-4 h-4 text-[#164431]" />
              Last Updated
            </div>
            <p className="text-xs text-[#445A50]">{updatedDate}</p>
            <p className="text-xs text-[#445A50] leading-relaxed pt-1">
              Questions about these policies? Reach out through our{" "}
              <AppLink to="contact" className="font-semibold text-[#164431] underline">
                Contact page
              </AppLink>
              .
            </p>
          </div>
        </aside>

        <article className="lg:col-span-8 p-7 sm:p-8 rounded-2xl bg-white border border-[#E4DDD0] space-y-7">
          {sections.map((section) => (
            <section key={section.heading} className="space-y-2.5">
              <h2 className="font-display text-xl font-semibold text-[#113526]">
                {section.heading}
              </h2>
              {section.body.map((paragraph, idx) => (
                <p key={idx} className="text-sm text-[#3E5248] leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}

          <div className="pt-2">
            <DisclaimerNote compact />
          </div>
        </article>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <LegalLayout
      activeId="privacy-policy"
      eyebrow="Legal & Data Handling"
      title="Privacy Policy"
      description="How NutriCare handles your local workspace records, health logs, food label uploads, and AI nutrition questions."
      icon={Lock}
      updatedDate="December 2026"
      sections={[
        {
          heading: "1. Account Authentication & Cloud Storage",
          body: [
            "When you sign in with Google, your account identity is managed by Firebase Authentication. Your food diary entries, daily water logs, weight progress, habit checklists, PCOS symptom logs, saved meal plans, patient notes, and profile settings are stored privately in Cloud Firestore under your user account.",
            "Security rules restrict your personal health logs and email address strictly to your verified account (and platform administrators where required for role support). NutriCare does not sell personal health records or share your diary entries with advertisers.",
          ],
        },
        {
          heading: "2. AI Nutrition Tools & Image Uploads",
          body: [
            "When you submit a message to the AI Nutrition Assistant, request a generated meal plan, or upload a photo to the Food Label Analyzer, your prompt or image is sent over a server-side endpoint to Google's Gemini API solely to generate your requested response.",
            "Please avoid including sensitive personal identifiers, medical IDs, or private diagnostic reports in chat messages or uploaded images.",
          ],
        },
        {
          heading: "3. Contact Form Submissions",
          body: [
            "Messages submitted through the Contact Us page are stored in Cloud Firestore and restricted strictly to the sender and platform administrators for review.",
          ],
        },
        {
          heading: "4. Your Choices",
          body: [
            "You can sign out at any time and delete individual food diary, activity, PCOS log, patient, or meal plan entries directly inside the app.",
          ],
        },
      ]}
    />
  );
}

export function TermsOfUsePage() {
  return (
    <LegalLayout
      activeId="terms"
      eyebrow="Platform Guidelines"
      title="Terms of Use"
      description="Practical terms governing your use of NutriCare's nutrition calculators, educational resources, food database, and AI tools."
      icon={FileText}
      updatedDate="December 2026"
      sections={[
        {
          heading: "1. Educational Purpose",
          body: [
            "NutriCare is an educational nutrition and wellness platform designed to help individuals, students, and nutrition professionals explore everyday food literacy, clinical equations, and balanced meal ideas.",
            "All calorie counts, macro breakdowns, glycemic hints, and meal plans are estimates intended for learning and general wellness—not clinical prescriptions.",
          ],
        },
        {
          heading: "2. Appropriate Use of Tools",
          body: [
            "You agree to use the platform lawfully and not to misuse AI endpoints, submit harmful content, or rely on automated outputs for emergency or critical medical decisions.",
            "Packaged food label extractions should always be verified against the physical package, especially when managing severe allergies, celiac disease, diabetes, or kidney conditions.",
          ],
        },
        {
          heading: "3. Accounts & Demo Roles",
          body: [
            "Demo role accounts are provided so learners and reviewers can explore role-specific dashboards. Any edits made in your local browser affect only your local workspace.",
          ],
        },
        {
          heading: "4. Changes to Content",
          body: [
            "We may update educational guides, food database estimates, calculators, and platform features periodically to improve clarity and accuracy.",
          ],
        },
      ]}
    />
  );
}

export function MedicalDisclaimerPage() {
  return (
    <LegalLayout
      activeId="disclaimer"
      eyebrow="Health & Safety Notice"
      title="Medical Disclaimer"
      description="Important boundaries separating NutriCare's educational nutrition information from licensed medical care."
      icon={ShieldAlert}
      updatedDate="December 2026"
      sections={[
        {
          heading: "1. Not Medical Advice",
          body: [
            "NutriCare does not diagnose, treat, cure, or prevent any disease. Nothing on this platform—including calculator outputs, disease-specific nutrition guides, PCOS resources, AI Nutrition Assistant responses, or Food Label Analyzer summaries—constitutes medical advice or a prescription.",
          ],
        },
        {
          heading: "2. Consult Qualified Professionals",
          body: [
            "Always consult a licensed physician or registered dietitian/nutritionist before making significant dietary changes, especially if you are pregnant or breastfeeding, managing diabetes, kidney disease, heart disease, thyroid disorders, anemia, eating disorders, or taking prescription medications.",
          ],
        },
        {
          heading: "3. Recipe & Nutrient Estimates",
          body: [
            "Pakistani and everyday food database entries are recipe-based nutritional estimates. Actual calories, sodium, fats, and carbohydrates vary substantially based on portion size, cooking oil, brand, and preparation method.",
          ],
        },
        {
          heading: "4. Medical Emergencies",
          body: [
            "Do not use NutriCare or its contact form for urgent symptoms or medical emergencies. If you believe you are experiencing a medical emergency, contact local emergency services or visit the nearest hospital immediately.",
          ],
        },
      ]}
    />
  );
}
