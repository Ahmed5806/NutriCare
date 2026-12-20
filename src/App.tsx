import { AppProvider, useApp } from "./context/AppContext";
import { Navbar } from "./components/layout/Navbar";
import { Footer } from "./components/layout/Footer";
import { ToastContainer } from "./components/ui/Shared";
import { ErrorBoundary } from "./components/ui/ErrorBoundary";
import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { AuthPage } from "./pages/AuthPage";
import { DashboardPage } from "./pages/DashboardPage";
import { CalculatorsPage } from "./pages/CalculatorsPage";
import { PcosPage } from "./pages/PcosPage";
import { WeightManagementPage } from "./pages/WeightManagementPage";
import { DiseaseNutritionPage } from "./pages/DiseaseNutritionPage";
import { FoodDatabasePage } from "./pages/FoodDatabasePage";
import { MealPlannerPage } from "./pages/MealPlannerPage";
import { AiAssistantPage } from "./pages/AiAssistantPage";
import { LabelAnalyzerPage } from "./pages/LabelAnalyzerPage";
import { StudentCornerPage } from "./pages/StudentCornerPage";
import { HealthTrackerPage } from "./pages/HealthTrackerPage";
import { GuidesPage } from "./pages/GuidesPage";
import { ContactPage } from "./pages/ContactPage";
import { MedicalDisclaimerPage, PrivacyPolicyPage, TermsOfUsePage } from "./pages/LegalPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";

function AppShell() {
  const { activePage } = useApp();

  const renderPage = () => {
    switch (activePage) {
      case "home":
        return <HomePage />;
      case "about":
        return <AboutPage />;
      case "auth":
        return <AuthPage />;
      case "dashboard":
        return <DashboardPage />;
      case "calculators":
        return <CalculatorsPage />;
      case "pcos":
        return <PcosPage />;
      case "weight":
        return <WeightManagementPage />;
      case "diseases":
        return <DiseaseNutritionPage />;
      case "foods":
        return <FoodDatabasePage />;
      case "meal-planner":
        return <MealPlannerPage />;
      case "ai-assistant":
        return <AiAssistantPage />;
      case "label-analyzer":
        return <LabelAnalyzerPage />;
      case "student-corner":
        return <StudentCornerPage />;
      case "health-tracker":
        return <HealthTrackerPage />;
      case "guides":
        return <GuidesPage />;
      case "contact":
        return <ContactPage />;
      case "privacy-policy":
        return <PrivacyPolicyPage />;
      case "terms":
        return <TermsOfUsePage />;
      case "disclaimer":
        return <MedicalDisclaimerPage />;
      case "admin":
        return <AdminDashboardPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#172A21]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
