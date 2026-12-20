export interface DiseaseGuide {
  id: string;
  title: string;
  shortTitle: string;
  overview: string;
  nutritionConsiderations: string[];
  foodsToInclude: string[];
  foodsToLimit: string[];
  lifestyleAdvice: string[];
  sampleMeals: {
    breakfast: string;
    lunch: string;
    dinner: string;
    snack: string;
  };
  clinicalNote: string;
}

export const DISEASE_GUIDES: DiseaseGuide[] = [
  {
    id: "type-1-2-diabetes",
    title: "Type 1 & Type 2 Diabetes",
    shortTitle: "Diabetes (T1 & T2)",
    overview:
      "Diabetes affects how the body regulates blood glucose. While Type 1 requires exogenous insulin therapy matched to carbohydrate intake, Type 2 centers on improving insulin sensitivity through balanced meals, fiber intake, physical activity, and prescribed medical care.",
    nutritionConsiderations: [
      "Emphasize consistent carbohydrate quality and portion awareness rather than eliminating all carbs.",
      "Pair starches (such as roti or brown rice) with lean protein, non-starchy vegetables, and healthy fats to blunt glucose spikes.",
      "Target 25–35 g/day of dietary fiber from lentils, vegetables, oats, chia seeds, and whole fruits.",
      "In Type 1 diabetes, coordinate carbohydrate counting directly with your endocrinologist and registered dietitian.",
    ],
    foodsToInclude: [
      "Whole wheat or besan missi roti",
      "Moong/masoor daal, kala chana, rajma",
      "Grilled chicken, fish, eggs, tofu",
      "Non-starchy sabzi (bhindi, palak, tinda, cucumber)",
      "Plain dahi, guava, apple, berries",
      "Almonds, walnuts, flaxseeds, olive oil",
    ],
    foodsToLimit: [
      "Sweetened beverages, juices, sugary chai",
      "Refined flour items (naan, white bread, samosas)",
      "Traditional mithai, halwa, and sugary desserts",
      "Large portions of white rice without protein/salad",
      "Ultra-processed packaged snacks",
    ],
    lifestyleAdvice: [
      "Take a gentle 10–15 minute walk after main meals to support post-meal glucose clearance.",
      "Aim for 150 minutes/week of moderate aerobic exercise plus 2 days of strength training.",
      "Prioritize 7–8 hours of regular sleep and stress management.",
      "Never adjust prescribed diabetes medications without consulting your physician.",
    ],
    sampleMeals: {
      breakfast: "1 besan missi roti + 2-egg vegetable omelette + unsweetened green tea",
      lunch: "1 thin chapati + 1 cup kala chana masala + large kachumber salad + 1/2 cup raita",
      dinner: "140 g grilled fish or chicken tikka + roasted bhindi & cauliflower + side salad",
      snack: "1 small guava + 10 soaked almonds",
    },
    clinicalNote: "Medication dosing and carb-to-insulin ratios must always be established with a qualified healthcare team.",
  },
  {
    id: "gestational-diabetes",
    title: "Gestational Diabetes (GDM)",
    shortTitle: "Gestational Diabetes",
    overview:
      "Gestational diabetes develops during pregnancy when placental hormones reduce insulin sensitivity. Thoughtful meal spacing, steady carbohydrate intake, and adequate pregnancy micronutrients help support both maternal and fetal health.",
    nutritionConsiderations: [
      "Distribute carbohydrates across 3 balanced meals and 2–3 small snacks to avoid fasting lows or post-meal spikes.",
      "Do NOT restrict calories severely during pregnancy; focus on nutrient density and steady weight gain per obstetric guidance.",
      "Include key pregnancy nutrients: folate, iron, calcium, iodine, vitamin D, and omega-3 fatty acids.",
      "Limit fruit juices and concentrated sweets, especially at breakfast when insulin resistance is typically highest.",
    ],
    foodsToInclude: [
      "Small whole-wheat roti or oats paired with eggs",
      "Lentils, chickpeas, pasteurized dahi, and milk",
      "Well-cooked lean poultry, low-mercury fish, spinach",
      "Low-GI fruits (apple, pear, guava) paired with nuts",
      "Plenty of water and hydrating vegetables",
    ],
    foodsToLimit: [
      "Sugary morning cereals, white toast, jam",
      "Soft drinks, sweetened lassi, and desserts",
      "Deep-fried snacks and high-sodium packaged foods",
      "Unpasteurized dairy or undercooked meats/eggs",
    ],
    lifestyleAdvice: [
      "Monitor blood glucose as prescribed by your OB/GYN.",
      "Walk gently for 15 minutes after meals when cleared by your provider.",
      "Attend every prenatal visit and meet with a registered prenatal dietitian.",
    ],
    sampleMeals: {
      breakfast: "2 boiled eggs + 1 thin whole wheat toast/chapati + sliced cucumber",
      lunch: "1 whole wheat chapati + 1 cup moong daal + grilled chicken strip + spinach salad",
      dinner: "1/2 cup cooked brown rice + chicken vegetable karahi (light oil) + plain raita",
      snack: "Plain dahi (1/2 cup) with 1 tbsp ground flaxseed and 1/2 apple",
    },
    clinicalNote: "Pregnancy nutrition plans always require direct oversight by your obstetrician and registered dietitian.",
  },
  {
    id: "hypertension",
    title: "Hypertension (High Blood Pressure)",
    shortTitle: "Hypertension",
    overview:
      "Elevated blood pressure increases long-term cardiovascular and kidney strain. Nutrition strategies such as the DASH eating pattern emphasize reducing excess sodium while increasing potassium, magnesium, calcium, and whole plant foods.",
    nutritionConsiderations: [
      "Aim to keep sodium below 2,000–2,300 mg/day (about 1 tsp salt total across the whole day, including cooking and packaged items).",
      "Season home-cooked Pakistani meals with cumin, turmeric, ginger, garlic, lemon, coriander, and black pepper instead of heavy salt or bouillon cubes.",
      "Increase potassium-rich foods (unless restricted for kidney disease): banana, spinach, yogurt, lentils, potatoes in moderation.",
      "Read food labels carefully for hidden sodium in biscuits, pickles (achaar), sauces, soups, and instant noodles.",
    ],
    foodsToInclude: [
      "Fresh vegetables (palak, cucumber, tomato, bell pepper)",
      "Fresh fruits (banana, guava, pomegranate, orange)",
      "Low-fat milk, plain dahi, unsalted nuts",
      "Whole grains (oats, brown rice, whole wheat roti)",
      "Lentils, beans, grilled skinless poultry, fish",
    ],
    foodsToLimit: [
      "Achaar (pickles), papad, chutneys high in salt",
      "Canned soups, instant noodles, soy sauce, ketchup",
      "Processed meats (nuggets, sausages, heavily salted kababs)",
      "Fast food, bakery puffs, and salted namkeen",
    ],
    lifestyleAdvice: [
      "Engage in regular brisk walking or cycling most days of the week.",
      "Practice deep breathing, sleep hygiene, and stress reduction.",
      "Check blood pressure regularly and continue prescribed medications.",
    ],
    sampleMeals: {
      breakfast: "Unsweetened rolled oats in low-fat milk + sliced banana + unsalted walnuts",
      lunch: "1 whole wheat chapati + low-sodium masoor daal + cucumber-lemon salad",
      dinner: "Herb-grilled fish + steamed broccoli & carrots + 1/2 cup brown rice",
      snack: "Unsalted roasted almonds + pomegranate arils",
    },
    clinicalNote: "If you also have kidney disease, confirm potassium targets with your clinician before increasing high-potassium foods.",
  },
  {
    id: "cardiovascular-diseases",
    title: "Cardiovascular Diseases (Heart Health)",
    shortTitle: "Cardiovascular",
    overview:
      "Heart-protective eating focuses on healthy blood lipids, reduced arterial inflammation, balanced blood pressure, and steady blood sugar through unsaturated fats, soluble fiber, and minimally processed whole foods.",
    nutritionConsiderations: [
      "Replace ghee, banaspati, and butter heavy cooking with moderate amounts of olive, canola, or mustard oil.",
      "Boost soluble fiber (oats, psyllium/isabgol, lentils, beans, apples) to help lower LDL cholesterol.",
      "Include omega-3 rich foods such as fatty fish, walnuts, chia seeds, and ground flaxseeds 2–3 times weekly.",
      "Eliminate industrial trans fats found in hydrogenated oils, bakery shortening, and reheated frying oil.",
    ],
    foodsToInclude: [
      "Oats, barley (jau), whole wheat, brown rice",
      "Lentils, chickpeas, kidney beans",
      "Fatty fish, skinless chicken, egg whites",
      "Walnuts, almonds, flaxseeds, chia seeds",
      "Leafy greens, tomatoes, berries, pomegranate",
    ],
    foodsToLimit: [
      "Banaspati ghee, heavy cream, buttered parathas",
      "Deep-fried street snacks (pakoras, samosas, puri)",
      "High-fat cuts of red meat, organ meats in excess",
      "Sugary pastries, rusks with shortening, sodas",
    ],
    lifestyleAdvice: [
      "Avoid smoking and secondhand smoke exposure.",
      "Aim for daily movement and consistent aerobic conditioning.",
      "Keep regular lipid panel and blood pressure follow-ups with your cardiologist.",
    ],
    sampleMeals: {
      breakfast: "Warm jau (barley) or oat porridge with ground flaxseed, apple, and walnuts",
      lunch: "1 thin chapati + rajma masala (cooked in 1 tsp olive oil) + leafy green salad",
      dinner: "Baked or grilled salmon/rohu with lemon + roasted cauliflower & spinach",
      snack: "Plain low-fat dahi with cucumber and mint",
    },
    clinicalNote: "Dietary therapy complements—and never replaces—prescribed cardiac medications or physician monitoring.",
  },
  {
    id: "anemia",
    title: "Iron-Deficiency & Nutritional Anemia",
    shortTitle: "Anemia",
    overview:
      "Anemia occurs when red blood cell count or hemoglobin drops below healthy levels, often linked to low iron, vitamin B12, or folate intake. Pairing iron-rich foods with vitamin C significantly enhances absorption.",
    nutritionConsiderations: [
      "Pair plant-based (non-heme) iron foods like spinach, lentils, and kala chana with vitamin C (lemon juice, tomatoes, guava, bell peppers).",
      "Keep tea (chai), coffee, and high-calcium dairy 60–90 minutes away from iron-rich meals, as tannins and calcium reduce iron absorption.",
      "Ensure adequate vitamin B12 (eggs, dairy, poultry, meat, fish) and folate (leafy greens, legumes).",
      "Confirm the exact type of anemia with blood tests (CBC, ferritin, B12) before taking iron supplements.",
    ],
    foodsToInclude: [
      "Lean red meat, chicken, liver (occasional), eggs",
      "Kala chana, lentils, rajma, soybeans",
      "Palak (spinach), methi, beetroot, dates in moderation",
      "Guava, citrus, lemon squeeze, tomatoes (Vitamin C)",
      "Fortified whole-grain cereals and pumpkin seeds",
    ],
    foodsToLimit: [
      "Drinking chai/coffee immediately with meals",
      "Relying solely on low-nutrient snacks instead of balanced iron sources",
      "Unmonitored self-prescribed iron pills (can be harmful if not deficient)",
    ],
    lifestyleAdvice: [
      "Squeeze fresh lemon directly over daal, chana, and sabzi before eating.",
      "Discuss persistent fatigue, dizziness, or heavy menstrual bleeding with a doctor.",
    ],
    sampleMeals: {
      breakfast: "2-egg spinach & tomato omelette + whole wheat toast + fresh guava (tea 1 hour later)",
      lunch: "1 whole wheat chapati + kala chana masala with fresh lemon + beetroot kachumber",
      dinner: "Lean chicken karahi + methi/palak sabzi + 1/2 cup brown rice",
      snack: "2 dates + handful of roasted chickpeas & pumpkin seeds",
    },
    clinicalNote: "Always diagnose anemia with laboratory testing under physician supervision; dietary changes alone may not resolve severe deficiency.",
  },
  {
    id: "chronic-kidney-disease",
    title: "Chronic Kidney Disease (CKD)",
    shortTitle: "Kidney Disease (CKD)",
    overview:
      "Chronic kidney disease reduces the kidneys' ability to filter waste products and balance fluids and electrolytes. Nutritional targets vary dramatically depending on CKD stage, lab values, and dialysis status.",
    nutritionConsiderations: [
      "Sodium restriction (<2,000 mg/day) is foundational across most CKD stages to protect blood pressure and limit fluid retention.",
      "Protein needs differ sharply: non-dialysis CKD often moderates protein, whereas dialysis increases protein needs.",
      "Potassium and phosphorus restrictions are individualized based ONLY on serum lab values—not everyone needs strict bans.",
      "Avoid salt substitutes containing potassium chloride unless explicitly approved by your nephrologist.",
    ],
    foodsToInclude: [
      "Lower-potassium veggies when advised (cabbage, cucumber, cauliflower, bell pepper)",
      "Lower-potassium fruits when advised (apple, grapes, berries)",
      "Home-cooked meals without commercial sauces or instant mixes",
      "Fresh herbs, lemon, garlic, ginger for flavor",
    ],
    foodsToLimit: [
      "High-sodium processed foods, pickles, packaged soups, fast food",
      "Dark colas and processed cheeses (high absorbable phosphate additives)",
      "Unmonitored herbal remedies or high-dose vitamin supplements",
      "Starfruit (toxic in CKD)",
    ],
    lifestyleAdvice: [
      "Track fluid targets strictly if advised by your nephrology team.",
      "Keep blood sugar and blood pressure well controlled.",
      "Work closely with a renal dietitian using your latest eGFR, potassium, and phosphorus labs.",
    ],
    sampleMeals: {
      breakfast: "Plain oats cooked with water + sliced apple (confirm milk/potassium limit with RD)",
      lunch: "Egg white & herb scramble + 1 plain chapati + sliced cucumber",
      dinner: "Portion-controlled grilled chicken + sautéed cabbage & cauliflower + white rice (per RD plan)",
      snack: "Fresh apple slices or unsalted rice cakes",
    },
    clinicalNote: "CKD nutrition is strictly individualized and MUST be supervised by a nephrologist and renal dietitian.",
  },
  {
    id: "fatty-liver-disease",
    title: "Fatty Liver Disease (MASLD / NAFLD)",
    shortTitle: "Fatty Liver",
    overview:
      "Metabolic dysfunction-associated steatotic liver disease involves excess fat accumulation in liver cells, often linked to insulin resistance, refined carbohydrates, sugary drinks, and sedentary routines.",
    nutritionConsiderations: [
      "Eliminate fructose-heavy sugary beverages, packaged juices, and excessive refined sugars.",
      "Follow a Mediterranean-style or balanced South Asian whole-food plate rich in vegetables, legumes, olive oil, and lean protein.",
      "Aim for gradual, sustainable weight management (even 5–10% reduction often meaningfully supports liver health if overweight).",
      "Support protein sufficiency so weight loss preserves muscle mass.",
    ],
    foodsToInclude: [
      "Leafy greens, broccoli, cauliflower, bhindi, gourd (lauki/tinda)",
      "Lentils, chickpeas, beans, oats, whole wheat",
      "Grilled fish, skinless chicken, eggs, plain low-fat dahi",
      "Walnuts, almonds, olive oil, green tea or plain black coffee",
    ],
    foodsToLimit: [
      "Soft drinks, sweetened juices, energy drinks, sugary tea",
      "Refined flour bakery goods, sweets, desserts",
      "Deep-fried snacks and high-saturated-fat fast foods",
      "Alcohol completely",
    ],
    lifestyleAdvice: [
      "Combine aerobic exercise with resistance training to reduce liver fat independently of scale weight.",
      "Avoid unproven 'liver detox' teas, cleanses, or unregulated herbal supplements.",
    ],
    sampleMeals: {
      breakfast: "Plain dahi bowl + oats + chia seeds + berries & 6 walnuts",
      lunch: "1 thin chapati + moong masoor daal + large spinach cucumber salad",
      dinner: "Grilled lemon-herb chicken + roasted broccoli & carrots + small side of brown rice",
      snack: "Fresh apple + unsweetened green tea",
    },
    clinicalNote: "Consult a hepatologist or physician for imaging, liver enzyme follow-ups, and safe medical oversight.",
  },
  {
    id: "thyroid-disorders",
    title: "Thyroid Disorders (Hypo & Hyperthyroidism)",
    shortTitle: "Thyroid Disorders",
    overview:
      "The thyroid regulates metabolism, energy, and heart rate. Nutrition cannot replace thyroid hormone medication or anti-thyroid therapy, but it supports overall energy, gut health, bone strength, and medication absorption.",
    nutritionConsiderations: [
      "If taking levothyroxine, take it on an empty stomach with water and wait 30–60 minutes before breakfast; separate iron, calcium, and soy supplements by ~4 hours.",
      "Support micronutrient balance: selenium (eggs, fish, modest nuts), zinc, iodine (iodized salt in normal amounts—avoid excess kelp), and vitamin D.",
      "In hypothyroidism, emphasize fiber and hydration to ease sluggish digestion and support steady energy.",
      "Normal cooked cruciferous vegetables (cauliflower, broccoli, cabbage) are generally safe and healthy.",
    ],
    foodsToInclude: [
      "Eggs, fish, lean poultry, plain yogurt",
      "Cooked vegetables, berries, apples, whole grains",
      "Lentils, chickpeas, seeds, almonds, walnuts",
      "Regular balanced use of iodized salt",
    ],
    foodsToLimit: [
      "High-dose unregulated iodine/kelp or 'thyroid booster' supplements",
      "Excessive ultra-processed foods and refined sugar",
      "In hyperthyroidism: monitor excess caffeine if causing palpitations",
    ],
    lifestyleAdvice: [
      "Take prescribed thyroid medications consistently at the same time each day.",
      "Prioritize sleep and strength training to protect metabolic rate and bone density.",
    ],
    sampleMeals: {
      breakfast: "2 boiled eggs + 1 whole wheat chapati + sliced tomato (after med waiting window)",
      lunch: "Grilled chicken salad bowl + cooked chickpeas + olive oil & lemon",
      dinner: "Moong daal khichdi + cooked cauliflower & spinach + side raita",
      snack: "Plain dahi + 1 tbsp pumpkin/flaxseed mix",
    },
    clinicalNote: "Never stop or change thyroid medication based on online diet advice; recheck TSH/T4 labs with your endocrinologist.",
  },
  {
    id: "celiac-disease",
    title: "Celiac Disease (Strict Gluten-Free)",
    shortTitle: "Celiac Disease",
    overview:
      "Celiac disease is an autoimmune condition where gluten (found in wheat, barley, rye, and cross-contaminated oats) triggers small intestinal damage. Lifelong, strict gluten avoidance is the essential medical treatment.",
    nutritionConsiderations: [
      "Eliminate all wheat (atta, maida, suji, dalia), barley (jau), rye, and regular soy sauce.",
      "Watch closely for cross-contact in kitchens (shared toasters, rolling pins/belan, frying oil, flour dust).",
      "Choose naturally gluten-free Pakistani staples: rice, corn (makki), millet (bajra), sorghum (jowar), chickpea flour (besan), lentils, eggs, meats, dairy, fruits, and vegetables.",
      "Screen for common secondary deficiencies: iron, vitamin D, calcium, B12, and folate.",
    ],
    foodsToInclude: [
      "Basmati & brown rice, certified GF oats",
      "Makki roti, bajra roti, jowar roti, pure besan cheela",
      "Fresh fruits, vegetables, potatoes, lentils, chickpeas",
      "Unbreaded meat, fish, poultry, eggs, plain dairy",
    ],
    foodsToLimit: [
      "Wheat roti, chapati, naan, paratha, rusk, biscuits, cakes",
      "Semolina (suji halwa, upma), vermicelli (seviyan), pasta",
      "Barley (jau) soups/drinks, regular malt vinegar, commercial spice mixes with wheat fillers",
    ],
    lifestyleAdvice: [
      "Always inspect packaged food labels for 'wheat', 'barley', 'malt', 'rye', or 'may contain gluten'.",
      "Store certified gluten-free flours on higher shelves away from wheat flour to prevent accidental dusting.",
      "Never begin a gluten-free diet before completing celiac diagnostic testing with your gastroenterologist.",
    ],
    sampleMeals: {
      breakfast: "Pure besan & vegetable cheela (certified GF flour) + plain dahi + fruit",
      lunch: "Steamed basmati rice + moong masoor daal + kachumber salad",
      dinner: "Grilled chicken tikka (homemade spices) + roasted bhindi + makki roti",
      snack: "Roasted makhana (fox nuts) or fresh mango with almonds",
    },
    clinicalNote: "Even trace crumbs can cause intestinal injury in celiac disease. Coordinate diagnosis and follow-up with a gastroenterologist.",
  },
];
