import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  User,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { ROLE_DESCRIPTIONS, ROLE_LABELS, type UserRole } from "../types";
import { AppLink, BrandMark, DisclaimerNote } from "../components/ui/Shared";

const FOCUS_ROLES: UserRole[] = [
  "general_user",
  "pcos_user",
  "weight_management_user",
  "nutrition_student",
];

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.18 7.18 0 0 1 4.89 12c0-.79.14-1.57.38-2.29V6.62H1.29A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function AuthPage() {
  const {
    authReady,
    authLoading,
    needsEmailVerification,
    firebaseUser,
    currentUser,
    loginWithGoogle,
    loginWithEmail,
    signupWithEmail,
    resetPassword,
    resendVerificationEmail,
    refreshVerification,
    logout,
    selectFocusRole,
    navigate,
  } = useApp();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [updatingRole, setUpdatingRole] = useState<UserRole | null>(null);
  const [checkingVerify, setCheckingVerify] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfoMsg("");
    if (mode === "login") {
      const res = await loginWithEmail(email, password);
      if (!res.ok) {
        setError(res.error || "Unable to sign in.");
        return;
      }
      if (!res.unverified) {
        navigate("dashboard");
      }
    } else {
      const res = await signupWithEmail(name, email, password);
      if (!res.ok) {
        setError(res.error || "Unable to create account.");
        return;
      }
      setInfoMsg("Verification link sent! Please check your inbox before entering your dashboard.");
      setPassword("");
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setInfoMsg("");
    const res = await resetPassword(email);
    if (!res.ok) {
      setError(res.error || "Unable to send reset email.");
      return;
    }
    setInfoMsg("Password reset instructions have been sent to your email address.");
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setInfoMsg("");
    const res = await loginWithGoogle();
    if (!res.ok) {
      setError(res.error || "Unable to sign in with Google.");
      return;
    }
    navigate("dashboard");
  };

  const handleResendVerification = async () => {
    setError("");
    setInfoMsg("");
    const res = await resendVerificationEmail();
    if (!res.ok) {
      setError(res.error || "Could not resend email.");
      return;
    }
    setInfoMsg("A fresh verification email has been sent. Please check your inbox and spam folder.");
  };

  const handleRefreshVerification = async () => {
    setError("");
    setInfoMsg("");
    setCheckingVerify(true);
    try {
      const res = await refreshVerification();
      if (!res.ok) {
        setError(res.error || "Could not verify status.");
        return;
      }
      if (res.verified) {
        navigate("dashboard");
      } else {
        setInfoMsg("Still waiting for verification. Click the link in your email, then tap refresh again.");
      }
    } finally {
      setCheckingVerify(false);
    }
  };

  const handlePickFocus = async (role: UserRole) => {
    setUpdatingRole(role);
    try {
      await selectFocusRole(role);
    } finally {
      setUpdatingRole(null);
    }
  };

  const isElevatedRole =
    currentUser?.role === "admin" || currentUser?.role === "nutrition_professional";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Primary Auth Card */}
        <div className="lg:col-span-6 p-7 sm:p-9 rounded-2xl bg-white border border-[#E4DDD0] space-y-6">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-8 h-8" />
            <span className="font-display text-2xl font-semibold text-[#113526]">NutriCare</span>
          </div>

          {!authReady ? (
            <div className="py-10 flex items-center justify-center gap-2 text-sm text-[#4E6257]">
              <Loader2 className="w-4 h-4 animate-spin text-[#164431]" />
              Checking sign-in status...
            </div>
          ) : needsEmailVerification && firebaseUser ? (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4] space-y-2.5">
                <div className="flex items-center gap-2 text-[#113526] font-display text-xl font-semibold">
                  <MailCheck className="w-5 h-5 text-[#164431]" />
                  Verify your email address
                </div>
                <p className="text-sm text-[#3E554A] leading-relaxed">
                  We sent a verification link to <strong>{firebaseUser.email}</strong>. Click the link in your inbox to unlock your private health workspace and cloud sync.
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                  {error}
                </div>
              )}
              {infoMsg && (
                <div className="p-3 rounded-xl bg-[#EFF7F2] border border-[#CBE4D4] text-xs text-[#164431]">
                  {infoMsg}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleRefreshVerification}
                  disabled={checkingVerify}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#164431] hover:bg-[#0F3223] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {checkingVerify ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                  I've Verified — Continue
                </button>
                <button
                  type="button"
                  onClick={handleResendVerification}
                  className="px-4 py-2.5 rounded-xl border border-[#D4CCC0] hover:bg-[#F2EDE3] text-[#113526] text-sm font-medium cursor-pointer"
                >
                  Resend Email
                </button>
              </div>

              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#647A6F] hover:text-[#113526] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out and use another account
              </button>
            </div>
          ) : currentUser ? (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-[#EFF7F2] border border-[#CBE4D4] flex items-center gap-3.5">
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full object-cover border border-[#CBE4D4]"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[#164431] text-white font-display text-lg font-semibold flex items-center justify-center">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-semibold text-[#113526] truncate">{currentUser.name}</p>
                  <p className="text-xs text-[#445A50] truncate">{currentUser.email}</p>
                  <p className="text-xs font-semibold text-[#164431] mt-0.5 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {ROLE_LABELS[currentUser.role]}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <AppLink
                  to={currentUser.role === "admin" ? "admin" : "dashboard"}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#164431] hover:bg-[#0F3223] text-white text-sm font-semibold"
                >
                  Open {currentUser.role === "admin" ? "Admin Console" : "Dashboard"}
                  <ArrowRight className="w-4 h-4" />
                </AppLink>
                <button
                  onClick={logout}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D4CCC0] hover:bg-[#F2EDE3] text-[#113526] text-sm font-medium cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F2EDE3]">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError("");
                    setInfoMsg("");
                  }}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                    mode === "login" ? "bg-white text-[#113526] shadow-sm" : "text-[#4E6257]"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setError("");
                    setInfoMsg("");
                  }}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                    mode === "signup" ? "bg-white text-[#113526] shadow-sm" : "text-[#4E6257]"
                  }`}
                >
                  Create Account
                </button>
              </div>

              <div>
                <h1 className="font-display text-2xl font-semibold text-[#113526]">
                  {mode === "login" ? "Welcome back" : "Create your NutriCare account"}
                </h1>
                <p className="text-sm text-[#4E6257] mt-1">
                  {mode === "login"
                    ? "Sign in with your email and password or Google account to sync your wellness tracker."
                    : "Sign up with your email to save your food diary, weight trends, PCOS logs, and meal plans."}
                </p>
              </div>

              <form onSubmit={handleEmailSubmit} className="space-y-4">
                {mode === "signup" && (
                  <div>
                    <label className="block text-xs font-semibold text-[#294035] mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#647A6F] absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Fatima Noor"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D7CFC1] bg-[#FBF9F5] text-sm focus:bg-white focus:border-[#164431] outline-none"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#294035] mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#647A6F] absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D7CFC1] bg-[#FBF9F5] text-sm focus:bg-white focus:border-[#164431] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-[#294035]">
                      Password
                    </label>
                    {mode === "login" && (
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        disabled={authLoading}
                        className="text-xs font-medium text-[#164431] hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#647A6F] absolute left-3.5 top-3" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === "login" ? "Enter your password" : "Minimum 6 characters"}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D7CFC1] bg-[#FBF9F5] text-sm focus:bg-white focus:border-[#164431] outline-none"
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                    {error}
                  </div>
                )}
                {infoMsg && (
                  <div className="p-3 rounded-xl bg-[#EFF7F2] border border-[#CBE4D4] text-xs text-[#164431]">
                    {infoMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-[#164431] hover:bg-[#0F3223] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {mode === "login" ? "Sign In" : "Create Account"}
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-1 border-t border-[#E4DDD0]" />
                <span className="px-3 text-[11px] font-medium text-[#647A6F]">or</span>
                <div className="flex-1 border-t border-[#E4DDD0]" />
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={authLoading}
                className="w-full py-2.5 px-5 rounded-xl bg-white hover:bg-[#FBF9F5] border border-[#D4CCC0] hover:border-[#164431] text-[#113526] text-sm font-semibold flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-60"
              >
                <GoogleIcon />
                Continue with Google
              </button>

              <p className="text-[11px] text-[#647A6F] leading-relaxed">
                Protected by Firebase Authentication and Cloud Firestore security rules. New email accounts require email verification before accessing cloud storage.
              </p>
            </div>
          )}
        </div>

        {/* Wellness Focus Selector */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <p className="text-xs font-semibold text-[#2E7858] mb-1.5">
              Personalized Dashboard Experience
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#113526]">
              Choose your wellness focus
            </h2>
            <p className="text-sm text-[#4E6257] mt-1.5">
              {currentUser
                ? isElevatedRole
                  ? "Your account holds an elevated role managed by platform administrators."
                  : "Pick the focus that best fits your goals. Elevated roles (Nutrition Professional & Admin) are granted by administrators."
                : "After signing in and verifying your email, select your primary wellness focus to tailor your dashboard."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {FOCUS_ROLES.map((r) => {
              const isSelected = currentUser?.role === r;
              const disabled = !currentUser || isElevatedRole || updatingRole !== null;
              return (
                <button
                  key={r}
                  type="button"
                  disabled={disabled}
                  onClick={() => handlePickFocus(r)}
                  className={`text-left p-4 rounded-2xl border transition-colors flex flex-col justify-between ${
                    isSelected
                      ? "bg-[#EFF7F2] border-[#164431]"
                      : "bg-white border-[#E4DDD0] hover:border-[#164431]/60"
                  } ${disabled ? "opacity-75 cursor-default" : "cursor-pointer"}`}
                >
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#113526] flex items-center justify-between gap-2">
                      <span>{ROLE_LABELS[r]}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-[#164431] shrink-0" />}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#4E6257] leading-relaxed">
                      {ROLE_DESCRIPTIONS[r]}
                    </p>
                  </div>
                  <span className="mt-3 text-[11px] font-semibold text-[#164431]">
                    {updatingRole === r
                      ? "Saving..."
                      : isSelected
                      ? "Active focus"
                      : currentUser && !isElevatedRole
                      ? "Set as my focus"
                      : "Available after sign-in"}
                  </span>
                </button>
              );
            })}
          </div>

          <DisclaimerNote compact />
        </div>
      </div>
    </div>
  );
}
