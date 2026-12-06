import React from "react";
import { Moon, Sun } from "lucide-react";
import { RivuLockup } from "../Brand/RivuLogo";
import { useTheme } from "../../Context/ThemeContext";
import Button from "../UI/Button";

/**
 * Split-Screen Auth Shell (PDF p.25, p.26, p.33):
 * - >= 1200px: Brand panel 46% (--brand-panel #121536), form side 54% on --bg
 * - 900-1199px: Brand panel 40%, form side 60%
 * - < 900px: Single column, 160px header band with dark lockup (28px) + headline (24px)
 * - Form card: 440px (login) / 520px (register), padding 40px (24px mobile), radius 16
 */
export default function AuthShell({
  title,
  subtitle,
  cardSize = "login",
  children,
}) {
  const { theme, toggleTheme } = useTheme();
  const cardWidthClass =
    cardSize === "register" ? "max-w-[520px]" : "max-w-[440px]";

  return (
    <div
      className="min-h-screen flex flex-col min-[900px]:flex-row"
      style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
    >
      {/* Mobile (< 900px) 160px Brand Header Band (PDF p.25 & p.33) */}
      <header
        className="min-[900px]:hidden relative overflow-hidden min-h-[160px] px-6 py-5 flex flex-col justify-between text-white"
        style={{ backgroundColor: "var(--brand-panel)" }}
        aria-label="Rivu brand header"
      >
        <svg
          className="pointer-events-none absolute -right-14 -bottom-14 w-[240px] h-[240px]"
          viewBox="0 0 240 240"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="120" cy="120" r="55" stroke="#FFFFFF" strokeOpacity="0.09" strokeWidth="1" className="rivu-auth-arc rivu-auth-arc-1" />
          <circle cx="120" cy="120" r="85" stroke="#FFFFFF" strokeOpacity="0.09" strokeWidth="1" className="rivu-auth-arc rivu-auth-arc-2" />
          <circle cx="120" cy="120" r="115" stroke="#FFFFFF" strokeOpacity="0.09" strokeWidth="1" className="rivu-auth-arc rivu-auth-arc-3" />
        </svg>

        <div className="relative z-10 flex items-center justify-between">
          <RivuLockup height={28} tone="dark" />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="rivu-hit-target w-10 h-10 rounded-full border border-white/20 bg-white/10 text-white inline-flex items-center justify-center cursor-pointer transition-colors hover:bg-white/15"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4" strokeWidth={1.75} />
            ) : (
              <Moon className="w-4 h-4" strokeWidth={1.75} />
            )}
          </button>
        </div>

        <h2 className="relative z-10 font-display font-extrabold text-[24px] leading-[1.25] tracking-[-0.02em] text-white mt-4">
          Every connection makes a ripple.
        </h2>
      </header>

      {/* Desktop/Tablet (>= 900px) Brand Showcase Panel (40% at 900-1199, 46% at >= 1200) */}
      <section
        className="hidden min-[900px]:flex min-[900px]:w-[40%] min-[1200px]:w-[46%] shrink-0 relative overflow-hidden flex-col justify-between p-10 text-white"
        style={{ backgroundColor: "var(--brand-panel)" }}
        aria-label="Rivu brand introduction"
      >
        <svg
          className="pointer-events-none absolute -right-24 -bottom-24 w-[540px] h-[540px]"
          viewBox="0 0 540 540"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="270" cy="270" r="110" stroke="#FFFFFF" strokeOpacity="0.09" strokeWidth="1" className="rivu-auth-arc rivu-auth-arc-1" />
          <circle cx="270" cy="270" r="165" stroke="#FFFFFF" strokeOpacity="0.09" strokeWidth="1" className="rivu-auth-arc rivu-auth-arc-2" />
          <circle cx="270" cy="270" r="220" stroke="#FFFFFF" strokeOpacity="0.09" strokeWidth="1" className="rivu-auth-arc rivu-auth-arc-3" />
          <circle cx="270" cy="270" r="268" stroke="#FFFFFF" strokeOpacity="0.09" strokeWidth="1" className="rivu-auth-arc rivu-auth-arc-4" />
        </svg>

        <div className="relative z-10">
          <RivuLockup height={40} tone="dark" />
        </div>

        <div className="relative z-10 max-w-[460px] space-y-5">
          <h2 className="font-display font-extrabold text-[40px] min-[1200px]:text-[48px] leading-[1.1] tracking-[-0.02em] text-white">
            Every connection makes a ripple.
          </h2>
          <p className="text-[17px] leading-[1.55] text-white/75">
            Share moments, join thoughtful threads, and discover genuine voices in a calm,
            uncluttered social space.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {["Focused stream", "Threads & replies", "Saved bookmarks"].map((pill) => (
              <span
                key={pill}
                className="h-8 px-3.5 rounded-full text-[13px] font-medium border border-white/15 bg-white/5 text-white/85 inline-flex items-center"
              >
                {pill}
              </span>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-[12.5px] font-medium text-white/55">
          Rivu Social Platform · Built on Route Posts API
        </p>
      </section>

      {/* Right Form Panel */}
      <section className="relative flex-1 flex flex-col justify-between p-4 sm:p-6 min-[900px]:p-10">
        {/* Top-right 40px secondary icon theme toggle (PDF p.25) */}
        <div className="hidden min-[900px]:flex justify-end">
          <Button
            variant="secondary"
            size="md"
            iconOnly
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            icon={
              theme === "dark" ? (
                <Sun className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <Moon className="w-4 h-4" strokeWidth={1.75} />
              )
            }
          />
        </div>

        <div className={`rivu-enter w-full ${cardWidthClass} mx-auto my-auto min-[900px]:my-auto`}>
          <div
            className="rounded-[var(--r-lg)] border p-6 min-[900px]:p-10"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <div className="mb-6">
              <h1
                className="font-display font-extrabold text-[24px] min-[900px]:text-[28px] leading-[1.2] tracking-[-0.02em]"
                style={{ color: "var(--ink)" }}
              >
                {title}
              </h1>
              {subtitle && (
                <p
                  className="text-[15px] leading-[1.5] mt-1.5"
                  style={{ color: "var(--muted)" }}
                >
                  {subtitle}
                </p>
              )}
            </div>
            {children}
          </div>
        </div>

      </section>
    </div>
  );
}
