import { useMemo, useState } from "react";
import { Plus, Search, Utensils, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import { FOOD_CATEGORIES } from "../data/foods";
import type { FoodCategory, FoodItem, MealSlot } from "../types";
import { DisclaimerNote, PageHeader, SafeImage } from "../components/ui/Shared";

const MEAL_SLOTS: MealSlot[] = ["Breakfast", "Morning Snack", "Lunch", "Evening Snack", "Dinner"];

export function FoodDatabasePage() {
  const { foods, quickAddFoodToDiary, addFoodItem, currentUser } = useApp();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [servings, setServings] = useState(1);
  const [slot, setSlot] = useState<MealSlot>("Lunch");
  const [showAddForm, setShowAddForm] = useState(false);

  // Custom Food Form
  const [newName, setNewName] = useState("");
  const [newLocal, setNewLocal] = useState("");
  const [newCat, setNewCat] = useState<FoodCategory>("Rice & Traditional Meals");
  const [newServing, setNewServing] = useState("1 cup cooked (200g)");
  const [newCal, setNewCal] = useState(250);
  const [newPro, setNewPro] = useState(10);
  const [newCarb, setNewCarb] = useState(35);
  const [newFat, setNewFat] = useState(8);
  const [newFib, setNewFib] = useState(3);

  const canManage = currentUser?.role === "admin" || currentUser?.role === "nutrition_professional";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return foods.filter((f) => {
      const catMatch = category === "All" || f.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        (f.localName?.toLowerCase().includes(q) ?? false) ||
        f.tags.some((t) => t.toLowerCase().includes(q)) ||
        f.category.toLowerCase().includes(q)
      );
    });
  }, [foods, query, category]);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addFoodItem({
      name: newName.trim(),
      localName: newLocal.trim() || undefined,
      category: newCat,
      servingSize: newServing.trim() || "1 serving",
      servingGrams: 150,
      calories: Math.max(0, Number(newCal) || 0),
      protein: Math.max(0, Number(newPro) || 0),
      carbs: Math.max(0, Number(newCarb) || 0),
      fat: Math.max(0, Number(newFat) || 0),
      fiber: Math.max(0, Number(newFib) || 0),
      glycemicHint: "Moderate",
      tags: ["Custom Entry"],
      sourceLabel: "Estimated · User Added",
    });
    setNewName("");
    setNewLocal("");
    setShowAddForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader
        eyebrow="Pakistani & Everyday Food Nutrition Database"
        title="Searchable Food Database"
        description="Browse estimated calories, protein, carbohydrates, fats, fiber, and serving sizes for traditional Pakistani meals, roti, rice, daal, chana, poultry, dairy, fruits, and vegetables."
        action={
          canManage && (
            <button
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#164431] hover:bg-[#0F3223] text-white text-sm font-medium cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Custom Food
            </button>
          )
        }
      />

      {showAddForm && canManage && (
        <form
          onSubmit={handleAddCustom}
          className="mb-8 p-6 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-[#113526] mb-1">Food Name</label>
            <input
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g., Aloo Qeema (Home-Style)"
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#CBE4D4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#113526] mb-1">Local / Urdu Name</label>
            <input
              value={newLocal}
              onChange={(e) => setNewLocal(e.target.value)}
              placeholder="Optional"
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#CBE4D4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#113526] mb-1">Category</label>
            <select
              value={newCat}
              onChange={(e) => setNewCat(e.target.value as FoodCategory)}
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#CBE4D4] text-sm"
            >
              {FOOD_CATEGORIES.filter((c) => c !== "All").map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#113526] mb-1">Serving Size</label>
            <input
              value={newServing}
              onChange={(e) => setNewServing(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#CBE4D4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#113526] mb-1">Calories (kcal)</label>
            <input type="number" value={newCal} onChange={(e) => setNewCal(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-white border border-[#CBE4D4] text-sm font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#113526] mb-1">Protein (g) / Carbs (g)</label>
            <div className="flex gap-2">
              <input type="number" value={newPro} onChange={(e) => setNewPro(Number(e.target.value))} className="w-1/2 px-2 py-2 rounded-lg bg-white border border-[#CBE4D4] text-sm font-mono" />
              <input type="number" value={newCarb} onChange={(e) => setNewCarb(Number(e.target.value))} className="w-1/2 px-2 py-2 rounded-lg bg-white border border-[#CBE4D4] text-sm font-mono" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#113526] mb-1">Fat (g) / Fiber (g)</label>
            <div className="flex gap-2">
              <input type="number" value={newFat} onChange={(e) => setNewFat(Number(e.target.value))} className="w-1/2 px-2 py-2 rounded-lg bg-white border border-[#CBE4D4] text-sm font-mono" />
              <input type="number" value={newFib} onChange={(e) => setNewFib(Number(e.target.value))} className="w-1/2 px-2 py-2 rounded-lg bg-white border border-[#CBE4D4] text-sm font-mono" />
            </div>
          </div>
          <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-2">
            <button type="button" onClick={() => setShowAddForm(false)} className="px-4 py-2 rounded-lg bg-white border border-[#CBE4D4] text-sm cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#164431] text-white text-sm font-medium cursor-pointer">
              Save Food
            </button>
          </div>
        </form>
      )}

      {/* Search & Category Filters */}
      <div className="space-y-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#647A6F] absolute left-3.5 top-3" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search roti, biryani, daal, chana, mango, PCOS friendly..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#E4DDD0] text-sm focus:border-[#164431] outline-none"
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-[#4E6257] bg-white px-3.5 py-2.5 rounded-xl border border-[#E4DDD0] whitespace-nowrap">
            <span>Default diary slot:</span>
            <select
              value={slot}
              onChange={(e) => setSlot(e.target.value as MealSlot)}
              className="font-semibold text-[#113526] bg-transparent outline-none cursor-pointer"
            >
              {MEAL_SLOTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FOOD_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                category === cat
                  ? "bg-[#164431] text-white"
                  : "bg-white border border-[#E4DDD0] text-[#3E5248] hover:bg-[#EFF7F2]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Table */}
      <div className="rounded-2xl bg-white border border-[#E4DDD0] overflow-hidden mb-6">
        <div className="px-5 py-3 border-b border-[#E4DDD0] bg-[#FBF9F5] flex items-center justify-between text-xs text-[#647A6F]">
          <span>Showing {filtered.length} food items</span>
          <span>All values are labeled estimates per serving</span>
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center text-[#647A6F]">
            <Utensils className="w-8 h-8 mx-auto mb-3 opacity-50" />
            <p className="text-sm font-medium text-[#113526]">No foods matched "{query}"</p>
            <button
              onClick={() => { setQuery(""); setCategory("All"); }}
              className="mt-3 text-xs font-semibold text-[#164431] underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FBF9F5] border-b border-[#E4DDD0] text-xs text-[#4E6257]">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold">Food Item</th>
                  <th className="text-left px-4 py-3 font-semibold">Serving</th>
                  <th className="text-right px-4 py-3 font-semibold">kcal</th>
                  <th className="text-right px-4 py-3 font-semibold">Protein</th>
                  <th className="text-right px-4 py-3 font-semibold">Carbs</th>
                  <th className="text-right px-4 py-3 font-semibold">Fat</th>
                  <th className="text-right px-4 py-3 font-semibold">Fiber</th>
                  <th className="text-right px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE0]">
                {filtered.map((food) => (
                  <tr
                    key={food.id}
                    className="hover:bg-[#EFF7F2]/50 transition-colors"
                  >
                    <td className="px-5 py-3">
                      <button
                        onClick={() => {
                          setSelectedFood(food);
                          setServings(1);
                        }}
                        className="text-left cursor-pointer"
                      >
                        <p className="font-semibold text-[#113526] hover:underline">{food.name}</p>
                        <p className="text-xs text-[#647A6F]">
                          {food.localName ? `${food.localName} · ` : ""}{food.category} · {food.glycemicHint || "Moderate"} GI
                        </p>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4E6257] whitespace-nowrap">{food.servingSize}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-[#113526]">{food.calories}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#3E5248]">{food.protein}g</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#3E5248]">{food.carbs}g</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#3E5248]">{food.fat}g</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#2E7858] font-medium">{food.fiber}g</td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => quickAddFoodToDiary(food, 1, slot)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#EFF7F2] hover:bg-[#164431] text-[#113526] hover:text-white transition-colors cursor-pointer"
                      >
                        + Add
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Food Detail Modal */}
      {selectedFood && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C2419]/45 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E4DDD0] shadow-xl overflow-hidden">
            {selectedFood.image && (
              <div className="h-44 bg-[#F2EDE3]">
                <SafeImage src={selectedFood.image} alt={selectedFood.name} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#647A6F]">
                    {selectedFood.category} · {selectedFood.sourceLabel}
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-[#113526] mt-0.5">
                    {selectedFood.name}
                  </h2>
                  {selectedFood.localName && (
                    <p className="text-xs text-[#4E6257] mt-0.5">Local name: {selectedFood.localName}</p>
                  )}
                </div>
                <button
                  onClick={() => setSelectedFood(null)}
                  aria-label="Close food details"
                  className="p-1.5 rounded-lg hover:bg-[#F2EDE3] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#4E6257] mb-1">Servings ({selectedFood.servingSize})</label>
                  <input
                    type="number"
                    min={0.5}
                    max={10}
                    step={0.5}
                    value={servings}
                    onChange={(e) => setServings(Math.max(0.5, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#4E6257] mb-1">Meal Slot</label>
                  <select
                    value={slot}
                    onChange={(e) => setSlot(e.target.value as MealSlot)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1]"
                  >
                    {MEAL_SLOTS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2 text-center font-mono tabular-nums p-3.5 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0]">
                <div>
                  <p className="text-base font-semibold text-[#113526]">{Math.round(selectedFood.calories * servings)}</p>
                  <p className="text-[11px] font-sans text-[#647A6F]">kcal</p>
                </div>
                <div>
                  <p className="text-base font-semibold text-[#113526]">{(selectedFood.protein * servings).toFixed(1)}g</p>
                  <p className="text-[11px] font-sans text-[#647A6F]">Protein</p>
                </div>
                <div>
                  <p className="text-base font-semibold text-[#113526]">{(selectedFood.carbs * servings).toFixed(1)}g</p>
                  <p className="text-[11px] font-sans text-[#647A6F]">Carbs</p>
                </div>
                <div>
                  <p className="text-base font-semibold text-[#113526]">{(selectedFood.fat * servings).toFixed(1)}g</p>
                  <p className="text-[11px] font-sans text-[#647A6F]">Fat</p>
                </div>
                <div>
                  <p className="text-base font-semibold text-[#2E7858]">{(selectedFood.fiber * servings).toFixed(1)}g</p>
                  <p className="text-[11px] font-sans text-[#647A6F]">Fiber</p>
                </div>
              </div>

              <p className="text-xs text-[#647A6F]">
                Highlights: {selectedFood.tags.join(" · ")}
                {selectedFood.sodiumMg !== undefined ? ` · Est. Sodium ${Math.round(selectedFood.sodiumMg * servings)} mg` : ""}
              </p>

              <button
                onClick={() => {
                  quickAddFoodToDiary(selectedFood, servings, slot);
                  setSelectedFood(null);
                }}
                className="w-full py-2.5 rounded-xl bg-[#164431] hover:bg-[#0F3223] text-white text-sm font-semibold cursor-pointer"
              >
                Add to {slot} Diary
              </button>
            </div>
          </div>
        </div>
      )}

      <DisclaimerNote
        text="Data transparency: Nutritional values reflect estimated averages from home-style Pakistani recipes, South Asian food tables, and USDA references. Actual calories and fats vary substantially based on cooking oil, ghee, and portion size."
      />
    </div>
  );
}
