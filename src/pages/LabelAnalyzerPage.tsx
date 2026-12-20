import { useRef, useState } from "react";
import { AlertTriangle, Camera, CheckCircle2, Loader2, Upload } from "lucide-react";
import { DisclaimerNote, PageHeader } from "../components/ui/Shared";

interface NutrientRow {
  name: string;
  displayValue: string;
  status: "low" | "moderate" | "high" | "unknown";
  note: string;
}

interface LabelAnalysisResult {
  productName: string;
  servingSize: string;
  servingsPerContainer?: string;
  nutrients: NutrientRow[];
  simpleSummary: string;
  highlights: string[];
  cautions: string[];
  betterAlternatives: string[];
  conditionNote: string;
}

const STATUS_STYLE: Record<NutrientRow["status"], { label: string; cls: string }> = {
  low: { label: "Low", cls: "text-[#166534] bg-[#EFF7F2]" },
  moderate: { label: "Moderate", cls: "text-[#92400E] bg-[#FEF3C7]" },
  high: { label: "High", cls: "text-[#991B1B] bg-[#FEE2E2]" },
  unknown: { label: "Not listed", cls: "text-[#4E6257] bg-[#F2EDE3]" },
};

export function LabelAnalyzerPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState("image/jpeg");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<LabelAnalysisResult | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setError("");
    setResult(null);
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file (JPG, PNG, or WEBP).");
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setError("Image size must be under 6 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setPreviewUrl(dataUrl);
      setImageBase64(dataUrl);
      setMimeType(file.type || "image/jpeg");
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!imageBase64) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai/analyze-label", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, mimeType, notes }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not analyze this label image.");
        return;
      }
      setResult(data.result);
    } catch {
      setError("Network error contacting the label analysis service.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <PageHeader
        eyebrow="AI Vision Nutrition Tool"
        title="Food Label Analyzer"
        description="Upload a clear photo of any Nutrition Facts panel to extract calories, protein, carbs, total fat, saturated fat, sugar, fiber, and sodium—explained in simple everyday language."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-5 p-6 rounded-2xl bg-white border border-[#E4DDD0] space-y-4">
          <div
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className="border-2 border-dashed border-[#CBE4D4] hover:border-[#164431] rounded-2xl bg-[#EFF7F2]/60 p-6 text-center cursor-pointer transition-colors"
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Uploaded nutrition label preview"
                className="max-h-64 mx-auto rounded-xl object-contain"
              />
            ) : (
              <div className="py-8 space-y-2.5">
                <Upload className="w-8 h-8 text-[#164431] mx-auto opacity-80" />
                <p className="text-sm font-semibold text-[#113526]">
                  Click to upload or drag a label photo here
                </p>
                <p className="text-xs text-[#647A6F]">
                  JPG, PNG, or WEBP up to 6 MB · Well-lit, flat angle works best
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E6257] mb-1">
              Optional Question or Focus
            </label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Is this suitable as an evening snack for PCOS?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7CFC1] bg-[#FBF9F5] text-sm"
            />
          </div>

          {error && (
            <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] p-3 rounded-xl">
              {error}
            </p>
          )}

          <button
            onClick={handleAnalyze}
            disabled={!imageBase64 || loading}
            className="w-full py-3 rounded-xl bg-[#164431] hover:bg-[#0F3223] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Reading Nutrition Facts...
              </>
            ) : (
              <>
                <Camera className="w-4 h-4" />
                Analyze Food Label
              </>
            )}
          </button>

          <p className="text-[11px] text-[#647A6F] leading-relaxed">
            Tip: Always double-check extracted values against the physical package if managing severe allergies, celiac disease, diabetes, or kidney disease.
          </p>
        </section>

        <section className="lg:col-span-7 space-y-6">
          {!result ? (
            <div className="p-12 rounded-2xl bg-white border border-[#E4DDD0] text-center space-y-3">
              <Camera className="w-9 h-9 text-[#2E7858] mx-auto opacity-70" />
              <h2 className="font-display text-2xl font-semibold text-[#113526]">
                Upload a label to see the breakdown
              </h2>
              <p className="text-sm text-[#4E6257] max-w-md mx-auto">
                We'll read calories, protein, carbs, total fat, saturated fat, sugar, fiber, and sodium and summarize what matters most in plain language.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="p-6 rounded-2xl bg-white border border-[#E4DDD0]">
                <p className="text-xs font-semibold text-[#2E7858]">Extracted Label Summary</p>
                <h2 className="font-display text-2xl font-semibold text-[#113526] mt-0.5">
                  {result.productName}
                </h2>
                <p className="text-xs text-[#647A6F] mt-1">
                  Serving size: {result.servingSize}
                  {result.servingsPerContainer ? ` · Servings per container: ${result.servingsPerContainer}` : ""}
                </p>
                <p className="mt-4 text-sm text-[#3E5248] leading-relaxed">{result.simpleSummary}</p>
              </div>

              <div className="rounded-2xl bg-white border border-[#E4DDD0] overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-[#FBF9F5] border-b border-[#E4DDD0] text-xs text-[#4E6257]">
                    <tr>
                      <th className="text-left px-5 py-3 font-semibold">Nutrient</th>
                      <th className="text-right px-4 py-3 font-semibold">Per Serving</th>
                      <th className="text-center px-4 py-3 font-semibold">Rating</th>
                      <th className="text-left px-5 py-3 font-semibold">Context</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EAE0]">
                    {result.nutrients.map((row) => {
                      const st = STATUS_STYLE[row.status] ?? STATUS_STYLE.unknown;
                      return (
                        <tr key={row.name}>
                          <td className="px-5 py-3 font-semibold text-[#113526]">{row.name}</td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-[#113526]">{row.displayValue}</td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold ${st.cls}`}>
                              {st.label}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-xs text-[#4E6257]">{row.note}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-5 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4] space-y-2">
                  <h3 className="font-display text-lg font-semibold text-[#113526] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#164431]" /> Highlights
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[#314E40] list-disc pl-4">
                    {result.highlights.map((h, i) => <li key={i}>{h}</li>)}
                  </ul>
                </div>
                <div className="p-5 rounded-2xl bg-[#FBF9F5] border border-[#E4DDD0] space-y-2">
                  <h3 className="font-display text-lg font-semibold text-[#113526] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#9A5826]" /> Watch Out For
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[#544A3D] list-disc pl-4">
                    {result.cautions.map((c, i) => <li key={i}>{c}</li>)}
                  </ul>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0] space-y-3">
                <h3 className="font-display text-lg font-semibold text-[#113526]">Balanced Swaps & Pairing Ideas</h3>
                <ul className="space-y-1.5 text-xs text-[#3E5248] list-disc pl-4">
                  {result.betterAlternatives.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
                <p className="text-xs text-[#4E6257] pt-2 border-t border-[#F0EAE0]">
                  <strong>Condition & Wellness Note:</strong> {result.conditionNote}
                </p>
              </div>
            </div>
          )}

          <DisclaimerNote compact />
        </section>
      </div>
    </div>
  );
}
