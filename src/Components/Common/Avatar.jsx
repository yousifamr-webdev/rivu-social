import React, { useEffect, useState } from "react";

const AVATAR_BG_TOKENS = [
  "var(--avatar-0)",
  "var(--avatar-1)",
  "var(--avatar-2)",
  "var(--avatar-3)",
  "var(--avatar-4)",
  "var(--avatar-5)",
];

function hashSeed(seed) {
  const str = String(seed || "");
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % AVATAR_BG_TOKENS.length;
}

/**
 * Circular user avatar (PDF p.14):
 * - Sizes: 24, 28, 32, 40, 44, 56, 88
 * - Photo cover with 1px inset border
 * - Fallback: flat solid fill (from 6-color hash palette) + Plus Jakarta Sans 700 initials
 */
export default function Avatar({
  src,
  name = "",
  userId = "",
  size = 40,
  className = "",
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "?";

  const showImg = Boolean(src) && !failed;
  const fallbackBg = AVATAR_BG_TOKENS[hashSeed(userId || name)];

  return (
    <div
      className={`rounded-full overflow-hidden shrink-0 inline-flex items-center justify-center font-display font-bold select-none relative ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: showImg ? "var(--hover)" : fallbackBg,
        color: "var(--on-accent)",
        fontSize: `${Math.max(10, Math.round(size * 0.36))}px`,
        lineHeight: 1,
      }}
    >
      {showImg ? (
        <img
          src={src}
          alt={name || ""}
          className="w-full h-full object-cover block"
          onError={() => setFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
      <span
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{ boxShadow: "inset 0 0 0 1px var(--border)" }}
        aria-hidden="true"
      />
    </div>
  );
}
