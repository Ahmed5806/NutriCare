import { useState, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { AlertCircle, CheckCircle2, Info, Leaf, X } from "lucide-react";
import { getPagePath, useApp } from "../../context/AppContext";
import type { PageId } from "../../types";

export interface AppLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: PageId;
  onNavigate?: () => void;
}

export function AppLink({ to, onNavigate, onClick, children, ...rest }: AppLinkProps) {
  const { navigate } = useApp();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey
    ) {
      return;
    }
    e.preventDefault();
    navigate(to);
    if (onNavigate) onNavigate();
  };

  return (
    <a href={getPagePath(to)} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

export function BrandMark({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#164431" />
      <path
        d="M22.5 8.5C15.5 8.5 9.5 13 9.5 22.5C18.5 22.5 23 17 22.5 8.5Z"
        fill="#E2F0E7"
      />
      <path
        d="M11 21C14 17.5 17 14.5 20.5 11"
        stroke="#164431"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="15.5" cy="17.5" r="1.2" fill="#164431" />
    </svg>
  );
}

export function SafeImage({
  src,
  alt,
  className = "",
  fallbackLabel,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFF7F2] via-[#F2EDE3] to-[#E2F0E7] text-[#164431] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Leaf className="w-7 h-7 opacity-60 mb-2" />
        <span className="text-xs font-medium text-[#4A6156] text-center px-3 line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function DisclaimerNote({
  text = "Educational guidance only: NutriCare provides evidence-based nutrition information and estimated calculations. It does not diagnose diseases, prescribe medication, or replace care from a qualified physician or registered dietitian.",
  compact = false,
}: {
  text?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl bg-[#F2EDE3] border border-[#E4DDD0] text-[#3E5248] ${
        compact ? "px-3.5 py-2.5 text-xs" : "px-4 py-3 text-sm"
      }`}
    >
      <Info className="w-4 h-4 text-[#164431] shrink-0 mt-0.5" />
      <p className="leading-relaxed">{text}</p>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-6 border-b border-[#E4DDD0] mb-8">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="text-xs font-semibold tracking-wide text-[#2E7858] mb-2">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#113526] tracking-tight text-balance">
          {title}
        </h1>
        <p className="mt-2.5 text-[#4E6257] text-[15px] leading-relaxed">
          {description}
        </p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)]">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-start gap-2.5 rounded-xl px-4 py-3 shadow-lg border text-sm ${
            t.tone === "error"
              ? "bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]"
              : t.tone === "info"
              ? "bg-[#F2EDE3] border-[#E4DDD0] text-[#113526]"
              : "bg-[#113526] border-[#1F5B42] text-white"
          }`}
        >
          {t.tone === "error" ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          ) : t.tone === "info" ? (
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#A7D7BA]" />
          )}
          <span className="flex-1 leading-snug">{t.text}</span>
          <button
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="opacity-70 hover:opacity-100 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
