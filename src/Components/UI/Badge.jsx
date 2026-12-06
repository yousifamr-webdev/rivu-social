import React from "react";

/**
 * Notification pill badge (min 20px, 11.5px/700 white on --accent, caps at "9+").
 * Includes visually-hidden context for screen readers.
 */
export function Badge({ count, compact = false, className = "" }) {
  if (!count || count <= 0) return null;
  const label = count > 9 ? "9+" : String(count);

  if (compact) {
    return (
      <span
        className={`min-w-4 h-4 px-1 rounded-full text-[10px] font-bold leading-none tabular-nums inline-flex items-center justify-center ${className}`}
        style={{
          backgroundColor: "var(--accent)",
          color: "var(--on-accent)",
        }}
      >
        <span aria-hidden="true">{label}</span>
        <span className="sr-only-text">{count} unread</span>
      </span>
    );
  }

  return (
    <span
      className={`min-w-5 h-5 px-1.5 rounded-full text-[11.5px] font-bold leading-none tabular-nums inline-flex items-center justify-center ${className}`}
      style={{
        backgroundColor: "var(--accent)",
        color: "var(--on-accent)",
      }}
    >
      <span aria-hidden="true">{label}</span>
      <span className="sr-only-text">{count} unread</span>
    </span>
  );
}

/**
 * 8px coral dot for unread indicators (PDF p.14 & p.20).
 */
export function UnreadDot({ className = "", label = "Unread" }) {
  return (
    <span
      className={`w-2 h-2 rounded-full shrink-0 inline-block ${className}`}
      style={{ backgroundColor: "var(--accent)" }}
      aria-label={label}
    />
  );
}
