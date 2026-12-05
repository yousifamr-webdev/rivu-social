import React, { useState } from "react";

/**
 * Circular user avatar with graceful fallback initials.
 */
export default function Avatar({ src, name = "", size = 40, className = "" }) {
  const [failed, setFailed] = useState(false);

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "?";

  const showImg = Boolean(src) && !failed;

  return (
    <div
      className={`rounded-full overflow-hidden shrink-0 inline-flex items-center justify-center font-semibold select-none border ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: "var(--rivu-coral-soft)",
        borderColor: "var(--border-subtle)",
        color: "var(--rivu-coral)",
        fontSize: `${Math.max(12, Math.round(size * 0.36))}px`,
      }}
    >
      {showImg ? (
        <img
          src={src}
          alt={name ? `${name}'s avatar` : "User avatar"}
          className="w-full h-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}
