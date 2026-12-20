import { useRef, useState } from "react";
import { Loader2, MessageSquare, RotateCcw, Send } from "lucide-react";
import { useApp } from "../context/AppContext";
import { DisclaimerNote, PageHeader } from "../components/ui/Shared";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const STARTER_PROMPTS = [
  "Explain how to build a balanced Pakistani lunch plate with roti and daal.",
  "What are the basics of PCOS nutrition and insulin resistance?",
  "How do I tell if a packaged cereal or biscuit is high in added sugar or sodium?",
  "What foods support iron intake if I often feel low in energy?",
  "Explain the difference between BMR, TDEE, and macronutrients.",
  "Suggest a high-protein, budget-friendly dinner idea using everyday foods.",
];

function FormattedText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        const isBullet = /^[-*•]\s+/.test(trimmed);
        const clean = trimmed.replace(/^[-*•]\s+/, "").replace(/^#+\s+/, "");
        const parts = clean.split(/(\*\*[^*]+\*\*)/g);
        const rendered = parts.map((part, j) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return <strong key={j} className="font-semibold">{part.slice(2, -2)}</strong>;
          }
          return <span key={j}>{part}</span>;
        });

        if (isBullet) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#2E7858] shrink-0" />
              <span>{rendered}</span>
            </div>
          );
        }
        return <p key={i}>{rendered}</p>;
      })}
    </div>
  );
}

export function AiAssistantPage() {
  const { currentUser } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hello! I'm NutriCare's AI Nutrition Assistant. Ask me about calories, macronutrients, Pakistani food combinations, healthy recipes, PCOS nutrition education, reading food labels, or dietary sources of vitamins and minerals.\n\n*Note: I provide educational nutrition guidance only and cannot diagnose medical conditions or prescribe medications.*",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;

    setError("");
    const userMsg: ChatMessage = { id: "u-" + Date.now(), role: "user", text: clean };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => m.id !== "welcome")
            .map((m) => ({ role: m.role, text: m.text })),
          userContext: currentUser
            ? { role: currentUser.role, name: currentUser.name, goal: currentUser.dietPreference }
            : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "The AI assistant could not answer right now.");
        return;
      }
      setMessages((prev) => [
        ...prev,
        { id: "a-" + Date.now(), role: "assistant", text: data.reply },
      ]);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 80);
    } catch {
      setError("Network error reaching the AI Nutrition Assistant. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <PageHeader
        eyebrow="Interactive Nutrition Education"
        title="AI Nutrition Assistant"
        description="Ask questions about everyday nutrition, balanced Pakistani meal pairings, PCOS education, recipes, food labels, and nutrient deficiencies."
        action={
          <button
            onClick={() => {
              setMessages([messages[0]]);
              setError("");
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#D7CFC1] text-xs font-semibold text-[#113526] hover:bg-[#F2EDE3] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New Chat
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 space-y-3">
          <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0] space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#113526]">Quick Questions</h2>
            <div className="space-y-2">
              {STARTER_PROMPTS.map((p) => (
                <button
                  key={p}
                  onClick={() => sendMessage(p)}
                  disabled={loading}
                  className="w-full text-left p-3 rounded-xl bg-[#FBF9F5] hover:bg-[#EFF7F2] border border-[#E4DDD0] text-xs text-[#2E463A] leading-snug transition-colors cursor-pointer disabled:opacity-50"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <DisclaimerNote
            compact
            text="Safety boundary: This assistant does not diagnose illnesses, prescribe medications, or replace individualized care from a doctor or registered dietitian."
          />
        </aside>

        <section className="lg:col-span-8 rounded-2xl bg-white border border-[#E4DDD0] flex flex-col h-[580px] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E4DDD0] bg-[#EFF7F2] flex items-center gap-2 text-sm font-semibold text-[#113526]">
            <MessageSquare className="w-4 h-4 text-[#164431]" />
            <span>NutriCare Assistant</span>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                    m.role === "user"
                      ? "bg-[#164431] text-white rounded-tr-sm"
                      : "bg-[#FBF9F5] border border-[#E4DDD0] text-[#1E3329] rounded-tl-sm"
                  }`}
                >
                  <FormattedText text={m.text} />
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="px-4 py-3 rounded-2xl bg-[#FBF9F5] border border-[#E4DDD0] text-sm text-[#4E6257] inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#164431]" />
                  Thinking...
                </div>
              </div>
            )}
            {error && (
              <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                {error}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-4 border-t border-[#E4DDD0] bg-[#FBF9F5] flex items-center gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about nutrition, macros, recipes, PCOS, or food labels..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-[#D7CFC1] text-sm focus:border-[#164431] outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-[#164431] hover:bg-[#0F3223] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
