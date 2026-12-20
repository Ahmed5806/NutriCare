import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as updateFirebaseProfile,
  type User,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  clampNumber,
  db,
  googleProvider,
  handleFirestoreError,
  isQuotaExceededError,
  OperationType,
  safeDocId,
  sanitizeString,
  testConnection,
} from "../lib/firebase";
import { INITIAL_FOODS } from "../data/foods";
import { INITIAL_ARTICLES } from "../data/articles";
import type {
  ActivityEntry,
  ContactSubmission,
  DailyHabits,
  DiaryEntry,
  EducationalArticle,
  FoodCategory,
  FoodItem,
  MealSlot,
  PageId,
  PatientRecord,
  PCOSLogEntry,
  SavedMealPlan,
  ToastMessage,
  UserProfile,
  UserRole,
  WeightEntry,
} from "../types";

const DEFAULT_HABITS: DailyHabits = {
  balancedPlate: false,
  veggiesIncluded: false,
  proteinBreakfast: false,
  mindfulEating: false,
  sleep7h: false,
  noSugaryDrinks: false,
};

const SELF_SELECTABLE_ROLES: UserRole[] = [
  "general_user",
  "pcos_user",
  "weight_management_user",
  "nutrition_student",
];

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function timestampToISODate(value: unknown, fallback: string): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString().slice(0, 10);
  }
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }
  return fallback;
}

function sanitizeDateISO(raw: string | undefined, fallback: string): string {
  return raw && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : fallback;
}

interface AppContextValue {
  activePage: PageId;
  navigate: (page: PageId) => void;
  authReady: boolean;
  authLoading: boolean;
  dataLoading: boolean;
  needsEmailVerification: boolean;
  firebaseUser: User | null;
  currentUser: UserProfile | null;
  users: UserProfile[];
  foods: FoodItem[];
  diary: DiaryEntry[];
  waterByDate: Record<string, number>;
  habitsByDate: Record<string, DailyHabits>;
  activities: ActivityEntry[];
  weights: WeightEntry[];
  pcosLogs: PCOSLogEntry[];
  savedMealPlans: SavedMealPlan[];
  patients: PatientRecord[];
  articles: EducationalArticle[];
  contacts: ContactSubmission[];
  toasts: ToastMessage[];
  todayISO: string;

  notify: (text: string, tone?: "success" | "error" | "info") => void;
  dismissToast: (id: string) => void;

  loginWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string; unverified?: boolean }>;
  signupWithEmail: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  resetPassword: (email: string) => Promise<{ ok: boolean; error?: string }>;
  resendVerificationEmail: () => Promise<{ ok: boolean; error?: string }>;
  refreshVerification: () => Promise<{ ok: boolean; verified: boolean; error?: string }>;
  logout: () => Promise<void>;
  selectFocusRole: (role: UserRole) => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  updateUserRole: (userId: string, role: UserRole) => Promise<void>;

  addFoodItem: (food: Omit<FoodItem, "id">) => Promise<void>;
  updateFoodItem: (food: FoodItem) => Promise<void>;
  deleteFoodItem: (id: string) => Promise<void>;

  addDiaryEntry: (entry: Omit<DiaryEntry, "id">) => Promise<void>;
  removeDiaryEntry: (id: string) => Promise<void>;
  quickAddFoodToDiary: (food: FoodItem, servings?: number, slot?: MealSlot, date?: string) => Promise<void>;
  setWaterCount: (date: string, glasses: number) => Promise<void>;
  toggleHabit: (date: string, key: keyof DailyHabits) => Promise<void>;
  addActivity: (entry: Omit<ActivityEntry, "id">) => Promise<void>;
  removeActivity: (id: string) => Promise<void>;
  addWeightEntry: (entry: WeightEntry) => Promise<void>;

  addPCOSLog: (entry: Omit<PCOSLogEntry, "id">) => Promise<void>;
  deletePCOSLog: (id: string) => Promise<void>;

  saveMealPlan: (plan: SavedMealPlan) => Promise<void>;
  deleteMealPlan: (id: string) => Promise<void>;

  addPatient: (patient: Omit<PatientRecord, "id">) => Promise<void>;
  updatePatient: (patient: PatientRecord) => Promise<void>;
  deletePatient: (id: string) => Promise<void>;

  addArticle: (article: Omit<EducationalArticle, "id">) => Promise<void>;
  deleteArticle: (id: string) => Promise<void>;

  submitContact: (msg: Omit<ContactSubmission, "id" | "createdAt" | "status">) => Promise<boolean>;
  markContactReviewed: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const PAGE_PATHS: Record<PageId, string> = {
  home: "/",
  about: "/about",
  auth: "/auth",
  dashboard: "/dashboard",
  calculators: "/calculators",
  pcos: "/pcos",
  weight: "/weight",
  diseases: "/diseases",
  foods: "/foods",
  "meal-planner": "/meal-planner",
  "ai-assistant": "/ai-assistant",
  "label-analyzer": "/label-analyzer",
  "student-corner": "/student-corner",
  "health-tracker": "/health-tracker",
  guides: "/guides",
  contact: "/contact",
  "privacy-policy": "/privacy-policy",
  terms: "/terms",
  disclaimer: "/disclaimer",
  admin: "/admin",
};

export const PAGE_TITLES: Record<PageId, string> = {
  home: "NutriCare — Your Health, Your Nutrition",
  about: "About Us — NutriCare",
  auth: "Sign In — NutriCare",
  dashboard: "User Dashboard — NutriCare",
  calculators: "Nutrition Calculators — NutriCare",
  pcos: "PCOS Management — NutriCare",
  weight: "Weight Management — NutriCare",
  diseases: "Disease-Specific Nutrition — NutriCare",
  foods: "Pakistani Food Database — NutriCare",
  "meal-planner": "Meal Planner — NutriCare",
  "ai-assistant": "AI Nutrition Assistant — NutriCare",
  "label-analyzer": "Food Label Analyzer — NutriCare",
  "student-corner": "Nutrition Student Corner — NutriCare",
  "health-tracker": "Daily Health Tracker — NutriCare",
  guides: "Nutrition Guides & Resources — NutriCare",
  contact: "Contact Us — NutriCare",
  "privacy-policy": "Privacy Policy — NutriCare",
  terms: "Terms of Use — NutriCare",
  disclaimer: "Medical Disclaimer — NutriCare",
  admin: "Admin Dashboard — NutriCare",
};

export function getPagePath(page: PageId): string {
  return PAGE_PATHS[page] ?? "/";
}

const VALID_PAGES = Object.keys(PAGE_PATHS) as PageId[];

const PAGE_ALIASES: Record<string, PageId> = {
  "about-us": "about",
  "contact-us": "contact",
  privacy: "privacy-policy",
  "terms-of-use": "terms",
  "terms-of-service": "terms",
  "medical-disclaimer": "disclaimer",
  articles: "guides",
  resources: "guides",
  login: "auth",
  signup: "auth",
  "food-database": "foods",
};

function normalizeSlugToPage(rawSlug: string): PageId | null {
  const cleaned = rawSlug.replace(/^\/+|\/+$/g, "").toLowerCase();
  if (!cleaned) return "home";
  if (VALID_PAGES.includes(cleaned as PageId)) return cleaned as PageId;
  if (cleaned in PAGE_ALIASES) return PAGE_ALIASES[cleaned];
  return null;
}

