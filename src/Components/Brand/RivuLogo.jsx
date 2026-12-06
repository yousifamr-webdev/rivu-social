import React from "react";
import { useTheme } from "../../Context/ThemeContext";

/**
 * Official Rivu emblem (Interlocking Ribbon) rendered from static brand SVG assets.
 * Uses emblem-small-color.svg at <= 32px for crisp ribbon legibility.
 */
export function RivuEmblem({ size = 32, alt = "Rivu", className = "" }) {
  const src = size <= 32 ? "/brand/emblem-small-color.svg" : "/brand/emblem-color.svg";

  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      draggable={false}
      className={`shrink-0 block select-none ${className}`}
      style={{ width: `${size}px`, height: `${size}px` }}
    />
  );
}

/**
 * Official Rivu horizontal lockup rendered from static brand SVG assets.
 * Never rebuilds the wordmark as live text or recolors via CSS.
 */
export function RivuLockup({
  height = 34,
  tone = "auto",
  compactBelow340 = false,
  className = "",
}) {
  const { theme } = useTheme();
  const resolvedTone = tone === "auto" ? (theme === "dark" ? "dark" : "light") : tone;
  const src =
    resolvedTone === "dark"
      ? "/brand/logo-horizontal-dark.svg"
      : "/brand/logo-horizontal-light.svg";

  if (compactBelow340) {
    return (
      <span className={`inline-flex items-center shrink-0 ${className}`}>
        <img
          src={src}
          alt="Rivu"
          draggable={false}
          className="hidden min-[340px]:block w-auto select-none"
          style={{ height: `${height}px` }}
        />
        <img
          src="/brand/emblem-small-color.svg"
          alt="Rivu"
          width={height}
          height={height}
          draggable={false}
          className="block min-[340px]:hidden select-none"
          style={{ width: `${height}px`, height: `${height}px` }}
        />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt="Rivu"
      draggable={false}
      className={`block w-auto shrink-0 select-none ${className}`}
      style={{ height: `${height}px` }}
    />
  );
}
