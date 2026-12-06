import React from "react";
import { AlertCircle } from "lucide-react";

/**
 * Empty & error state card (PDF p.22):
 * - padding 48px 24px, centered, 16px radius, 1px --border
 * - variant="empty": 72px ripple linework (--muted at 35/50/70% + 10px --accent dot)
 * - variant="error": alert circle icon in --danger
 */
export default function EmptyState({
  title,
  description,
  action,
  variant = "empty",
  className = "",
}) {
  return (
    <div
      className={`rounded-[var(--r-lg)] border py-12 px-6 text-center flex flex-col items-center justify-center ${className}`}
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
      }}
    >
      {variant === "error" ? (
        <div
          className="w-12 h-12 rounded-full border flex items-center justify-center mb-4"
          style={{
            backgroundColor: "var(--danger-tint)",
            borderColor: "color-mix(in srgb, var(--danger) 40%, transparent)",
            color: "var(--danger)",
          }}
          aria-hidden="true"
        >
          <AlertCircle className="w-6 h-6" strokeWidth={1.75} />
        </div>
      ) : (
        <svg
          width="72"
          height="72"
          viewBox="0 0 72 72"
          fill="none"
          className="mb-4 overflow-visible"
          aria-hidden="true"
        >
          <circle
            cx="36"
            cy="36"
            r="34"
            stroke="var(--muted)"
            strokeOpacity="0.35"
            strokeWidth="1"
            className="rivu-ripple-origin rivu-ripple-ring-3"
          />
          <circle
            cx="36"
            cy="36"
            r="23"
            stroke="var(--muted)"
            strokeOpacity="0.5"
            strokeWidth="1"
            className="rivu-ripple-origin rivu-ripple-ring-2"
          />
          <circle
            cx="36"
            cy="36"
            r="13"
            stroke="var(--muted)"
            strokeOpacity="0.7"
            strokeWidth="1"
            className="rivu-ripple-origin rivu-ripple-ring-1"
          />
          <circle
            cx="36"
            cy="36"
            r="5"
            stroke="var(--accent)"
            strokeWidth="1.25"
            className="rivu-ripple-origin rivu-ripple-emit"
          />
          <circle
            cx="36"
            cy="36"
            r="5"
            fill="var(--accent)"
            className="rivu-ripple-origin rivu-ripple-dot"
          />
        </svg>
      )}

      <h3
        className="font-display font-bold text-[18px] leading-[1.3] tracking-[-0.01em]"
        style={{ color: "var(--ink)" }}
      >
        {title}
      </h3>

      {description && (
        <p
          className="text-[15px] leading-[1.5] mt-2 max-w-[360px]"
          style={{ color: "var(--muted)" }}
        >
          {description}
        </p>
      )}

      {action && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {action}
        </div>
      )}
    </div>
  );
}
