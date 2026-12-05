import React from "react";

/**
 * 6A Minimal Ripple Linework empty state.
 * Uses 1px concentric arcs in Ink Muted with a single Sunset Coral focal dot.
 */
export default function EmptyState({ title, description, action }) {
  return (
    <div
      className="rounded-2xl border p-8 text-center flex flex-col items-center justify-center"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <svg
        width="76"
        height="76"
        viewBox="0 0 76 76"
        fill="none"
        className="mb-4"
        aria-hidden="true"
      >
        <circle
          cx="38"
          cy="38"
          r="34"
          stroke="var(--text-muted)"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <circle
          cx="38"
          cy="38"
          r="24"
          stroke="var(--text-muted)"
          strokeOpacity="0.34"
          strokeWidth="1"
        />
        <circle
          cx="38"
          cy="38"
          r="14"
          stroke="var(--text-muted)"
          strokeOpacity="0.48"
          strokeWidth="1"
        />
        <circle cx="38" cy="38" r="5" fill="var(--rivu-coral)" />
      </svg>
      <h3
        className="font-display font-bold text-base"
        style={{ color: "var(--text-primary)" }}
      >
        {title}
      </h3>
      {description && (
        <p
          className="text-sm mt-1.5 max-w-sm leading-relaxed"
          style={{ color: "var(--text-muted)" }}
        >
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
