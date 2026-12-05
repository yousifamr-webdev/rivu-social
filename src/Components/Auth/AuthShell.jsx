import React from "react";
import { Moon, Sun } from "lucide-react";
import { RivuLockup } from "../Brand/RivuLogo";
import { useTheme } from "../../Context/ThemeContext";

/**
 * 2A Split-Screen Auth Shell: Midnight Navy (#121536) showcase panel with
 * concentric ripple arcs on desktop, paired with a clean Rivu auth card.
 */
export default function AuthShell({ title, subtitle, children }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div
      className="min-h-screen grid grid-cols-1 lg:grid-cols-12"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      {/* Left Brand Showcase Panel (Midnight Navy #121536) */}
      <section
        className="hidden lg:flex lg:col-span-5 xl:col-span-5 relative overflow-hidden flex-col justify-between p-10 xl:p-14 text-white"
        style={{ backgroundColor: "#121536" }}
        aria-label="Rivu brand introduction"
      >
        {/* Subtle 1px concentric ripple arcs (6%-10% opacity, decorative only) */}
        <svg
          className="pointer-events-none absolute -right-24 -bottom-24 w-[520px] h-[520px]"
          viewBox="0 0 520 520"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="260" cy="260" r="100" stroke="#FFFFFF" strokeOpacity="0.10" strokeWidth="1" />
          <circle cx="260" cy="260" r="155" stroke="#FFFFFF" strokeOpacity="0.08" strokeWidth="1" />
          <circle cx="260" cy="260" r="210" stroke="#FFFFFF" strokeOpacity="0.07" strokeWidth="1" />
          <circle cx="260" cy="260" r="258" stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1" />
        </svg>

        <div className="relative z-10">
          <RivuLockup variant="horizontal" emblemSize={36} tone="dark" />
        </div>

        <div className="relative z-10 max-w-md space-y-5">
          <h2 className="font-display font-extrabold text-3xl xl:text-4xl leading-[1.15] tracking-[-0.02em] text-white">
            Every connection makes a ripple.
          </h2>
          <p className="text-base leading-relaxed text-white/75">
            Share moments, join thoughtful threads, and discover genuine voices in a calm,
            uncluttered social space.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {["Focused stream", "Threads & replies", "Saved bookmarks"].map((pill) => (
              <span
                key={pill}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium border border-white/15 bg-white/5 text-white/85"
              >
                {pill}
              </span>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/55">
          Rivu Social Platform · Built on Route Posts API
        </p>
      </section>

      {/* Right Auth Form Panel */}
      <section className="lg:col-span-7 flex flex-col justify-between p-5 sm:p-8 lg:p-12">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <RivuLockup variant="horizontal" emblemSize={28} />
          </div>
          <div className="hidden lg:block" />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="w-10 h-10 rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)]"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <div className="w-full max-w-md mx-auto my-8">
          <div className="lg:hidden mb-6 text-center">
            <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
              Every connection makes a ripple.
            </p>
          </div>

          <div
            className="rounded-2xl border p-6 sm:p-8"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="mb-6">
              <h1
                className="font-display font-extrabold text-[28px] leading-[1.2] tracking-[-0.02em]"
                style={{ color: "var(--text-primary)" }}
              >
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm mt-1.5 leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {subtitle}
                </p>
              )}
            </div>
            {children}
          </div>
        </div>

        <div className="text-center text-xs" style={{ color: "var(--text-muted)" }}>
          Every connection makes a ripple.
        </div>
      </section>
    </div>
  );
}
