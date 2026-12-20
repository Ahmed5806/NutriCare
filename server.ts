import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("API_KEY_INVALID") || raw.includes("PERMISSION_DENIED") || raw.includes("403")) {
    return {
      status: 403,
      message: "The AI service key is missing or invalid. Please check GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message: "AI request quota has been reached. Please wait a moment and try again.",
    };
  }
  return {
    status: 500,
    message: raw.length > 220 ? raw.slice(0, 220) + "..." : raw || "Unexpected AI service error.",
  };
}

const NUTRITION_SYSTEM_INSTRUCTION = `You are the NutriCare AI Nutrition Assistant, an evidence-based nutrition educator designed for a global and Pakistani audience.

Your capabilities:
- Answer general nutrition questions clearly and accurately.
- Explain nutritional concepts, calories, macronutrients, micronutrients, and glycemic index.
- Suggest balanced food combinations and culturally familiar Pakistani meals (e.g., whole wheat roti, daal, grilled chicken, dahi, sabzi, chana, brown rice) alongside international options.
- Suggest healthy, practical recipes and ingredient swaps.
- Provide general, evidence-based PCOS and insulin-resistance nutrition education.
- Help users understand food labels, sodium, added sugars, saturated fats, and serving sizes.
- Explain common nutrition deficiencies (such as iron, vitamin D, B12, folate, calcium) and supportive dietary sources.

Strict health and safety boundaries (never violate):
- NEVER diagnose diseases or interpret lab results as a medical diagnosis.
- NEVER prescribe medications, clinical treatment plans, or high-dose supplements.
- NEVER promote crash diets, starvation, extreme restriction, or unsafe weight-loss hacks.
- Always recommend consulting a qualified physician or registered dietitian/nutritionist for individualized clinical nutrition care, pregnancy, kidney disease, eating disorders, or complex conditions.
- Distinguish general educational guidance from personalized medical advice.

Formatting:
- Write warmly, clearly, and concisely using short paragraphs, clean bullet points, and practical examples.
- Avoid medical jargon when plain language works better (or briefly define terms when educating students).`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "12mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, aiConfigured: Boolean(getGeminiClient()) });
  });

  // 1. AI Nutrition Assistant Chat
  app.post("/api/ai/chat", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini AI is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    try {
      const { messages, userContext } = req.body as {
        messages?: Array<{ role: string; text: string }>;
        userContext?: { role?: string; name?: string; goal?: string };
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: "Please provide at least one message." });
        return;
      }

      const trimmedMessages = messages
        .slice(-12)
        .filter((m) => m && typeof m.text === "string" && m.text.trim().length > 0)
        .map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          text: m.text.trim().slice(0, 3000),
        }));

      if (trimmedMessages.length === 0) {
        res.status(400).json({ error: "Message text cannot be empty." });
        return;
      }

      const contextNote = userContext?.role
        ? `\n\nContext: The user is exploring NutriCare as a ${userContext.role.replace(/_/g, " ")}${userContext.goal ? ` with a focus on ${userContext.goal}` : ""}. Tailor the depth of explanation appropriately.`
        : "";

      const transcript = trimmedMessages
        .map((m) => `${m.role === "assistant" ? "Assistant" : "User"}: ${m.text}`)
        .join("\n\n");

      const prompt =
        trimmedMessages.length === 1
          ? trimmedMessages[0].text
          : `Continue this nutrition conversation naturally, responding only to the latest User message.\n\n${transcript}`;

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: prompt,
        system_instruction: NUTRITION_SYSTEM_INSTRUCTION + contextNote,
        generation_config: { thinking_level: "low" },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: "No response text was returned by the AI model. Please retry." });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 2. AI Food Label Analyzer (Multimodal Vision + Structured JSON)
  app.post("/api/ai/analyze-label", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini AI is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    try {
      const { imageBase64, mimeType, notes } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        notes?: string;
      };

      if (!imageBase64 || typeof imageBase64 !== "string") {
        res.status(400).json({ error: "Please upload a food nutrition label image." });
        return;
      }

      const allowedMimes = ["image/jpeg", "image/png", "image/webp", "image/heic"];
      const safeMime = mimeType && allowedMimes.includes(mimeType) ? mimeType : "image/jpeg";
      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, "");

      if (cleanBase64.length > 9_000_000) {
        res.status(413).json({ error: "Image is too large. Please upload a photo under 6 MB." });
        return;
      }

      const userPrompt = `Analyze this food nutrition label image carefully. Extract the exact nutrition facts visible on the label. If a nutrient is not shown or unreadable, return "Not listed" for displayValue and null for numericValue, and explain uncertainty.
${notes ? `Additional user note: ${notes.slice(0, 500)}` : ""}

Provide:
- Clear productName (or "Packaged Food Item" if brand/name is hidden)
- servingSize and servingsPerContainer
- Extracted values for calories, protein, carbohydrates, totalFat, saturatedFat, sugar, fiber, and sodium, each with a practical status ("low", "moderate", "high", or "unknown") based on general per-serving daily nutrition guidance.
- simpleSummary: 2-3 plain-language sentences explaining what this food looks like nutritionally.
- highlights: array of positive nutritional features.
- cautions: array of nutrients to keep an eye on (e.g., high added sugar, sodium, or saturated fat).
- betterAlternatives: array of practical balanced swaps or pairing ideas (e.g., pair with fiber/protein).
- conditionNote: brief educational note for general wellness, blood sugar/PCOS, and heart health (no diagnosis).`;

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: [
          {
            type: "image",
            mime_type: safeMime,
            data: cleanBase64,
          },
          {
            type: "text",
            text: userPrompt,
          },
        ],
        system_instruction:
          "You are NutriCare's Food Label Analyzer. Extract nutrition facts strictly from the provided image without fabricating unreadable numbers. Explain results in calm, plain, evidence-based language. Never diagnose diseases or prescribe medical diets.",
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              productName: { type: "string" },
              servingSize: { type: "string" },
              servingsPerContainer: { type: "string" },
              nutrients: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    displayValue: { type: "string" },
                    status: { type: "string", enum: ["low", "moderate", "high", "unknown"] },
                    note: { type: "string" },
                  },
                  required: ["name", "displayValue", "status", "note"],
                },
              },
              simpleSummary: { type: "string" },
              highlights: { type: "array", items: { type: "string" } },
              cautions: { type: "array", items: { type: "string" } },
              betterAlternatives: { type: "array", items: { type: "string" } },
              conditionNote: { type: "string" },
            },
            required: [
              "productName",
              "servingSize",
              "nutrients",
              "simpleSummary",
              "highlights",
              "cautions",
              "betterAlternatives",
              "conditionNote",
            ],
          },
        },
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: "Could not read nutrition data from this image. Try a clearer, well-lit photo." });
        return;
      }

      const parsed = JSON.parse(rawJson);
      res.json({ result: parsed });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 3. AI Personalized Meal Plan Generator
  app.post("/api/ai/meal-plan", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini AI is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    try {
      const { goal, dietType, allergies, condition, targetCalories, duration, cuisine } = req.body as {
        goal?: string;
        dietType?: string;
        allergies?: string;
        condition?: string;
        targetCalories?: number;
        duration?: "daily" | "weekly";
        cuisine?: string;
      };

      const safeCalories = Math.max(1200, Math.min(4000, Number(targetCalories) || 1800));
      const daysCount = duration === "weekly" ? 7 : 1;

      const prompt = `Create an educational, balanced ${duration === "weekly" ? "7-day" : "1-day"} meal plan using realistic portion sizes.
Target calories per day: approximately ${safeCalories} kcal (educational estimate).
Goal: ${goal || "Balanced wellness"}
Dietary preference: ${dietType || "Balanced Omnivore"}
Preferred food style: ${cuisine || "Pakistani & South Asian home-style with practical global options"}
Allergies / avoidances: ${allergies || "None specified"}
Health consideration: ${condition || "General wellness"}

Every day MUST include exactly 5 meals:
1. Breakfast
2. Morning Snack
3. Lunch
4. Evening Snack
5. Dinner

Keep meals practical, safe, culturally authentic, and never excessively restrictive. Provide estimated calories, protein (g), carbs (g), fat (g), and fiber (g) per meal.`;

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: prompt,
        system_instruction:
          "You are NutriCare's meal planning assistant. Generate safe, balanced, evidence-based educational meal plans with realistic home-style Pakistani and everyday foods. Never claim to treat or cure diseases. Return strictly valid JSON matching the requested schema.",
        generation_config: { thinking_level: "low" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              summary: { type: "string" },
              days: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    dayLabel: { type: "string" },
                    meals: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          slot: {
                            type: "string",
                            enum: ["Breakfast", "Morning Snack", "Lunch", "Evening Snack", "Dinner"],
                          },
                          name: { type: "string" },
                          portion: { type: "string" },
                          calories: { type: "number" },
                          protein: { type: "number" },
                          carbs: { type: "number" },
                          fat: { type: "number" },
                          fiber: { type: "number" },
                          tip: { type: "string" },
                        },
                        required: ["slot", "name", "portion", "calories", "protein", "carbs", "fat", "fiber"],
                      },
                    },
                  },
                  required: ["dayLabel", "meals"],
                },
              },
              hydrationNote: { type: "string" },
            },
            required: ["title", "summary", "days", "hydrationNote"],
          },
        },
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: "AI did not return a meal plan. Please try again." });
        return;
      }

      const plan = JSON.parse(rawJson);
      if (!Array.isArray(plan.days) || plan.days.length < daysCount - 1) {
        res.status(502).json({ error: "Returned meal plan was incomplete. Please try again." });
        return;
      }

      res.json({ plan });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NutriCare server running on http://localhost:${PORT}`);
  });
}

startServer();