function readCurrentPage(): PageId {
  if (typeof window === "undefined") return "home";
  const fromPath = normalizeSlugToPage(window.location.pathname);
  if (window.location.pathname && window.location.pathname !== "/" && fromPath) {
    return fromPath;
  }
  const hashRaw = window.location.hash.replace(/^#\/?/, "").trim();
  if (hashRaw) {
    const fromHash = normalizeSlugToPage(hashRaw);
    if (fromHash) return fromHash;
  }
  return fromPath ?? "home";
}

function mapUserDoc(uid: string, data: Record<string, unknown>, fallbackDate: string): UserProfile {
  return {
    id: uid,
    name: typeof data.name === "string" ? data.name : "NutriCare Member",
    email: typeof data.email === "string" ? data.email : "",
    photoURL: typeof data.photoURL === "string" ? data.photoURL : undefined,
    role: (typeof data.role === "string" ? data.role : "general_user") as UserRole,
    createdAt: timestampToISODate(data.createdAt, fallbackDate),
    age: typeof data.age === "number" ? data.age : undefined,
    sex: data.sex === "male" || data.sex === "female" ? data.sex : undefined,
    heightCm: typeof data.heightCm === "number" ? data.heightCm : undefined,
    weightKg: typeof data.weightKg === "number" ? data.weightKg : undefined,
    targetWeightKg: typeof data.targetWeightKg === "number" ? data.targetWeightKg : undefined,
    activityLevel:
      typeof data.activityLevel === "string"
        ? (data.activityLevel as UserProfile["activityLevel"])
        : undefined,
    dailyCalorieTarget:
      typeof data.dailyCalorieTarget === "number" ? data.dailyCalorieTarget : undefined,
    dailyWaterGlassesTarget:
      typeof data.dailyWaterGlassesTarget === "number" ? data.dailyWaterGlassesTarget : undefined,
    dietPreference: typeof data.dietPreference === "string" ? data.dietPreference : undefined,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePage] = useState<PageId>(readCurrentPage);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [customFoods, setCustomFoods] = useState<FoodItem[]>([]);
  const [customArticles, setCustomArticles] = useState<EducationalArticle[]>([]);
  const [diary, setDiary] = useState<DiaryEntry[]>([]);
  const [waterByDate, setWaterByDate] = useState<Record<string, number>>({});
  const [habitsByDate, setHabitsByDate] = useState<Record<string, DailyHabits>>({});
  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [pcosLogs, setPcosLogs] = useState<PCOSLogEntry[]>([]);
  const [savedMealPlans, setSavedMealPlans] = useState<SavedMealPlan[]>([]);
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [contacts, setContacts] = useState<ContactSubmission[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const todayISO = getTodayISO();

  const waterDebounceTimers = useRef<Record<string, number>>({});

  const foods = [...customFoods, ...INITIAL_FOODS];
  const articles = [...customArticles, ...INITIAL_ARTICLES];

  const notify = useCallback((text: string, tone: "success" | "error" | "info" = "success") => {
    const id = "t-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showWriteError = useCallback(
    (err: unknown, fallbackMsg: string) => {
      if (isQuotaExceededError(err)) {
        notify("Daily database quota reached. Resets at midnight Pacific Time.", "error");
      } else {
        notify(fallbackMsg, "error");
      }
    },
    [notify]
  );

  const clearPrivateState = useCallback(() => {
    setCurrentUser(null);
    setUsers([]);
    setDiary([]);
    setWaterByDate({});
    setHabitsByDate({});
    setActivities([]);
    setWeights([]);
    setPcosLogs([]);
    setSavedMealPlans([]);
    setPatients([]);
    setContacts([]);
  }, []);

  // Startup connection check & public catalog load (one-time, bounded)
  useEffect(() => {
    testConnection();
    let mounted = true;
    (async () => {
      try {
        const foodsSnap = await getDocs(query(collection(db, "foods"), limit(100)));
        if (mounted) {
          const loadedFoods: FoodItem[] = foodsSnap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              name: String(x.name ?? ""),
              localName: typeof x.localName === "string" ? x.localName : undefined,
              category: String(x.category ?? "Rice & Traditional Meals") as FoodCategory,
              servingSize: String(x.servingSize ?? "1 serving"),
              servingGrams: Number(x.servingGrams ?? 100),
              calories: Number(x.calories ?? 0),
              protein: Number(x.protein ?? 0),
              carbs: Number(x.carbs ?? 0),
              fat: Number(x.fat ?? 0),
              fiber: Number(x.fiber ?? 0),
              sodiumMg: typeof x.sodiumMg === "number" ? x.sodiumMg : undefined,
              glycemicHint:
                x.glycemicHint === "Low" || x.glycemicHint === "Moderate" || x.glycemicHint === "High"
                  ? x.glycemicHint
                  : undefined,
              tags: Array.isArray(x.tags) ? x.tags.map(String) : [],
              sourceLabel: String(x.sourceLabel ?? "Estimated · Admin Entry"),
            };
          });
          setCustomFoods(loadedFoods);
        }
      } catch (err) {
        console.warn("Could not load custom foods catalog:", err);
      }

      try {
        const artSnap = await getDocs(query(collection(db, "articles"), limit(50)));
        if (mounted) {
          const loadedArticles: EducationalArticle[] = artSnap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              title: String(x.title ?? ""),
              category: String(x.category ?? "Everyday Nutrition"),
              readTime: String(x.readTime ?? "4 min read"),
              summary: String(x.summary ?? ""),
              publishedDate: String(x.publishedDate ?? todayISO),
              audience: String(x.audience ?? "All Users"),
            };
          });
          setCustomArticles(loadedArticles);
        }
      } catch (err) {
        console.warn("Could not load published articles:", err);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [todayISO]);

  // Load authenticated user's profile & private Firestore collections
  const loadAuthenticatedUser = useCallback(
    async (fbUser: User) => {
      setDataLoading(true);
      const uid = fbUser.uid;
      const isBootstrapAdmin =
        fbUser.emailVerified && fbUser.email === BOOTSTRAPPED_ADMIN_EMAIL;

      try {
        // 1. Ensure user profile doc exists
        const userRef = doc(db, "users", uid);
        let profile: UserProfile;
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          const initialRole: UserRole = isBootstrapAdmin ? "admin" : "general_user";
          const displayName = sanitizeString(
            fbUser.displayName || fbUser.email?.split("@")[0] || "NutriCare Member",
            100,
            "NutriCare Member"
          );
          const payload: Record<string, unknown> = {
            uid,
            name: displayName,
            email: sanitizeString(fbUser.email ?? "", 160),
            role: initialRole,
            age: 28,
            sex: "female",
            heightCm: 164,
            weightKg: 64,
            activityLevel: "light",
            dailyCalorieTarget: 1850,
            dailyWaterGlassesTarget: 8,
            dietPreference: "Balanced Pakistani",
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (fbUser.photoURL) {
            payload.photoURL = sanitizeString(fbUser.photoURL, 500);
          }
          try {
            await setDoc(userRef, payload);
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, `users/${uid}`);
          }
          profile = {
            id: uid,
            name: displayName,
            email: fbUser.email ?? "",
            photoURL: fbUser.photoURL ?? undefined,
            role: initialRole,
            createdAt: todayISO,
            age: 28,
            sex: "female",
            heightCm: 164,
            weightKg: 64,
            activityLevel: "light",
            dailyCalorieTarget: 1850,
            dailyWaterGlassesTarget: 8,
            dietPreference: "Balanced Pakistani",
          };
        } else {
          profile = mapUserDoc(uid, userSnap.data() as Record<string, unknown>, todayISO);
        }

        // Ensure bootstrapped admin marker doc exists (one-time)
        if (isBootstrapAdmin) {
          try {
            const adminMarkerRef = doc(db, "admins", uid);
            const markerSnap = await getDoc(adminMarkerRef);
            if (!markerSnap.exists()) {
              await setDoc(adminMarkerRef, {
                uid,
                email: sanitizeString(fbUser.email ?? "", 160),
                grantedAt: serverTimestamp(),
              });
            }
          } catch (err) {
            console.warn("Admin marker check skipped:", err);
          }
        }

        setCurrentUser(profile);

        // 2. Load owner-scoped subcollections in parallel (bounded with limit + ownerId filter)
        const [
          diarySnap,
          dailySnap,
          actSnap,
          weightSnap,
          pcosSnap,
          planSnap,
          patientSnap,
        ] = await Promise.all([
          getDocs(query(collection(db, "users", uid, "diary"), where("ownerId", "==", uid), limit(100))),
          getDocs(query(collection(db, "users", uid, "dailyLogs"), where("ownerId", "==", uid), limit(60))),
          getDocs(query(collection(db, "users", uid, "activities"), where("ownerId", "==", uid), limit(60))),
          getDocs(query(collection(db, "users", uid, "weights"), where("ownerId", "==", uid), limit(90))),
          getDocs(query(collection(db, "users", uid, "pcosLogs"), where("ownerId", "==", uid), limit(90))),
          getDocs(query(collection(db, "users", uid, "mealPlans"), where("ownerId", "==", uid), limit(30))),
          getDocs(query(collection(db, "users", uid, "patients"), where("ownerId", "==", uid), limit(100))),
        ]);

        setDiary(
          diarySnap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              date: String(x.date ?? todayISO),
              slot: String(x.slot ?? "Lunch") as MealSlot,
              foodId: typeof x.foodId === "string" ? x.foodId : undefined,
              name: String(x.name ?? ""),
              servings: Number(x.servings ?? 1),
              servingLabel: String(x.servingLabel ?? "1 serving"),
              calories: Number(x.calories ?? 0),
              protein: Number(x.protein ?? 0),
              carbs: Number(x.carbs ?? 0),
              fat: Number(x.fat ?? 0),
              fiber: Number(x.fiber ?? 0),
            };
          })
        );

        const nextWater: Record<string, number> = {};
        const nextHabits: Record<string, DailyHabits> = {};
        dailySnap.docs.forEach((d) => {
          const x = d.data();
          const dateKey = String(x.date ?? d.id);
          nextWater[dateKey] = Number(x.waterGlasses ?? 0);
          if (x.habits && typeof x.habits === "object") {
            const h = x.habits as Record<string, unknown>;
            nextHabits[dateKey] = {
              balancedPlate: Boolean(h.balancedPlate),
              veggiesIncluded: Boolean(h.veggiesIncluded),
              proteinBreakfast: Boolean(h.proteinBreakfast),
              mindfulEating: Boolean(h.mindfulEating),
              sleep7h: Boolean(h.sleep7h),
              noSugaryDrinks: Boolean(h.noSugaryDrinks),
            };
          }
        });
        setWaterByDate(nextWater);
        setHabitsByDate(nextHabits);

        setActivities(
          actSnap.docs
            .map((d) => {
              const x = d.data();
              return {
                id: d.id,
                date: String(x.date ?? todayISO),
                activity: String(x.activity ?? ""),
                minutes: Number(x.minutes ?? 0),
                caloriesBurned: Number(x.caloriesBurned ?? 0),
              };
            })
            .sort((a, b) => b.date.localeCompare(a.date))
        );

        setWeights(
          weightSnap.docs
            .map((d) => {
              const x = d.data();
              return {
                date: String(x.date ?? d.id),
                weightKg: Number(x.weightKg ?? 0),
                note: typeof x.note === "string" ? x.note : undefined,
              };
            })
            .sort((a, b) => a.date.localeCompare(b.date))
        );

        setPcosLogs(
          pcosSnap.docs
            .map((d) => {
              const x = d.data();
              return {
                id: d.id,
                date: String(x.date ?? todayISO),
                cycleDay: typeof x.cycleDay === "number" ? x.cycleDay : undefined,
                periodStatus: String(x.periodStatus ?? "None") as PCOSLogEntry["periodStatus"],
                symptoms: Array.isArray(x.symptoms) ? x.symptoms.map(String) : [],
                energyLevel: clampNumber(Number(x.energyLevel ?? 3), 1, 5, 3) as PCOSLogEntry["energyLevel"],
                mood: String(x.mood ?? "Balanced") as PCOSLogEntry["mood"],
                notes: String(x.notes ?? ""),
              };
            })
            .sort((a, b) => b.date.localeCompare(a.date))
        );

        setSavedMealPlans(
          planSnap.docs
            .map((d) => {
              const x = d.data();
              return {
                id: d.id,
                createdAt: String(x.createdDate ?? todayISO),
                title: String(x.title ?? "Saved Meal Plan"),
                summary: String(x.summary ?? ""),
                goal: String(x.goal ?? "Balanced wellness"),
                dietType: String(x.dietType ?? "Balanced"),
                duration: (x.duration === "weekly" ? "weekly" : "daily") as SavedMealPlan["duration"],
                targetCalories: Number(x.targetCalories ?? 1800),
                days: Array.isArray(x.days) ? (x.days as SavedMealPlan["days"]) : [],
                hydrationNote: String(x.hydrationNote ?? ""),
                source: (x.source === "ai" ? "ai" : "instant") as SavedMealPlan["source"],
              };
            })
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        );

        setPatients(
          patientSnap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              name: String(x.name ?? ""),
              age: Number(x.age ?? 30),
              sex: x.sex === "male" ? "male" : "female",
              heightCm: Number(x.heightCm ?? 165),
              weightKg: Number(x.weightKg ?? 65),
              primaryFocus: String(x.primaryFocus ?? "General Wellness"),
              activityLevel: String(x.activityLevel ?? "light") as PatientRecord["activityLevel"],
              calorieTarget: Number(x.calorieTarget ?? 1800),
              proteinTargetG: Number(x.proteinTargetG ?? 80),
              dietaryNotes: String(x.dietaryNotes ?? ""),
              lastVisit: String(x.lastVisit ?? todayISO),
              status: String(x.status ?? "Active") as PatientRecord["status"],
            };
          })
        );

        // 3. Load Admin-only collections when verified admin
        if (profile.role === "admin" || isBootstrapAdmin) {
          const [usersSnap, contactsSnap] = await Promise.all([
            getDocs(query(collection(db, "users"), limit(100))),
            getDocs(query(collection(db, "contacts"), limit(100))),
          ]);
          setUsers(
            usersSnap.docs.map((d) => mapUserDoc(d.id, d.data() as Record<string, unknown>, todayISO))
          );
          setContacts(
            contactsSnap.docs
              .map((d) => {
                const x = d.data();
                return {
                  id: d.id,
                  ownerId: typeof x.ownerId === "string" ? x.ownerId : undefined,
                  name: String(x.name ?? ""),
                  email: String(x.email ?? ""),
                  topic: String(x.topic ?? ""),
                  message: String(x.message ?? ""),
                  createdAt: String(x.createdDate ?? todayISO),
                  status: (x.status === "Reviewed" ? "Reviewed" : "New") as ContactSubmission["status"],
                };
              })
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          );
        } else {
          setUsers([profile]);
          setContacts([]);
        }
      } catch (err) {
        if (isQuotaExceededError(err)) {
          notify("Daily database quota reached. Resets at midnight Pacific Time.", "error");
        } else {
          console.error("Failed loading user data:", err);
          handleFirestoreError(err, OperationType.GET, `users/${uid}`);
        }
      } finally {
        setDataLoading(false);
      }
    },
    [todayISO, notify]
  );

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser && fbUser.emailVerified) {
        await loadAuthenticatedUser(fbUser);
      } else {
        clearPrivateState();
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, [loadAuthenticatedUser, clearPrivateState]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = PAGE_TITLES[activePage] ?? PAGE_TITLES.home;
    }
  }, [activePage]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash.startsWith("#/")) {
      const migrated = normalizeSlugToPage(window.location.hash.replace(/^#\/?/, ""));
      if (migrated) {
        window.history.replaceState({}, "", getPagePath(migrated));
        setActivePage(migrated);
      }
    }
    const onPopState = () => setActivePage(readCurrentPage());
    window.addEventListener("popstate", onPopState);
    window.addEventListener("hashchange", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("hashchange", onPopState);
    };
  }, []);

  const navigate = useCallback((page: PageId) => {
    setActivePage(page);
    if (typeof window !== "undefined") {
      const targetPath = getPagePath(page);
      if (window.location.pathname !== targetPath || window.location.hash) {
        window.history.pushState({ page }, "", targetPath);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const requireSignedIn = useCallback((): string | null => {
    const fbUser = auth.currentUser;
    if (!fbUser) {
      notify("Please sign in to save your data across devices.", "info");
      return null;
    }
    if (!fbUser.emailVerified) {
      notify("Please verify your email address on the Sign In page before saving data.", "info");
      return null;
    }
    return fbUser.uid;
  }, [notify]);

  const mapAuthError = (err: unknown, fallback: string): string => {
    const code = (err as { code?: string })?.code ?? "";
    switch (code) {
      case "auth/operation-not-allowed":
        return "Email/Password sign-in is not enabled yet in Firebase Console. Enable it under Authentication → Sign-in method.";
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Invalid email or password. Please check your credentials and try again.";
      case "auth/email-already-in-use":
        return "An account with this email already exists. Try signing in instead.";
      case "auth/weak-password":
        return "Password should be at least 6 characters long.";
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/too-many-requests":
        return "Too many attempts. Please wait a moment and try again.";
      case "auth/popup-closed-by-user":
        return "Sign-in popup was closed before finishing.";
      case "auth/popup-blocked":
        return "Your browser blocked the sign-in popup. Please allow popups and try again.";
      default:
        return err instanceof Error ? err.message : fallback;
    }
  };

  const loginWithGoogle = useCallback(async () => {
    setAuthLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      notify(`Welcome, ${cred.user.displayName || cred.user.email}.`);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: mapAuthError(err, "Could not sign in with Google.") };
    } finally {
      setAuthLoading(false);
    }
  }, [notify]);

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      const cleanEmail = email.trim();
      if (!cleanEmail || !password) {
        return { ok: false, error: "Please enter both your email address and password." };
      }
      setAuthLoading(true);
      try {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        if (!cred.user.emailVerified) {
          notify("Please verify your email address to access your cloud workspace.", "info");
          return { ok: true, unverified: true };
        }
        notify(`Welcome back, ${cred.user.displayName || cred.user.email}.`);
        return { ok: true, unverified: false };
      } catch (err) {
        return { ok: false, error: mapAuthError(err, "Could not sign in with email and password.") };
      } finally {
        setAuthLoading(false);
      }
    },
    [notify]
  );

  const signupWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      const cleanName = sanitizeString(name, 100);
      const cleanEmail = email.trim();
      if (!cleanName) {
        return { ok: false, error: "Please enter your full name." };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: "Please enter a valid email address." };
      }
      if (password.length < 6) {
        return { ok: false, error: "Password must be at least 6 characters." };
      }
      setAuthLoading(true);
      try {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateFirebaseProfile(cred.user, { displayName: cleanName });
        await sendEmailVerification(cred.user);
        setFirebaseUser(auth.currentUser);
        notify("Account created! Please check your email for a verification link.");
        return { ok: true };
      } catch (err) {
        return { ok: false, error: mapAuthError(err, "Could not create account.") };
      } finally {
        setAuthLoading(false);
      }
    },
    [notify]
  );

  const resetPassword = useCallback(
    async (email: string) => {
      const cleanEmail = email.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: "Enter a valid email address first to reset your password." };
      }
      setAuthLoading(true);
      try {
        await sendPasswordResetEmail(auth, cleanEmail);
        notify("Password reset email sent. Check your inbox.");
        return { ok: true };
      } catch (err) {
        return { ok: false, error: mapAuthError(err, "Could not send password reset email.") };
      } finally {
        setAuthLoading(false);
      }
    },
    [notify]
  );

  const resendVerificationEmail = useCallback(async () => {
    const fbUser = auth.currentUser;
    if (!fbUser) return { ok: false, error: "Please sign in first." };
    try {
      await sendEmailVerification(fbUser);
      notify("Verification email resent. Check your inbox and spam folder.");
      return { ok: true };
    } catch (err) {
      return { ok: false, error: mapAuthError(err, "Could not resend verification email.") };
    }
  }, [notify]);

  const refreshVerification = useCallback(async () => {
    const fbUser = auth.currentUser;
    if (!fbUser) return { ok: false, verified: false, error: "Not signed in." };
    try {
      await fbUser.reload();
      await fbUser.getIdToken(true);
      const refreshed = auth.currentUser;
      setFirebaseUser(refreshed);
      if (refreshed && refreshed.emailVerified) {
        await loadAuthenticatedUser(refreshed);
        notify("Email verified! Your workspace is ready.");
        return { ok: true, verified: true };
      }
      return { ok: true, verified: false };
    } catch (err) {
      return { ok: false, verified: false, error: mapAuthError(err, "Could not refresh verification status.") };
    }
  }, [loadAuthenticatedUser, notify]);

  const needsEmailVerification = Boolean(firebaseUser && !firebaseUser.emailVerified);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      clearPrivateState();
      notify("Signed out successfully.", "info");
      navigate("home");
    } catch {
      notify("Unable to sign out right now.", "error");
    }
  }, [clearPrivateState, notify, navigate]);

  const selectFocusRole = useCallback(
    async (role: UserRole) => {
      const uid = requireSignedIn();
      if (!uid || !currentUser) return;
      if (!SELF_SELECTABLE_ROLES.includes(role)) {
        notify("Only an administrator can assign Admin or Nutrition Professional roles.", "info");
        return;
      }
      if (currentUser.role === "admin" || currentUser.role === "nutrition_professional") {
        notify("Your elevated role is managed by platform administrators.", "info");
        return;
      }
      try {
        await updateDoc(doc(db, "users", uid), {
          role,
          updatedAt: serverTimestamp(),
        });
        setCurrentUser((prev) => (prev ? { ...prev, role } : prev));
        notify("Dashboard focus updated.");
      } catch (err) {
        showWriteError(err, "Could not update dashboard focus.");
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }
    },
    [requireSignedIn, currentUser, notify, showWriteError]
  );

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      const uid = requireSignedIn();
      if (!uid || !currentUser) return;
      const updatePayload: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (patch.name !== undefined) updatePayload.name = sanitizeString(patch.name, 100, currentUser.name);
      if (patch.photoURL !== undefined) updatePayload.photoURL = sanitizeString(patch.photoURL, 500);
      if (patch.age !== undefined) updatePayload.age = clampNumber(patch.age, 10, 120, 28);
      if (patch.sex === "female" || patch.sex === "male") updatePayload.sex = patch.sex;
      if (patch.heightCm !== undefined) updatePayload.heightCm = clampNumber(patch.heightCm, 80, 260, 165);
      if (patch.weightKg !== undefined) updatePayload.weightKg = clampNumber(patch.weightKg, 20, 400, 65);
      if (patch.targetWeightKg !== undefined) updatePayload.targetWeightKg = clampNumber(patch.targetWeightKg, 20, 400, 60);
      if (patch.activityLevel !== undefined) updatePayload.activityLevel = patch.activityLevel;
      if (patch.dailyCalorieTarget !== undefined) updatePayload.dailyCalorieTarget = clampNumber(patch.dailyCalorieTarget, 800, 6000, 1850);
      if (patch.dailyWaterGlassesTarget !== undefined) updatePayload.dailyWaterGlassesTarget = clampNumber(patch.dailyWaterGlassesTarget, 1, 25, 8);
      if (patch.dietPreference !== undefined) updatePayload.dietPreference = sanitizeString(patch.dietPreference, 80);

      try {
        await updateDoc(doc(db, "users", uid), updatePayload);
        setCurrentUser((prev) => (prev ? { ...prev, ...patch } : prev));
        notify("Profile settings saved.");
      } catch (err) {
        showWriteError(err, "Could not update profile.");
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }
    },
    [requireSignedIn, currentUser, notify, showWriteError]
  );

  const updateUserRole = useCallback(
    async (userId: string, role: UserRole) => {
      if (currentUser?.role !== "admin") {
        notify("Administrator permission required.", "error");
        return;
      }
      try {
        await updateDoc(doc(db, "users", userId), {
          role,
          updatedAt: serverTimestamp(),
        });
        setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
        if (currentUser.id === userId) {
          setCurrentUser((prev) => (prev ? { ...prev, role } : prev));
        }
        notify("User role updated.");
      } catch (err) {
        showWriteError(err, "Could not update user role.");
        handleFirestoreError(err, OperationType.UPDATE, `users/${userId}`);
      }
    },
    [currentUser, notify, showWriteError]
  );

  const addFoodItem = useCallback(
    async (food: Omit<FoodItem, "id">) => {
      const uid = requireSignedIn();
      if (!uid || currentUser?.role !== "admin") {
        notify("Only administrators can add items to the shared food database.", "error");
        return;
      }
      const id = safeDocId("food");
      const safeFood: FoodItem = {
        ...food,
        id,
        name: sanitizeString(food.name, 120, "Food Item"),
        category: sanitizeString(food.category, 60, "Rice & Traditional Meals") as FoodCategory,
        servingSize: sanitizeString(food.servingSize, 80, "1 serving"),
        servingGrams: clampNumber(food.servingGrams, 1, 5000, 100),
        calories: clampNumber(food.calories, 0, 10000, 0),
        protein: clampNumber(food.protein, 0, 500, 0),
        carbs: clampNumber(food.carbs, 0, 1000, 0),
        fat: clampNumber(food.fat, 0, 500, 0),
        fiber: clampNumber(food.fiber, 0, 300, 0),
        tags: (food.tags ?? []).slice(0, 10).map((t) => sanitizeString(t, 40)),
        sourceLabel: sanitizeString(food.sourceLabel, 100, "Estimated · Admin Entry"),
      };
      const payload: Record<string, unknown> = {
        name: safeFood.name,
        category: safeFood.category,
        servingSize: safeFood.servingSize,
        servingGrams: safeFood.servingGrams,
        calories: safeFood.calories,
        protein: safeFood.protein,
        carbs: safeFood.carbs,
        fat: safeFood.fat,
        fiber: safeFood.fiber,
        tags: safeFood.tags,
        sourceLabel: safeFood.sourceLabel,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (food.localName) payload.localName = sanitizeString(food.localName, 120);
      if (typeof food.sodiumMg === "number") payload.sodiumMg = clampNumber(food.sodiumMg, 0, 20000, 0);
      if (food.glycemicHint) payload.glycemicHint = food.glycemicHint;

      try {
        await setDoc(doc(db, "foods", id), payload);
        setCustomFoods((prev) => [safeFood, ...prev]);
        notify(`Added "${safeFood.name}" to database.`);
      } catch (err) {
        showWriteError(err, "Could not add food item.");
        handleFirestoreError(err, OperationType.CREATE, `foods/${id}`);
      }
    },
    [requireSignedIn, currentUser, notify, showWriteError]
  );

  const updateFoodItem = useCallback(
    async (food: FoodItem) => {
      if (currentUser?.role !== "admin") {
        notify("Only administrators can edit shared foods.", "error");
        return;
      }
      const isCustom = customFoods.some((f) => f.id === food.id);
      if (!isCustom) {
        notify("Built-in baseline foods are read-only. Add a custom entry instead.", "info");
        return;
      }
      try {
        await updateDoc(doc(db, "foods", food.id), {
          name: sanitizeString(food.name, 120),
          category: sanitizeString(food.category, 60),
          servingSize: sanitizeString(food.servingSize, 80),
          servingGrams: clampNumber(food.servingGrams, 1, 5000, 100),
          calories: clampNumber(food.calories, 0, 10000, 0),
          protein: clampNumber(food.protein, 0, 500, 0),
          carbs: clampNumber(food.carbs, 0, 1000, 0),
          fat: clampNumber(food.fat, 0, 500, 0),
          fiber: clampNumber(food.fiber, 0, 300, 0),
          tags: (food.tags ?? []).slice(0, 10),
          sourceLabel: sanitizeString(food.sourceLabel, 100),
          updatedAt: serverTimestamp(),
        });
        setCustomFoods((prev) => prev.map((f) => (f.id === food.id ? food : f)));
        notify(`Updated "${food.name}".`);
      } catch (err) {
        showWriteError(err, "Could not update food item.");
        handleFirestoreError(err, OperationType.UPDATE, `foods/${food.id}`);
      }
    },
    [currentUser, customFoods, notify, showWriteError]
  );

  const deleteFoodItem = useCallback(
    async (id: string) => {
      if (currentUser?.role !== "admin") {
        notify("Only administrators can remove shared foods.", "error");
        return;
      }
      const isCustom = customFoods.some((f) => f.id === id);
      if (!isCustom) {
        notify("Built-in baseline foods cannot be deleted.", "info");
        return;
      }
      try {
        await deleteDoc(doc(db, "foods", id));
        setCustomFoods((prev) => prev.filter((f) => f.id !== id));
        notify("Food removed from database.", "info");
      } catch (err) {
        showWriteError(err, "Could not delete food item.");
        handleFirestoreError(err, OperationType.DELETE, `foods/${id}`);
      }
    },
    [currentUser, customFoods, notify, showWriteError]
  );

  const addDiaryEntry = useCallback(
    async (entry: Omit<DiaryEntry, "id">) => {
      const uid = requireSignedIn();
      if (!uid) return;
      const id = safeDocId("diary");
      const safeDate = sanitizeDateISO(entry.date, todayISO);
      const safeEntry: DiaryEntry = {
        ...entry,
        id,
        date: safeDate,
        name: sanitizeString(entry.name, 120, "Meal"),
        servingLabel: sanitizeString(entry.servingLabel, 80, "1 serving"),
        servings: clampNumber(entry.servings, 0.05, 50, 1),
        calories: clampNumber(entry.calories, 0, 10000, 0),
        protein: clampNumber(entry.protein, 0, 1000, 0),
        carbs: clampNumber(entry.carbs, 0, 2000, 0),
        fat: clampNumber(entry.fat, 0, 1000, 0),
        fiber: clampNumber(entry.fiber, 0, 500, 0),
      };
      const payload: Record<string, unknown> = {
        ownerId: uid,
        date: safeEntry.date,
        slot: safeEntry.slot,
        name: safeEntry.name,
        servings: safeEntry.servings,
        servingLabel: safeEntry.servingLabel,
        calories: safeEntry.calories,
        protein: safeEntry.protein,
        carbs: safeEntry.carbs,
        fat: safeEntry.fat,
        fiber: safeEntry.fiber,
        createdAt: serverTimestamp(),
      };
      if (entry.foodId) payload.foodId = sanitizeString(entry.foodId, 128);

      try {
        await setDoc(doc(db, "users", uid, "diary", id), payload);
        setDiary((prev) => [...prev, safeEntry]);
        notify(`Logged ${safeEntry.name} to ${safeEntry.slot}.`);
      } catch (err) {
        showWriteError(err, "Could not save diary entry.");
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/diary/${id}`);
      }
    },
    [requireSignedIn, todayISO, notify, showWriteError]
  );

  const removeDiaryEntry = useCallback(
    async (id: string) => {
      const uid = requireSignedIn();
      if (!uid) return;
      try {
        await deleteDoc(doc(db, "users", uid, "diary", id));
        setDiary((prev) => prev.filter((d) => d.id !== id));
        notify("Diary entry removed.", "info");
      } catch (err) {
        showWriteError(err, "Could not remove diary entry.");
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}/diary/${id}`);
      }
    },
    [requireSignedIn, notify, showWriteError]
  );

  const quickAddFoodToDiary = useCallback(
    async (food: FoodItem, servings = 1, slot: MealSlot = "Lunch", date = todayISO) => {
      const mult = Math.max(0.25, servings);
      await addDiaryEntry({
        date,
        slot,
        foodId: food.id,
        name: food.name,
        servings: mult,
        servingLabel: `${mult} × ${food.servingSize}`,
        calories: Math.round(food.calories * mult),
        protein: Number((food.protein * mult).toFixed(1)),
        carbs: Number((food.carbs * mult).toFixed(1)),
        fat: Number((food.fat * mult).toFixed(1)),
        fiber: Number((food.fiber * mult).toFixed(1)),
      });
    },
    [addDiaryEntry, todayISO]
  );

  const persistDailyLog = useCallback(
    async (date: string, waterGlasses: number, habits: DailyHabits) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      const safeDate = sanitizeDateISO(date, todayISO);
      const ref = doc(db, "users", uid, "dailyLogs", safeDate);
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, {
            waterGlasses: clampNumber(waterGlasses, 0, 25, 0),
            habits,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            ownerId: uid,
            date: safeDate,
            waterGlasses: clampNumber(waterGlasses, 0, 25, 0),
            habits,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        showWriteError(err, "Could not save daily log.");
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/dailyLogs/${safeDate}`);
      }
    },
    [todayISO, showWriteError]
  );

  const setWaterCount = useCallback(
    async (date: string, glasses: number) => {
      const uid = requireSignedIn();
      if (!uid) return;
      const clamped = clampNumber(glasses, 0, 25, 0);
      setWaterByDate((prev) => ({ ...prev, [date]: clamped }));
      const existingHabits = habitsByDate[date] ?? { ...DEFAULT_HABITS };
      if (waterDebounceTimers.current[date]) {
        window.clearTimeout(waterDebounceTimers.current[date]);
      }
      waterDebounceTimers.current[date] = window.setTimeout(() => {
        void persistDailyLog(date, clamped, existingHabits);
      }, 600);
    },
    [requireSignedIn, habitsByDate, persistDailyLog]
  );

  const toggleHabit = useCallback(
    async (date: string, key: keyof DailyHabits) => {
      const uid = requireSignedIn();
      if (!uid) return;
      const current = habitsByDate[date] ?? { ...DEFAULT_HABITS };
      const nextHabits: DailyHabits = { ...current, [key]: !current[key] };
      const currentWater = waterByDate[date] ?? 0;
      setHabitsByDate((prev) => ({ ...prev, [date]: nextHabits }));
      await persistDailyLog(date, currentWater, nextHabits);
    },
    [requireSignedIn, habitsByDate, waterByDate, persistDailyLog]
  );

  const addActivity = useCallback(
    async (entry: Omit<ActivityEntry, "id">) => {
      const uid = requireSignedIn();
      if (!uid) return;
      const id = safeDocId("act");
      const safeEntry: ActivityEntry = {
        id,
        date: sanitizeDateISO(entry.date, todayISO),
        activity: sanitizeString(entry.activity, 100, "Activity"),
        minutes: clampNumber(entry.minutes, 1, 1440, 30),
        caloriesBurned: clampNumber(entry.caloriesBurned, 0, 10000, 0),
      };
      try {
        await setDoc(doc(db, "users", uid, "activities", id), {
          ownerId: uid,
          date: safeEntry.date,
          activity: safeEntry.activity,
          minutes: safeEntry.minutes,
          caloriesBurned: safeEntry.caloriesBurned,
          createdAt: serverTimestamp(),
        });
        setActivities((prev) => [safeEntry, ...prev]);
        notify(`Logged ${safeEntry.minutes} min of ${safeEntry.activity}.`);
      } catch (err) {
        showWriteError(err, "Could not save activity.");
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/activities/${id}`);
      }
    },
    [requireSignedIn, todayISO, notify, showWriteError]
  );

  const removeActivity = useCallback(
    async (id: string) => {
      const uid = requireSignedIn();
      if (!uid) return;
      try {
        await deleteDoc(doc(db, "users", uid, "activities", id));
        setActivities((prev) => prev.filter((a) => a.id !== id));
      } catch (err) {
        showWriteError(err, "Could not remove activity.");
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}/activities/${id}`);
      }
    },
    [requireSignedIn, showWriteError]
  );

  const addWeightEntry = useCallback(
    async (entry: WeightEntry) => {
      const uid = requireSignedIn();
      if (!uid) return;
      const safeDate = sanitizeDateISO(entry.date, todayISO);
      const safeWeight = clampNumber(entry.weightKg, 20, 400, 65);
      const safeNote = entry.note ? sanitizeString(entry.note, 200) : undefined;
      const ref = doc(db, "users", uid, "weights", safeDate);
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const patch: Record<string, unknown> = {
            weightKg: safeWeight,
            updatedAt: serverTimestamp(),
          };
          if (safeNote !== undefined) patch.note = safeNote;
          await updateDoc(ref, patch);
        } else {
          const payload: Record<string, unknown> = {
            ownerId: uid,
            date: safeDate,
            weightKg: safeWeight,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (safeNote !== undefined) payload.note = safeNote;
          await setDoc(ref, payload);
        }
        await updateDoc(doc(db, "users", uid), {
          weightKg: safeWeight,
          updatedAt: serverTimestamp(),
        });
        setWeights((prev) =>
          [...prev.filter((w) => w.date !== safeDate), { date: safeDate, weightKg: safeWeight, note: safeNote }].sort(
            (a, b) => a.date.localeCompare(b.date)
          )
        );
        setCurrentUser((prev) => (prev ? { ...prev, weightKg: safeWeight } : prev));
        notify(`Recorded weight: ${safeWeight} kg.`);
      } catch (err) {
        showWriteError(err, "Could not save weight entry.");
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/weights/${safeDate}`);
      }
    },
    [requireSignedIn, todayISO, notify, showWriteError]
  );

  const addPCOSLog = useCallback(
    async (entry: Omit<PCOSLogEntry, "id">) => {
      const uid = requireSignedIn();
      if (!uid) return;
      const id = safeDocId("pcos");
      const safeDate = sanitizeDateISO(entry.date, todayISO);
      const safeSymptoms = (entry.symptoms ?? []).slice(0, 15).map((s) => sanitizeString(s, 50));
      const safeNotes = sanitizeString(entry.notes, 600);
      const safeEnergy = clampNumber(entry.energyLevel, 1, 5, 3) as PCOSLogEntry["energyLevel"];
      const payload: Record<string, unknown> = {
        ownerId: uid,
        date: safeDate,
        periodStatus: entry.periodStatus,
        symptoms: safeSymptoms,
        energyLevel: safeEnergy,
        mood: entry.mood,
        notes: safeNotes,
        createdAt: serverTimestamp(),
      };
      if (typeof entry.cycleDay === "number" && Number.isFinite(entry.cycleDay)) {
        payload.cycleDay = clampNumber(entry.cycleDay, 1, 120, 1);
      }
      try {
        await setDoc(doc(db, "users", uid, "pcosLogs", id), payload);
        const created: PCOSLogEntry = {
          id,
          date: safeDate,
          cycleDay: payload.cycleDay as number | undefined,
          periodStatus: entry.periodStatus,
          symptoms: safeSymptoms,
          energyLevel: safeEnergy,
          mood: entry.mood,
          notes: safeNotes,
        };
        setPcosLogs((prev) => [created, ...prev].sort((a, b) => b.date.localeCompare(a.date)));
        notify("Symptom & cycle log saved.");
      } catch (err) {
        showWriteError(err, "Could not save PCOS log.");
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/pcosLogs/${id}`);
      }
    },
    [requireSignedIn, todayISO, notify, showWriteError]
  );

  const deletePCOSLog = useCallback(
    async (id: string) => {
      const uid = requireSignedIn();
      if (!uid) return;
      try {
        await deleteDoc(doc(db, "users", uid, "pcosLogs", id));
        setPcosLogs((prev) => prev.filter((l) => l.id !== id));
      } catch (err) {
        showWriteError(err, "Could not delete PCOS log.");
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}/pcosLogs/${id}`);
      }
    },
    [requireSignedIn, showWriteError]
  );

  const saveMealPlan = useCallback(
    async (plan: SavedMealPlan) => {
      const uid = requireSignedIn();
      if (!uid) return;
      const id = safeDocId("plan");
      const safeDays = (plan.days ?? []).slice(0, 7);
      if (safeDays.length === 0) {
        notify("Meal plan has no days to save.", "error");
        return;
      }
      const safePlan: SavedMealPlan = {
        ...plan,
        id,
        title: sanitizeString(plan.title, 140, "Saved Meal Plan"),
        summary: sanitizeString(plan.summary, 600),
        goal: sanitizeString(plan.goal, 80, "Balanced Wellness"),
        dietType: sanitizeString(plan.dietType, 80, "Balanced"),
        duration: plan.duration === "weekly" ? "weekly" : "daily",
        targetCalories: clampNumber(plan.targetCalories, 800, 6000, 1800),
        days: safeDays,
        hydrationNote: sanitizeString(plan.hydrationNote, 300),
        createdAt: sanitizeDateISO(plan.createdAt, todayISO),
      };
      try {
        await setDoc(doc(db, "users", uid, "mealPlans", id), {
          ownerId: uid,
          title: safePlan.title,
          summary: safePlan.summary,
          goal: safePlan.goal,
          dietType: safePlan.dietType,
          duration: safePlan.duration,
          targetCalories: safePlan.targetCalories,
          days: safePlan.days,
          hydrationNote: safePlan.hydrationNote,
          source: safePlan.source,
          createdDate: safePlan.createdAt,
          createdAt: serverTimestamp(),
        });
        setSavedMealPlans((prev) => [safePlan, ...prev]);
        notify("Meal plan saved to your dashboard.");
      } catch (err) {
        showWriteError(err, "Could not save meal plan.");
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/mealPlans/${id}`);
      }
    },
    [requireSignedIn, todayISO, notify, showWriteError]
  );

  const deleteMealPlan = useCallback(
    async (id: string) => {
      const uid = requireSignedIn();
      if (!uid) return;
      try {
        await deleteDoc(doc(db, "users", uid, "mealPlans", id));
        setSavedMealPlans((prev) => prev.filter((p) => p.id !== id));
      } catch (err) {
        showWriteError(err, "Could not delete meal plan.");
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}/mealPlans/${id}`);
      }
    },
    [requireSignedIn, showWriteError]
  );

  const addPatient = useCallback(
    async (patient: Omit<PatientRecord, "id">) => {
      const uid = requireSignedIn();
      if (!uid) return;
      const id = safeDocId("pat");
      const safeRecord: PatientRecord = {
        ...patient,
        id,
        name: sanitizeString(patient.name, 100, "Patient"),
        age: clampNumber(patient.age, 1, 120, 30),
        heightCm: clampNumber(patient.heightCm, 50, 260, 165),
        weightKg: clampNumber(patient.weightKg, 5, 400, 65),
        primaryFocus: sanitizeString(patient.primaryFocus, 120, "Wellness"),
        calorieTarget: clampNumber(patient.calorieTarget, 600, 6000, 1800),
        proteinTargetG: clampNumber(patient.proteinTargetG, 10, 400, 80),
        dietaryNotes: sanitizeString(patient.dietaryNotes, 800),
        lastVisit: sanitizeDateISO(patient.lastVisit, todayISO),
      };
      try {
        await setDoc(doc(db, "users", uid, "patients", id), {
          ownerId: uid,
          ...safeRecord,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setPatients((prev) => [safeRecord, ...prev]);
        notify(`Added patient record for ${safeRecord.name}.`);
      } catch (err) {
        showWriteError(err, "Could not add patient record.");
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/patients/${id}`);
      }
    },
    [requireSignedIn, todayISO, notify, showWriteError]
  );

  const updatePatient = useCallback(
    async (patient: PatientRecord) => {
      const uid = requireSignedIn();
      if (!uid) return;
      try {
        await updateDoc(doc(db, "users", uid, "patients", patient.id), {
          name: sanitizeString(patient.name, 100),
          age: clampNumber(patient.age, 1, 120, 30),
          sex: patient.sex,
          heightCm: clampNumber(patient.heightCm, 50, 260, 165),
          weightKg: clampNumber(patient.weightKg, 5, 400, 65),
          primaryFocus: sanitizeString(patient.primaryFocus, 120),
          activityLevel: patient.activityLevel,
          calorieTarget: clampNumber(patient.calorieTarget, 600, 6000, 1800),
          proteinTargetG: clampNumber(patient.proteinTargetG, 10, 400, 80),
          dietaryNotes: sanitizeString(patient.dietaryNotes, 800),
          lastVisit: sanitizeDateISO(patient.lastVisit, todayISO),
          status: patient.status,
          updatedAt: serverTimestamp(),
        });
        setPatients((prev) => prev.map((p) => (p.id === patient.id ? patient : p)));
        notify(`Updated record for ${patient.name}.`);
      } catch (err) {
        showWriteError(err, "Could not update patient record.");
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/patients/${patient.id}`);
      }
    },
    [requireSignedIn, todayISO, notify, showWriteError]
  );

  const deletePatient = useCallback(
    async (id: string) => {
      const uid = requireSignedIn();
      if (!uid) return;
      try {
        await deleteDoc(doc(db, "users", uid, "patients", id));
        setPatients((prev) => prev.filter((p) => p.id !== id));
        notify("Patient record removed.", "info");
      } catch (err) {
        showWriteError(err, "Could not delete patient record.");
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}/patients/${id}`);
      }
    },
    [requireSignedIn, notify, showWriteError]
  );

  const addArticle = useCallback(
    async (article: Omit<EducationalArticle, "id">) => {
      const uid = requireSignedIn();
      if (!uid || currentUser?.role !== "admin") {
        notify("Only administrators can publish educational resources.", "error");
        return;
      }
      const id = safeDocId("art");
      const safeArticle: EducationalArticle = {
        id,
        title: sanitizeString(article.title, 160, "Nutrition Guide"),
        category: sanitizeString(article.category, 60, "Everyday Nutrition"),
        readTime: sanitizeString(article.readTime, 30, "4 min read"),
        summary: sanitizeString(article.summary, 600, "Evidence-based nutrition overview."),
        publishedDate: sanitizeDateISO(article.publishedDate, todayISO),
        audience: sanitizeString(article.audience, 60, "All Users"),
      };
      try {
        await setDoc(doc(db, "articles", id), {
          title: safeArticle.title,
          category: safeArticle.category,
          readTime: safeArticle.readTime,
          summary: safeArticle.summary,
          publishedDate: safeArticle.publishedDate,
          audience: safeArticle.audience,
          createdBy: uid,
          createdAt: serverTimestamp(),
        });
        setCustomArticles((prev) => [safeArticle, ...prev]);
        notify("Educational resource published.");
      } catch (err) {
        showWriteError(err, "Could not publish article.");
        handleFirestoreError(err, OperationType.CREATE, `articles/${id}`);
      }
    },
    [requireSignedIn, currentUser, todayISO, notify, showWriteError]
  );

  const deleteArticle = useCallback(
    async (id: string) => {
      if (currentUser?.role !== "admin") {
        notify("Only administrators can remove articles.", "error");
        return;
      }
      const isCustom = customArticles.some((a) => a.id === id);
      if (!isCustom) {
        notify("Built-in baseline guides cannot be deleted.", "info");
        return;
      }
      try {
        await deleteDoc(doc(db, "articles", id));
        setCustomArticles((prev) => prev.filter((a) => a.id !== id));
        notify("Article removed.", "info");
      } catch (err) {
        showWriteError(err, "Could not delete article.");
        handleFirestoreError(err, OperationType.DELETE, `articles/${id}`);
      }
    },
    [currentUser, customArticles, notify, showWriteError]
  );

  const submitContact = useCallback(
    async (msg: Omit<ContactSubmission, "id" | "createdAt" | "status">) => {
      const uid = auth.currentUser?.uid;
      if (!uid) {
        notify("Please sign in with Google before submitting a message.", "info");
        return false;
      }
      const id = safeDocId("contact");
      const safeSub: ContactSubmission = {
        id,
        ownerId: uid,
        name: sanitizeString(msg.name, 100),
        email: sanitizeString(msg.email, 160),
        topic: sanitizeString(msg.topic, 80, "General Nutrition Inquiry"),
        message: sanitizeString(msg.message, 2000),
        createdAt: todayISO,
        status: "New",
      };
      try {
        await setDoc(doc(db, "contacts", id), {
          ownerId: uid,
          name: safeSub.name,
          email: safeSub.email,
          topic: safeSub.topic,
          message: safeSub.message,
          createdDate: todayISO,
          status: "New",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        if (currentUser?.role === "admin") {
          setContacts((prev) => [safeSub, ...prev]);
        }
        notify("Your message has been sent. Thank you for reaching out!");
        return true;
      } catch (err) {
        showWriteError(err, "Could not send message.");
        handleFirestoreError(err, OperationType.CREATE, `contacts/${id}`);
      }
    },
    [todayISO, currentUser, notify, showWriteError]
  );

  const markContactReviewed = useCallback(
    async (id: string) => {
      if (currentUser?.role !== "admin") return;
      try {
        await updateDoc(doc(db, "contacts", id), {
          status: "Reviewed",
          updatedAt: serverTimestamp(),
        });
        setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, status: "Reviewed" } : c)));
      } catch (err) {
        showWriteError(err, "Could not update inquiry status.");
        handleFirestoreError(err, OperationType.UPDATE, `contacts/${id}`);
      }
    },
    [currentUser, showWriteError]
  );

  return (
    <AppContext.Provider
      value={{
        activePage,
        navigate,
        authReady,
        authLoading,
        dataLoading,
        needsEmailVerification,
        firebaseUser,
        currentUser,
        users,
        foods,
        diary,
        waterByDate,
        habitsByDate,
        activities,
        weights,
        pcosLogs,
        savedMealPlans,
        patients,
        articles,
        contacts,
        toasts,
        todayISO,
        notify,
        dismissToast,
        loginWithGoogle,
        loginWithEmail,
        signupWithEmail,
        resetPassword,
        resendVerificationEmail,
        refreshVerification,
        logout,
        selectFocusRole,
        updateProfile,
        updateUserRole,
        addFoodItem,
        updateFoodItem,
        deleteFoodItem,
        addDiaryEntry,
        removeDiaryEntry,
        quickAddFoodToDiary,
        setWaterCount,
        toggleHabit,
        addActivity,
        removeActivity,
        addWeightEntry,
        addPCOSLog,
        deletePCOSLog,
        saveMealPlan,
        deleteMealPlan,
        addPatient,
        updatePatient,
        deletePatient,
        addArticle,
        deleteArticle,
        submitContact,
        markContactReviewed,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
