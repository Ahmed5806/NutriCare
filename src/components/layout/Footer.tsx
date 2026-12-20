import { Mail, MapPin, Phone } from "lucide-react";
import type { PageId } from "../../types";
import { AppLink, BrandMark } from "../ui/Shared";

export function Footer() {
  const cols: Array<{ heading: string; links: Array<{ id: PageId; label: string }> }> = [
    {
      heading: "Nutrition Tools",
      links: [
        { id: "calculators", label: "Nutrition Calculators" },
        { id: "foods", label: "Pakistani Food Database" },
        { id: "meal-planner", label: "Meal Planner" },
        { id: "ai-assistant", label: "AI Nutrition Assistant" },
        { id: "label-analyzer", label: "Food Label Analyzer" },
      ],
    },
    {
      heading: "Health Programs",
      links: [
        { id: "pcos", label: "PCOS Management" },
        { id: "weight", label: "Weight Management" },
        { id: "diseases", label: "Disease-Specific Nutrition" },
        { id: "health-tracker", label: "Daily Health Tracker" },
        { id: "student-corner", label: "Student Corner" },
      ],
    },
    {
      heading: "Platform & Info",
      links: [
        { id: "home", label: "Home" },
        { id: "about", label: "About Us" },
        { id: "guides", label: "Nutrition Guides" },
        { id: "contact", label: "Contact Us" },
        { id: "dashboard", label: "User Dashboard" },
        { id: "auth", label: "Login & Sign Up" },
      ],
    },
  ];

  return (
    <footer className="bg-[#113526] text-[#E6EFEA] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          <div className="lg:col-span-2 space-y-4">
            <AppLink
              to="home"
              className="flex items-center gap-2.5 text-left w-fit"
            >
              <BrandMark className="w-8 h-8" />
              <span className="font-display text-2xl font-semibold text-white tracking-tight">
                NutriCare
              </span>
            </AppLink>
            <p className="text-sm text-[#BDD3C6] max-w-sm leading-relaxed">
              Evidence-based nutrition guidance, clinical education tools, local Pakistani food literacy, and everyday wellness tracking in one calm workspace.
            </p>
            <div className="space-y-1.5 text-xs text-[#BDD3C6] pt-1">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#A7D7BA]" />
                hello@nutricare-wellness.org
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#A7D7BA]" />
                +92 300 019 4480 (Educational Support)
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#A7D7BA]" />
                Lahore & Islamabad · Global Digital Platform
              </p>
            </div>
          </div>

          {cols.map((col) => (
            <div key={col.heading}>
              <h3 className="font-sans text-xs font-semibold text-[#A7D7BA] mb-4">
                {col.heading}
              </h3>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.id}>
                    <AppLink
                      to={link.id}
                      className="text-sm text-[#DCE8E1] hover:text-white transition-colors inline-block"
                    >
                      {link.label}
                    </AppLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 space-y-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#DCE8E1]">
            <AppLink to="privacy-policy" className="hover:text-white hover:underline">
              Privacy Policy
            </AppLink>
            <AppLink to="terms" className="hover:text-white hover:underline">
              Terms of Use
            </AppLink>
            <AppLink to="disclaimer" className="hover:text-white hover:underline">
              Medical Disclaimer
            </AppLink>
            <AppLink to="admin" className="hover:text-white hover:underline">
              Admin Dashboard
            </AppLink>
          </div>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#A9C2B4]">
            <p className="max-w-3xl leading-relaxed">
              Medical Disclaimer: NutriCare provides educational nutrition content and estimated calculations only. Content does not diagnose, treat, cure, or prevent disease, nor replace consultation with a licensed physician or registered dietitian.
            </p>
            <p className="whitespace-nowrap shrink-0">
              © 2026 NutriCare Wellness Platform
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
