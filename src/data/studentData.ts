export interface ExchangeGroup {
  group: string;
  carbsG: number;
  proteinG: number;
  fatG: number;
  calories: number;
  examples: string[];
}

export const FOOD_EXCHANGE_LISTS: ExchangeGroup[] = [
  {
    group: "Starch / Grains",
    carbsG: 15,
    proteinG: 3,
    fatG: 1,
    calories: 80,
    examples: [
      "1 small thin chapati (28–30 g)",
      "1/3 cup cooked basmati/brown rice",
      "1/2 cup cooked oats or dalia",
      "1 slice whole wheat bread",
      "1/2 cup boiled chickpeas or lentils (counts as 1 starch + lean protein)",
    ],
  },
  {
    group: "Fruit",
    carbsG: 15,
    proteinG: 0,
    fatG: 0,
    calories: 60,
    examples: [
      "1 small apple or 1/2 large apple",
      "1/2 medium banana",
      "1 medium guava (amrood)",
      "1/2 cup fresh mango slices",
      "1/2 cup pomegranate seeds",
      "2 small dates",
    ],
  },
  {
    group: "Non-Starchy Vegetables",
    carbsG: 5,
    proteinG: 2,
    fatG: 0,
    calories: 25,
    examples: [
      "1 cup raw leafy greens, cucumber, tomato",
      "1/2 cup cooked spinach (palak), bhindi, cauliflower, tinda, zucchini",
      "1/2 cup cooked carrots or green beans",
    ],
  },
  {
    group: "Milk (Skim / Low-Fat)",
    carbsG: 12,
    proteinG: 8,
    fatG: 2,
    calories: 100,
    examples: [
      "1 cup (240 ml) low-fat milk",
      "3/4 to 1 cup plain low-fat dahi (yogurt)",
      "(Whole milk adds ~6 g extra fat = ~150 kcal)",
    ],
  },
  {
    group: "Lean Meat / Protein",
    carbsG: 0,
    proteinG: 7,
    fatG: 3,
    calories: 55,
    examples: [
      "30 g (1 oz) cooked skinless chicken breast or tikka",
      "30 g grilled fish (rohu, salmon, cod)",
      "2 egg whites (or 1 whole egg = medium-fat, ~75 kcal)",
      "30 g low-fat cottage cheese (paneer)",
    ],
  },
  {
    group: "Healthy Fats",
    carbsG: 0,
    proteinG: 0,
    fatG: 5,
    calories: 45,
    examples: [
      "1 tsp olive, canola, or mustard oil",
      "6 whole almonds",
      "2 walnut halves",
      "1 tbsp chia/flaxseeds (~2 g fiber bonus)",
      "1/6 medium avocado",
    ],
  },
];

export const NCP_STEPS = [
  {
    step: "1. Nutrition Assessment",
    description: "Collect and verify systematic ABCD data to identify nutrition-related problems.",
    details: [
      "Anthropometric: Height, weight, BMI, waist circumference, weight history.",
      "Biochemical: HbA1c, fasting glucose, lipid panel, CBC/ferritin, eGFR, TSH, vitamin D.",
      "Clinical: Physical signs, blood pressure, GI symptoms, medications, medical history.",
      "Dietary: 24-hour recall, Food Frequency Questionnaire (FFQ), meal patterns, food access.",
    ],
  },
  {
    step: "2. Nutrition Diagnosis (PES)",
    description: "Label a specific nutrition problem the dietitian can responsibly address using a PES statement.",
    details: [
      "P — Problem (Diagnostic label from standardized terminology, e.g., Excessive carbohydrate intake).",
      "E — Etiology (Root cause linking to the problem, e.g., related to frequent sugary beverages and refined grains).",
      "S — Signs/Symptoms (Objective evidence, e.g., as evidenced by 24-hr recall showing 320 g/day carbs and HbA1c of 7.8%).",
    ],
  },
  {
    step: "3. Nutrition Intervention",
    description: "Plan and implement realistic, evidence-based actions targeting the root cause (etiology).",
    details: [
      "Food/nutrient delivery (meal timing, portion swaps, calorie/macro goals).",
      "Nutrition education (label reading, food exchanges, plate method).",
      "Nutrition counseling (motivational interviewing, SMART goals).",
      "Coordination of care (referrals to physician, endocrinologist, or psychologist).",
    ],
  },
  {
    step: "4. Monitoring & Evaluation",
    description: "Measure progress against defined indicators and adjust the plan collaboratively.",
    details: [
      "Compare follow-up food diaries, weight trend, symptoms, and lab markers against baseline goals.",
      "Document whether goals are met, partially met, or require revised intervention.",
    ],
  },
];

