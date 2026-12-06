import React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";

const TONE_MAP = {
  error: {
    bg: "var(--danger-tint)",
    color: "var(--danger)",
    border: "color-mix(in srgb, var(--danger) 45%, transparent)",
    Icon: AlertCircle,
    role: "alert",
  },
  success: {
    bg: "var(--success-tint)",
    color: "var(--success)",
    border: "color-mix(in srgb, var(--success) 45%, transparent)",
    Icon: CheckCircle2,
    role: "status",
  },
  warn: {
    bg: "var(--warn-tint)",
    color: "var(--warn)",
    border: "color-mix(in srgb, var(--warn) 45%, transparent)",
    Icon: AlertTriangle,
    role: "alert",
  },
};

/**
 * Rivu Inline Alert primitive (PDF p.21):
 * radius 12, padding 12 14, icon 18, 14/500, tinted fill + 45% border.
 */
export default function Alert({ tone = "error", children, action = null, className = "" }) {
  const cfg = TONE_MAP[tone] || TONE_MAP.error;
  const { Icon } = cfg;

  return (
    <div
      role={cfg.role}
      aria-live="polite"
      className={`rounded-[var(--r-md)] border px-[14px] py-3 flex items-center justify-between gap-3 text-[14px] font-medium leading-[1.4] ${className}`}
      style={{
        backgroundColor: cfg.bg,
        borderColor: cfg.border,
        color: cfg.color,
      }}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <Icon className="w-[18px] h-[18px] shrink-0 mt-[1px]" strokeWidth={1.75} />
        <span className="min-w-0 break-words">{children}</span>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
