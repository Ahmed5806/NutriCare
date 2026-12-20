export type UserRole =
  | "general_user"
  | "pcos_user"
  | "weight_management_user"
  | "nutrition_student"
  | "nutrition_professional"
  | "admin";

export const ROLE_LABELS: Record<UserRole, string> = {
  general_user: "General User",
  pcos_user: "PCOS Wellness User",
  weight_management_user: "Weight Management User",
  nutrition_student: "Nutrition Student",
  nutrition_professional: "Nutrition Professional",
  admin: "Administrator",
};

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  general_user: "Everyday nutrition education, calculators, Pakistani food database, meal planning, and daily tracking.",
  pcos_user: "Insulin-resistance guidance, hormone-friendly meal ideas, cycle logging, and symptom tracking.",
  weight_management_user: "Calorie deficit or surplus planning, BMI tracking, weight progress charts, and sustainable habits.",
  nutrition_student: "Clinical nutrition equations, food exchange lists, NCP/PES learning tools, and case studies.",
  nutrition_professional: "Patient assessment workspace, dietary planning notes, anthropometric reports, and food database tools.",
  admin: "Manage platform users, roles, Pakistani food records, educational content, and contact inquiries.",
};

export type PageId =
  | "home"
  | "about"
  | "auth"
  | "dashboard"
  | "calculators"
  | "pcos"
  | "weight"
  | "diseases"
  | "foods"
  | "meal-planner"
  | "ai-assistant"
  | "label-analyzer"
  | "student-corner"
  | "health-tracker"
  | "guides"
  | "contact"
  | "privacy-policy"
  | "terms"
  | "disclaimer"
  | "admin";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  photoURL?: string;
  passwordHash?: string;
  role: UserRole;
  createdAt: string;
  age?: number;
  sex?: "female" | "male";
  heightCm?: number;
  weightKg?: number;
  targetWeightKg?: number;
  activityLevel?: "sedentary" | "light" | "moderate" | "active" | "very_active";
  dailyCalorieTarget?: number;
  dailyWaterGlassesTarget?: number;
  dietPreference?: string;
}

export type FoodCategory =
  | "Breads & Grains"
  | "Rice & Traditional Meals"
  | "Lentils & Legumes"
  | "Meat, Poultry & Eggs"
  | "Dairy"
  | "Fruits"
  | "Vegetables"
  | "Nuts, Seeds & Drinks";

export interface FoodItem {
  id: string;
  name: string;
  localName?: string;
  category: FoodCategory;
  servingSize: string;
  servingGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sodiumMg?: number;
  glycemicHint?: "Low" | "Moderate" | "High";
  tags: string[];
  image?: string;
  sourceLabel: string;
}

export type MealSlot = "Breakfast" | "Morning Snack" | "Lunch" | "Evening Snack" | "Dinner";

export interface DiaryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  slot: MealSlot;
  foodId?: string;
  name: string;
  servings: number;
  servingLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface ActivityEntry {
  id: string;
  date: string;
  activity: string;
  minutes: number;
  caloriesBurned: number;
}

export interface WeightEntry {
  date: string;
  weightKg: number;
  note?: string;
}

export interface DailyHabits {
  balancedPlate: boolean;
  veggiesIncluded: boolean;
  proteinBreakfast: boolean;
  mindfulEating: boolean;
  sleep7h: boolean;
  noSugaryDrinks: boolean;
}

export interface PCOSLogEntry {
  id: string;
  date: string;
  cycleDay?: number;
  periodStatus: "None" | "Light" | "Moderate" | "Heavy" | "Spotting";
  symptoms: string[];
  energyLevel: 1 | 2 | 3 | 4 | 5;
  mood: "Balanced" | "Tired" | "Stressed" | "Low" | "Energized";
  notes: string;
}

export interface PlannedMeal {
  slot: MealSlot;
  name: string;
  portion: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  tip?: string;
}

export interface PlannedDay {
  dayLabel: string;
  meals: PlannedMeal[];
}

export interface SavedMealPlan {
  id: string;
  createdAt: string;
  title: string;
  summary: string;
  goal: string;
  dietType: string;
  duration: "daily" | "weekly";
  targetCalories: number;
  days: PlannedDay[];
  hydrationNote: string;
  source: "instant" | "ai";
}

export interface PatientRecord {
  id: string;
  name: string;
  age: number;
  sex: "female" | "male";
  heightCm: number;
  weightKg: number;
  primaryFocus: string;
  activityLevel: "sedentary" | "light" | "moderate" | "active";
  calorieTarget: number;
  proteinTargetG: number;
  dietaryNotes: string;
  lastVisit: string;
  status: "Active" | "Follow-up Due" | "Completed";
}

export interface EducationalArticle {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  publishedDate: string;
  audience: string;
}

export interface ContactSubmission {
  id: string;
  ownerId?: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
  status: "New" | "Reviewed";
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: "success" | "error" | "info";
}
