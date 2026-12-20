import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Check, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { useApp } from "../context/AppContext";
import { FOOD_CATEGORIES } from "../data/foods";
import { ROLE_LABELS, type FoodCategory, type UserRole } from "../types";
import { PageHeader } from "../components/ui/Shared";

type AdminTab = "overview" | "users" | "foods" | "articles" | "messages";

export function AdminDashboardPage() {
  const {
    currentUser,
    navigate,
    users,
    updateUserRole,
    foods,
    addFoodItem,
    deleteFoodItem,
    articles,
    addArticle,
    deleteArticle,
    contacts,
    markContactReviewed,
    todayISO,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>("overview");

  // New Article State
  const [artTitle, setArtTitle] = useState("");
  const [artCat, setArtCat] = useState("Everyday Nutrition");
  const [artSummary, setArtSummary] = useState("");

  // New Food State
  const [fName, setFName] = useState("");
  const [fCat, setFCat] = useState<FoodCategory>("Rice & Traditional Meals");
  const [fCal, setFCal] = useState(220);
  const [fPro, setFPro] = useState(8);

  if (currentUser?.role !== "admin") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-5">
        <ShieldCheck className="w-10 h-10 text-[#164431] mx-auto" />
        <h1 className="font-display text-3xl font-semibold text-[#113526]">
          Administrator Access Required
        </h1>
        <p className="text-sm text-[#4E6257]">
          This management panel is restricted to verified NutriCare Administrators to manage users, roles, the Pakistani food database, educational content, and contact inquiries.
        </p>
        <div className="flex justify-center gap-3">
          <button
            onClick={() => navigate(currentUser ? "dashboard" : "auth")}
            className="px-5 py-2.5 rounded-xl bg-[#164431] text-white text-sm font-semibold cursor-pointer"
          >
            {currentUser ? "Return to Dashboard" : "Sign In with Google"}
          </button>
        </div>
      </div>
    );
  }

  const roleChartData = (Object.keys(ROLE_LABELS) as UserRole[]).map((role) => ({
    role: ROLE_LABELS[role].replace(" User", "").replace("Nutrition ", ""),
    count: users.filter((u) => u.role === role).length,
  }));

  const handlePublishArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!artTitle.trim() || !artSummary.trim()) return;
    addArticle({
      title: artTitle.trim(),
      category: artCat,
      readTime: "4 min read",
      summary: artSummary.trim(),
      publishedDate: todayISO,
      audience: "All Users",
    });
    setArtTitle("");
    setArtSummary("");
  };

  const handleQuickFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fName.trim()) return;
    addFoodItem({
      name: fName.trim(),
      category: fCat,
      servingSize: "1 serving (150g)",
      servingGrams: 150,
      calories: Number(fCal) || 0,
      protein: Number(fPro) || 0,
      carbs: 24,
      fat: 7,
      fiber: 3,
      glycemicHint: "Moderate",
      tags: ["Admin Added"],
      sourceLabel: "Estimated · Admin Entry",
    });
    setFName("");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <PageHeader
        eyebrow="Role-Restricted Console"
        title="Admin Dashboard"
        description="Manage platform user roles, maintain the Pakistani food database, publish educational nutrition content, and review incoming contact messages."
      />

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-[#F2EDE3] w-fit">
        {[
          { id: "overview", label: "Overview" },
          { id: "users", label: `Users (${users.length})` },
          { id: "foods", label: `Foods (${foods.length})` },
          { id: "articles", label: `Content (${articles.length})` },
          { id: "messages", label: `Inbox (${contacts.filter((c) => c.status === "New").length} new)` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as AdminTab)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
              tab === t.id ? "bg-white text-[#113526] shadow-sm" : "text-[#4E6257]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
              <p className="text-xs text-[#647A6F]">Registered Accounts</p>
              <p className="font-mono text-3xl font-semibold text-[#113526] tabular-nums mt-1">{users.length}</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
              <p className="text-xs text-[#647A6F]">Food Database Items</p>
              <p className="font-mono text-3xl font-semibold text-[#113526] tabular-nums mt-1">{foods.length}</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0]">
              <p className="text-xs text-[#647A6F]">Published Articles</p>
              <p className="font-mono text-3xl font-semibold text-[#113526] tabular-nums mt-1">{articles.length}</p>
            </div>
            <div className="p-5 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4]">
              <p className="text-xs text-[#3F6351]">Open Contact Inquiries</p>
              <p className="font-mono text-3xl font-semibold text-[#113526] tabular-nums mt-1">
                {contacts.filter((c) => c.status === "New").length}
              </p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#E4DDD0]">
            <h2 className="font-display text-xl font-semibold text-[#113526] mb-4">Accounts by Role</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={roleChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                  <XAxis dataKey="role" tick={{ fontSize: 11, fill: "#4E6257" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#4E6257" }} />
                  <Tooltip contentStyle={{ borderRadius: 10, borderColor: "#E4DDD0", fontSize: 12 }} />
                  <Bar dataKey="count" fill="#164431" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="rounded-2xl bg-white border border-[#E4DDD0] overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FBF9F5] border-b border-[#E4DDD0] text-xs text-[#4E6257]">
              <tr>
                <th className="text-left px-5 py-3 font-semibold">User</th>
                <th className="text-left px-4 py-3 font-semibold">Email</th>
                <th className="text-left px-4 py-3 font-semibold">Joined</th>
                <th className="text-left px-5 py-3 font-semibold">Assigned Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EAE0]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3 font-semibold text-[#113526]">{u.name}</td>
                  <td className="px-4 py-3 text-xs text-[#4E6257] font-mono">{u.email}</td>
                  <td className="px-4 py-3 text-xs text-[#647A6F] font-mono">{u.createdAt}</td>
                  <td className="px-5 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => updateUserRole(u.id, e.target.value as UserRole)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#D7CFC1] text-xs bg-[#FBF9F5]"
                    >
                      {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                        <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "foods" && (
        <div className="space-y-5">
          <form onSubmit={handleQuickFood} className="p-5 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4] grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input required value={fName} onChange={(e) => setFName(e.target.value)} placeholder="Food item name" className="sm:col-span-4 px-3 py-2 rounded-lg bg-white border border-[#CBE4D4] text-xs" />
            <select value={fCat} onChange={(e) => setFCat(e.target.value as FoodCategory)} className="sm:col-span-3 px-3 py-2 rounded-lg bg-white border border-[#CBE4D4] text-xs">
              {FOOD_CATEGORIES.filter((c) => c !== "All").map((c) => <option key={c}>{c}</option>)}
            </select>
            <input type="number" value={fCal} onChange={(e) => setFCal(Number(e.target.value))} placeholder="kcal" className="sm:col-span-2 px-3 py-2 rounded-lg bg-white border border-[#CBE4D4] text-xs font-mono" />
            <input type="number" value={fPro} onChange={(e) => setFPro(Number(e.target.value))} placeholder="Protein g" className="sm:col-span-1 px-2 py-2 rounded-lg bg-white border border-[#CBE4D4] text-xs font-mono" />
            <button type="submit" className="sm:col-span-2 py-2 rounded-lg bg-[#164431] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          <div className="rounded-2xl bg-white border border-[#E4DDD0] overflow-x-auto max-h-[500px]">
            <table className="w-full text-sm">
              <thead className="bg-[#FBF9F5] border-b border-[#E4DDD0] text-xs text-[#4E6257] sticky top-0">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold">Food</th>
                  <th className="text-left px-4 py-3 font-semibold">Category</th>
                  <th className="text-right px-4 py-3 font-semibold">kcal</th>
                  <th className="text-right px-5 py-3 font-semibold">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE0]">
                {foods.map((f) => (
                  <tr key={f.id}>
                    <td className="px-5 py-2.5 font-medium text-[#113526]">{f.name}</td>
                    <td className="px-4 py-2.5 text-xs text-[#647A6F]">{f.category}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-xs">{f.calories}</td>
                    <td className="px-5 py-2.5 text-right">
                      <button onClick={() => deleteFoodItem(f.id)} className="text-[#647A6F] hover:text-[#991B1B] cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "articles" && (
        <div className="space-y-5">
          <form onSubmit={handlePublishArticle} className="p-5 rounded-2xl bg-white border border-[#E4DDD0] space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#113526]">Publish Educational Resource</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input required value={artTitle} onChange={(e) => setArtTitle(e.target.value)} placeholder="Article title" className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#D7CFC1] text-sm" />
              <input value={artCat} onChange={(e) => setArtCat(e.target.value)} placeholder="Category" className="px-3 py-2 rounded-lg border border-[#D7CFC1] text-sm" />
            </div>
            <textarea required rows={2} value={artSummary} onChange={(e) => setArtSummary(e.target.value)} placeholder="Brief summary displayed on Homepage and About Us..." className="w-full px-3 py-2 rounded-lg border border-[#D7CFC1] text-sm" />
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#164431] text-white text-xs font-semibold cursor-pointer">
              Publish Resource
            </button>
          </form>

          <div className="divide-y divide-[#E4DDD0] rounded-2xl bg-white border border-[#E4DDD0]">
            {articles.map((art) => (
              <div key={art.id} className="p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#647A6F]">{art.category} · {art.publishedDate}</p>
                  <p className="font-display text-lg font-semibold text-[#113526]">{art.title}</p>
                  <p className="text-xs text-[#4E6257] mt-1">{art.summary}</p>
                </div>
                <button onClick={() => deleteArticle(art.id)} className="text-[#647A6F] hover:text-[#991B1B] cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "messages" && (
        <div className="divide-y divide-[#E4DDD0] rounded-2xl bg-white border border-[#E4DDD0]">
          {contacts.length === 0 ? (
            <p className="p-10 text-center text-sm text-[#647A6F]">No contact inquiries yet.</p>
          ) : (
            contacts.map((c) => (
              <div key={c.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#647A6F]">
                    {c.topic} · {c.createdAt} · {c.status}
                  </p>
                  <p className="font-semibold text-[#113526] mt-0.5">{c.name} ({c.email})</p>
                  <p className="text-sm text-[#4E6257] mt-1">{c.message}</p>
                </div>
                {c.status === "New" && (
                  <button
                    onClick={() => markContactReviewed(c.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFF7F2] text-[#164431] text-xs font-semibold cursor-pointer shrink-0"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Mark Reviewed
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