export interface StudentCaseStudy {
  id: string;
  title: string;
  level: "Beginner" | "Intermediate" | "Clinical";
  scenario: string;
  anthropometrics: string;
  labs: string;
  dietRecall: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  samplePES: string;
}

export const STUDENT_CASE_STUDIES: StudentCaseStudy[] = [
  {
    id: "cs-t2dm",
    title: "Case 1: Newly Identified Elevated HbA1c",
    level: "Intermediate",
    scenario: "A 46-year-old male office worker presents for lifestyle counseling following a routine checkup showing newly elevated blood glucose.",
    anthropometrics: "Height: 172 cm · Weight: 88 kg · BMI: 29.7 kg/m² · Waist: 102 cm",
    labs: "HbA1c: 7.4% · Fasting Glucose: 146 mg/dL · LDL: 142 mg/dL",
    dietRecall: "Breakfast: 2 parathas + sweet chai. Lunch: 2 bakery naans + chicken karahi. Evening: biscuits + soda. Dinner: 2 cups white rice + daal.",
    question: "Which PES statement is best written according to Nutrition Care Process standards?",
    options: [
      "Type 2 diabetes related to eating too much rice as evidenced by HbA1c 7.4%.",
      "Excessive carbohydrate intake related to frequent refined grain and sweetened beverage consumption as evidenced by 24-hr recall and HbA1c of 7.4%.",
      "Weight loss needed related to sedentary job as evidenced by office work.",
      "Poor diet related to laziness as evidenced by drinking soda every evening.",
    ],
    correctIndex: 1,
    explanation: "Never use a medical diagnosis (Type 2 diabetes) as the Problem (P), and always avoid judgmental wording. Option 2 clearly states a nutrition problem, a modifiable etiology, and objective signs/symptoms.",
    samplePES: "Excessive carbohydrate intake (P) related to frequent refined grain and sweetened beverage consumption (E) as evidenced by 24-hr recall of 2 naans, sweet chai, biscuits/soda, and HbA1c of 7.4% (S).",
  },
  {
    id: "cs-anemia",
    title: "Case 2: Persistent Fatigue in University Student",
    level: "Beginner",
    scenario: "A 20-year-old female nutrition student reports fatigue, pale conjunctiva, and lightheadedness during afternoon lectures.",
    anthropometrics: "Height: 160 cm · Weight: 51 kg · BMI: 19.9 kg/m²",
    labs: "Hemoglobin: 9.8 g/dL · Ferritin: 11 ng/mL (Low) · MCV: 74 fL (Microcytic)",
    dietRecall: "Skips breakfast frequently. Drinks strong milk chai immediately with lunch (daal/roti) and eats minimal meat or vitamin C fruits.",
    question: "Which dietary counseling adjustment directly improves non-heme iron absorption?",
    options: [
      "Drink two extra cups of chai immediately after meals.",
      "Pair lentils and spinach with vitamin C sources (lemon, guava) and separate tea by 60–90 minutes.",
      "Replace all vegetables with plain white rice.",
      "Avoid all foods containing vitamin C.",
    ],
    correctIndex: 1,
    explanation: "Vitamin C reduces ferric (Fe³⁺) to more absorbable ferrous (Fe²⁺) iron. Polyphenols/tannins in tea strongly inhibit non-heme iron absorption when consumed with meals. Physician follow-up for iron therapy is also appropriate.",
    samplePES: "Inadequate iron intake (P) related to skipped meals, low consumption of iron/vitamin C-rich foods, and tea consumed with meals (E) as evidenced by dietary recall, hemoglobin 9.8 g/dL, and ferritin 11 ng/mL (S).",
  },
  {
    id: "cs-pcos",
    title: "Case 3: Irregular Cycles & Afternoon Cravings",
    level: "Clinical",
    scenario: "A 25-year-old woman with physician-diagnosed PCOS experiences irregular cycles, intense evening sugar cravings, and low energy after carb-heavy lunches.",
    anthropometrics: "Height: 158 cm · Weight: 69 kg · BMI: 27.6 kg/m²",
    labs: "Fasting Insulin: Elevated · Fasting Glucose: 94 mg/dL · Vitamin D: 16 ng/mL (Low)",
    dietRecall: "Often has only sweet chai for breakfast, white rice/potatoes for lunch, then late-night biscuits.",
    question: "Which initial meal-structuring intervention aligns best with evidence-based PCOS nutrition?",
    options: [
      "Prescribe an 800 kcal/day liquid crash diet for 4 weeks.",
      "Introduce a protein- and fiber-anchored breakfast and pair moderate whole-grain carbs with protein and vegetables at lunch.",
      "Eliminate all vegetables, fruits, and lentils permanently.",
      "Advise stopping all physical activity until cycles normalize.",
    ],
    correctIndex: 1,
    explanation: "Skipping breakfast followed by refined carb meals exaggerates glucose-insulin swings and evening cravings. Protein/fiber-balanced meals improve satiety and glycemic stability without unsafe restriction.",
    samplePES: "Inconsistent meal pattern with low protein and fiber intake (P) related to food habits and lack of balanced meal planning (E) as evidenced by skipping breakfast, carb-only lunches, and reported evening cravings (S).",
  },
];

