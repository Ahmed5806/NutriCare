import { useState } from "react";
import {
  Activity,
  BookOpen,
  Calculator,
  Camera,
  ChevronRight,
  Database,
  FileText,
  GraduationCap,
  HeartPulse,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Utensils,
  X,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { ROLE_LABELS, type PageId } from "../../types";
import { AppLink, BrandMark } from "../ui/Shared";

const PRIMARY_LINKS: Array<{ id: PageId; label: string }> = [
  { id: "calculators", label: "Calculators" },
  { id: "pcos", label: "PCOS" },
  { id: "foods", label: "Food DB" },
  { id: "meal-planner", label: "Meal Planner" },
  { id: "ai-assistant", label: "AI Assistant" },
  { id: "about", label: "About" },
];

export const ALL_NAV_GROUPS: Array<{
  heading: string;
  items: Array<{ id: PageId; label: string; icon: React.ComponentType<{ className?: string }>; adminOnly?: boolean }>;
}> = [
  {
    heading: "Core Platform",
    items: [
      { id: "home", label: "Home", icon: Home },
      { id: "dashboard", label: "User Dashboard", icon: LayoutDashboard },
      { id: "health-tracker", label: "Health Tracker", icon: Activity },
      { id: "calculators", label: "Nutrition Calculators", icon: Calculator },
    ],
  },
  {
    heading: "Guided Health",
    items: [
      { id: "pcos", label: "PCOS Management", icon: HeartPulse },
      { id: "weight", label: "Weight Management", icon: Scale },
      { id: "diseases", label: "Disease Nutrition", icon: Stethoscope },
    ],
  },
  {
    heading: "Food & AI Tools",
    items: [
      { id: "foods", label: "Pakistani Food DB", icon: Database },
      { id: "meal-planner", label: "Meal Planner", icon: Utensils },
      { id: "ai-assistant", label: "AI Nutrition Assistant", icon: MessageSquare },
      { id: "label-analyzer", label: "Food Label Analyzer", icon: Camera },
    ],
  },
  {
    heading: "Learning & Info",
    items: [
      { id: "guides", label: "Nutrition Guides", icon: BookOpen },
      { id: "student-corner", label: "Student Corner", icon: GraduationCap },
      { id: "about", label: "About Us", icon: BookOpen },
      { id: "contact", label: "Contact Us", icon: Mail },
      { id: "admin", label: "Admin Dashboard", icon: ShieldCheck, adminOnly: true },
    ],
  },
  {
    heading: "Policies & Safety",
    items: [
      { id: "privacy-policy", label: "Privacy Policy", icon: Lock },
      { id: "terms", label: "Terms of Use", icon: FileText },
      { id: "disclaimer", label: "Medical Disclaimer", icon: ShieldAlert },
    ],
  },
];

export function Navbar() {
  const { activePage, currentUser, logout } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <>
      <header className="sticky top-0 z-40 h-16 bg-[#FBF9F5]/95 backdrop-blur-md border-b border-[#E4DDD0]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <AppLink
            to="home"
            onNavigate={closeDrawer}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
          >
            <BrandMark className="w-7 h-7 shrink-0" />
            <span className="font-display text-xl font-semibold tracking-tight text-[#113526]">
              NutriCare
            </span>
          </AppLink>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#445A50]">
            {PRIMARY_LINKS.map((link) => {
              const isActive = activePage === link.id;
              return (
                <AppLink
                  key={link.id}
                  to={link.id}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? "text-[#113526] border-[#164431]"
                      : "border-transparent hover:text-[#113526] hover:border-[#CBE4D4]"
                  }`}
                >
                  {link.label}
                </AppLink>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action + compact menu trigger on mobile/drawer */}
          <div className="flex items-center gap-3 shrink-0">
            <AppLink
              to={currentUser ? "dashboard" : "auth"}
              onNavigate={closeDrawer}
              className="px-4 py-2 text-sm font-medium text-white bg-[#164431] hover:bg-[#0F3223] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {currentUser ? "Dashboard" : "Sign In"}
            </AppLink>
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Open full navigation menu"
              className="p-2 rounded-lg text-[#113526] hover:bg-[#E2F0E7] transition-colors shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Full Directory Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-[#0C2419]/40 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-80 max-w-[90vw] bg-[#FBF9F5] h-full shadow-2xl border-l border-[#E4DDD0] flex flex-col">
            <div className="flex items-center justify-between px-5 h-16 border-b border-[#E4DDD0]">
              <div className="flex items-center gap-2">
                <BrandMark className="w-6 h-6" />
                <span className="font-display text-lg font-semibold text-[#113526]">
                  All Modules
                </span>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg hover:bg-[#E2F0E7] text-[#113526] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {currentUser && (
              <div className="px-5 py-3.5 bg-[#EFF7F2] border-b border-[#E4DDD0]">
                <p className="text-sm font-semibold text-[#113526] truncate">{currentUser.name}</p>
                <p className="text-xs text-[#445A50] mt-0.5">{ROLE_LABELS[currentUser.role]}</p>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
              {ALL_NAV_GROUPS.map((group) => (
                <div key={group.heading}>
                  <p className="px-2 text-xs font-semibold text-[#647A6F] mb-2">
                    {group.heading}
                  </p>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activePage === item.id;
                      return (
                        <AppLink
                          key={item.id}
                          to={item.id}
                          onNavigate={closeDrawer}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm transition-colors ${
                            isActive
                              ? "bg-[#164431] text-white font-medium"
                              : "text-[#294035] hover:bg-[#E2F0E7]"
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <Icon className="w-4 h-4 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isActive ? "opacity-90" : "opacity-40"}`} />
                        </AppLink>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-[#E4DDD0]">
              {currentUser ? (
                <button
                  onClick={() => {
                    logout();
                    setDrawerOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-[#D4CCC0] text-[#113526] hover:bg-[#F2EDE3] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              ) : (
                <AppLink
                  to="auth"
                  onNavigate={closeDrawer}
                  className="block text-center w-full px-4 py-2.5 rounded-lg text-sm font-medium bg-[#164431] text-white hover:bg-[#0F3223]"
                >
                  Sign In or Create Account
                </AppLink>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
