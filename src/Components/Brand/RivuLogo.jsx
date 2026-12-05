import React, { useId } from "react";

/**
 * Approved Concept 2B: The Interlocking Ribbon emblem.
 * Strictly preserves the 1:1 circular bounding box and coral-to-plum ribbon geometry.
 */
export function RivuEmblem({ size = 32, monochrome = false, tone = "auto", className = "" }) {
  const uid = useId().replace(/:/g, "");
  const gradA = `rivuGradA-${uid}`;
  const gradB = `rivuGradB-${uid}`;

  const monoFill =
    tone === "dark" ? "#FFFFFF" : tone === "light" ? "#3B0F3C" : "currentColor";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {!monochrome && (
        <defs>
          <linearGradient id={gradA} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F0544F" />
            <stop offset="52%" stopColor="#D93867" />
            <stop offset="100%" stopColor="#7B246D" />
          </linearGradient>
          <linearGradient id={gradB} x1="16" y1="56" x2="56" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7B246D" />
            <stop offset="100%" stopColor="#3D3B8E" />
          </linearGradient>
        </defs>
      )}
      <path
        d="M32 6C17.64 6 6 17.64 6 32c0 9.8 5.42 18.33 13.42 22.76a4 4 0 0 0 5.36-5.76C19.2 45.2 15.5 39.04 15.5 32c0-9.11 7.39-16.5 16.5-16.5 6.8 0 11.5 3.6 11.5 8.8 0 4.9-4.1 8.2-10.6 8.2H24a4 4 0 0 0-4 4v14.5a4 4 0 0 0 8 0V40.5h4.9c11.4 0 19.1-6.5 19.1-16.2C52 13.6 43.2 6 32 6Z"
        fill={monochrome ? monoFill : `url(#${gradA})`}
      />
      <path
        d="M51.2 19.5a26 26 0 0 1-8.9 35.1 4 4 0 0 1-4.3-6.7A18 18 0 0 0 45 24.4c3.2-2.6 5.1-3.8 6.2-4.9Z"
        fill={monochrome ? monoFill : `url(#${gradB})`}
        opacity={monochrome ? 0.85 : 1}
      />
      <path
        d="M34 39.5c4.2 4.3 7.8 9.2 11.6 14.2a4 4 0 0 0 6.4-4.8c-3.8-5.1-7.8-10.3-12.5-14.9"
        fill={monochrome ? monoFill : `url(#${gradA})`}
      />
    </svg>
  );
}

/**
 * Primary Rivu Logo Lockup (Horizontal or Stacked) with optional tagline.
 * Light surface wordmark: Deep Aubergine (#3B0F3C). Dark surface wordmark: Pure White (#FFFFFF).
 */
export function RivuLockup({
  variant = "horizontal",
  emblemSize = 30,
  showTagline = false,
  tone = "auto",
  className = "",
}) {
  const wordmarkColor =
    tone === "dark"
      ? "text-white"
      : tone === "light"
        ? "text-[#3B0F3C]"
        : "text-[#3B0F3C] dark:text-white";

  const taglineColor =
    tone === "dark"
      ? "text-white/75"
      : "text-[var(--text-muted)]";

  const gapPx = Math.round(emblemSize * 0.28);
  const wordmarkPx = Math.round(emblemSize * 0.78);

  return (
    <div
      className={`inline-flex ${variant === "stacked" ? "flex-col items-center text-center" : "flex-col"} ${className}`}
    >
      <div
        className={`inline-flex items-center ${variant === "stacked" ? "flex-col" : "flex-row"}`}
        style={{ gap: `${gapPx}px` }}
      >
        <RivuEmblem size={emblemSize} tone={tone} />
        <span
          className={`font-display font-extrabold lowercase tracking-[-0.03em] leading-none select-none ${wordmarkColor}`}
          style={{ fontSize: `${wordmarkPx}px` }}
        >
          rivu
        </span>
      </div>
      {showTagline && (
        <span
          className={`mt-2 text-xs font-medium tracking-[0.01em] ${taglineColor}`}
        >
          Every connection makes a ripple.
        </span>
      )}
    </div>
  );
}