export const RDA_REFERENCE = [
  { nutrient: "Protein (General Adult)", adultMale: "0.8 g/kg (56 g+)", adultFemale: "0.8 g/kg (46 g+)", keySources: "Eggs, chicken, fish, daal, chana, dahi" },
  { nutrient: "Dietary Fiber", adultMale: "38 g/day", adultFemale: "25 g/day", keySources: "Whole wheat, lentils, oats, guava, veggies" },
  { nutrient: "Iron", adultMale: "8 mg/day", adultFemale: "18 mg/day (19–50y)", keySources: "Meat, kala chana, spinach, lentils + Vit C" },
  { nutrient: "Calcium", adultMale: "1,000 mg/day", adultFemale: "1,000 mg/day", keySources: "Milk, plain dahi, fortified foods, greens" },
  { nutrient: "Vitamin D", adultMale: "600 IU (15 mcg)", adultFemale: "600 IU (15 mcg)", keySources: "Sunlight, fatty fish, egg yolk, fortified milk" },
  { nutrient: "Vitamin B12", adultMale: "2.4 mcg/day", adultFemale: "2.4 mcg/day", keySources: "Meat, fish, eggs, milk, yogurt" },
  { nutrient: "Folate (B9)", adultMale: "400 mcg DFE", adultFemale: "400 mcg DFE (600 preg.)", keySources: "Spinach, lentils, chickpeas, citrus" },
  { nutrient: "Sodium (Upper Limit)", adultMale: "< 2,300 mg/day", adultFemale: "< 2,300 mg/day", keySources: "Limit pickles, processed snacks, excess salt" },
  { nutrient: "Potassium (AI)", adultMale: "3,400 mg/day", adultFemale: "2,600 mg/day", keySources: "Banana, lentils, yogurt, spinach, potato" },
];

export const FUNCTIONAL_FOODS = [
  {
    name: "Flaxseed (Alsi)",
    compounds: "ALA Omega-3, lignans, soluble & insoluble fiber",
    benefits: "Supports digestive regularity, healthy lipid profile, and steady post-meal fullness.",
    usage: "1 tbsp freshly ground mixed into dahi, oats, or roti dough.",
  },
  {
    name: "Turmeric (Haldi)",
    compounds: "Curcuminoids (curcumin)",
    benefits: "Studied for antioxidant and mild anti-inflammatory properties when used regularly in cooking.",
    usage: "Combine with a pinch of black pepper (piperine) and healthy oil in curries or warm milk.",
  },
  {
    name: "Fenugreek Seeds (Methi Dana)",
    compounds: "Soluble galactomannan fiber, saponins",
    benefits: "Traditionally used in South Asian diets; fiber may modestly slow carbohydrate absorption.",
    usage: "Small amounts in sabzi/daal tempering; avoid excessive medicinal doses in pregnancy.",
  },
  {
    name: "Plain Fermented Yogurt (Dahi)",
    compounds: "Live lactic acid bacteria, bioactive peptides, calcium",
    benefits: "Supports gut microbiome diversity, protein intake, and bone mineral maintenance.",
    usage: "Unsweetened dahi as raita, breakfast bowl, or light namkeen lassi.",
  },
  {
    name: "Chia / Basil Seeds (Tukhmalanga)",
    compounds: "Mucilage soluble fiber, ALA omega-3",
    benefits: "Hydrating gel-forming fiber that promotes satiety and smooth bowel transit.",
    usage: "Soak 1 tbsp in water or milk for 15+ minutes before consuming.",
  },
  {
    name: "Cinnamon (Darchini)",
    compounds: "Polyphenols, cinnamaldehyde",
    benefits: "Warm spice studied as a culinary flavor enhancer that may gently complement glucose control.",
    usage: "Pinch on oats, green tea, or whole-grain dishes (prefer Ceylon cinnamon for frequent use).",
  },
];
