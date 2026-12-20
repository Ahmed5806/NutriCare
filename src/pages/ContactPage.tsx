import { useEffect, useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone, Send } from "lucide-react";
import { useApp } from "../context/AppContext";
import { AppLink, DisclaimerNote, PageHeader } from "../components/ui/Shared";

export function ContactPage() {
  const { submitContact, currentUser } = useApp();
  const [name, setName] = useState(currentUser?.name ?? "");
  const [email, setEmail] = useState(currentUser?.email ?? "");
  const [topic, setTopic] = useState("General Nutrition Inquiry");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName((prev) => prev || currentUser.name);
      setEmail((prev) => prev || currentUser.email);
    }
  }, [currentUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!currentUser) {
      setError("Please sign in with Google first to submit a message.");
      return;
    }
    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (message.trim().length < 12) {
      setError("Please share at least a brief message (12+ characters).");
      return;
    }
    setSubmitting(true);
    try {
      const ok = await submitContact({ name: name.trim(), email: email.trim(), topic, message: message.trim() });
      if (ok) {
        setSent(true);
        setMessage("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader
        eyebrow="Contact & Feedback"
        title="Get in touch with NutriCare"
        description="Suggest Pakistani foods to add, share feedback on clinical calculators, ask about academic resources, or request partnership information."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 p-7 rounded-2xl bg-white border border-[#E4DDD0]">
          {sent ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#EFF7F2] text-[#164431] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#113526]">
                Thank you for reaching out
              </h2>
              <p className="text-sm text-[#4E6257] max-w-md mx-auto">
                Your inquiry has been saved to the NutriCare Admin Inbox. You can also send another message anytime.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <button
                  onClick={() => setSent(false)}
                  className="px-4 py-2 rounded-lg bg-[#164431] text-white text-sm font-medium cursor-pointer"
                >
                  Send Another Message
                </button>
                <AppLink
                  to="home"
                  className="px-4 py-2 rounded-lg bg-[#F2EDE3] text-[#113526] text-sm font-medium inline-flex items-center"
                >
                  Back to Home
                </AppLink>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#294035] mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7CFC1] bg-[#FBF9F5] text-sm focus:bg-white focus:border-[#164431] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#294035] mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7CFC1] bg-[#FBF9F5] text-sm focus:bg-white focus:border-[#164431] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#294035] mb-1.5">Topic</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7CFC1] bg-[#FBF9F5] text-sm focus:bg-white focus:border-[#164431] outline-none"
                >
                  <option>General Nutrition Inquiry</option>
                  <option>Food Database Suggestion</option>
                  <option>Student / University Collaboration</option>
                  <option>Nutrition Professional Partnership</option>
                  <option>Technical Feedback</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#294035] mb-1.5">Message</label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7CFC1] bg-[#FBF9F5] text-sm focus:bg-white focus:border-[#164431] outline-none resize-y"
                />
              </div>

              {error && (
                <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-lg">
                  {error}
                </p>
              )}

              {!currentUser && (
                <div className="p-3.5 rounded-xl bg-[#EFF7F2] border border-[#CBE4D4] text-xs text-[#113526] flex flex-wrap items-center justify-between gap-2">
                  <span>Please sign in with Google to submit an inquiry.</span>
                  <AppLink to="auth" className="font-semibold underline text-[#164431]">
                    Sign In
                  </AppLink>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !currentUser}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#164431] hover:bg-[#0F3223] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? "Submitting..." : "Submit Message"}
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="p-6 rounded-2xl bg-[#EFF7F2] border border-[#DCE9E1] space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#113526]">Platform Contact</h2>
            <div className="space-y-3 text-sm text-[#384E43]">
              <p className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#164431] shrink-0 mt-0.5" />
                <span>hello@nutricare-wellness.org</span>
              </p>
              <p className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#164431] shrink-0 mt-0.5" />
                <span>+92 300 019 4480 (Mon–Fri, 9:00 AM–5:00 PM PKT)</span>
              </p>
              <p className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#164431] shrink-0 mt-0.5" />
                <span>Lahore & Islamabad · Serving Learners & Families Globally</span>
              </p>
            </div>
          </div>

          <DisclaimerNote
            text="Please do not send urgent medical questions or personal diagnostic lab results through the contact form. For medical emergencies or individualized treatment, contact your local hospital or qualified physician."
          />

          <div className="p-5 rounded-2xl bg-white border border-[#E4DDD0] flex flex-wrap gap-2.5 text-xs font-semibold">
            <AppLink to="about" className="px-3.5 py-2 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0] text-[#113526] hover:bg-[#EFF7F2]">
              About Us
            </AppLink>
            <AppLink to="guides" className="px-3.5 py-2 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0] text-[#113526] hover:bg-[#EFF7F2]">
              Nutrition Guides
            </AppLink>
            <AppLink to="privacy-policy" className="px-3.5 py-2 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0] text-[#113526] hover:bg-[#EFF7F2]">
              Privacy Policy
            </AppLink>
            <AppLink to="disclaimer" className="px-3.5 py-2 rounded-xl bg-[#FBF9F5] border border-[#E4DDD0] text-[#113526] hover:bg-[#EFF7F2]">
              Medical Disclaimer
            </AppLink>
          </div>
        </div>
      </div>
    </div>
  );
}
