import React from "react";

/**
 * Rivu Segmented Tabs primitive (PDF p.14 & p.20):
 * - variant="default": pill track (--surface + 1px --border, p-1), items 32px high, active --tab-bg (#3B0F3C light, #7B246D dark) with --tab-text (#FFFFFF).
 * - variant="compact": 28px items inside --hover track, active on --surface with 1px shadow (for Appearance Light | Dark control).
 */
export default function SegmentedTabs({
  tabs,
  value,
  onChange,
  ariaLabel,
  variant = "default",
  className = "",
}) {
  if (variant === "compact") {
    return (
      <div
        role="group"
        aria-label={ariaLabel}
        className={`inline-flex items-center p-[3px] rounded-full border ${className}`}
        style={{
          backgroundColor: "var(--hover)",
          borderColor: "var(--border)",
        }}
      >
        {tabs.map((tab) => {
          const active = value === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(tab.key)}
              className="h-7 px-3 rounded-full text-[12.5px] font-semibold leading-none inline-flex items-center gap-1.5 cursor-pointer transition-[background-color,color] duration-[120ms] ease-out"
              style={
                active
                  ? {
                      backgroundColor: "var(--surface)",
                      color: "var(--text)",
                      boxShadow: "0 1px 2px rgba(18,21,54,0.12)",
                    }
                  : {
                      backgroundColor: "transparent",
                      color: "var(--muted)",
                    }
              }
            >
              {Icon && <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap items-center gap-1 p-1 rounded-full border ${className}`}
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
      }}
    >
      {tabs.map((tab) => {
        const active = value === tab.key;
        const Icon = tab.icon;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.key)}
            className={`h-8 px-3.5 min-[460px]:px-4 rounded-full text-[14px] font-semibold leading-none whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer transition-[background-color,color,transform] duration-[120ms] ease-out active:scale-[0.98] ${
              active
                ? ""
                : "hover:bg-[var(--hover)] hover:text-[var(--text)]"
            }`}
            style={
              active
                ? {
                    backgroundColor: "var(--tab-bg)",
                    color: "var(--tab-text)",
                  }
                : {
                    color: "var(--muted)",
                  }
            }
          >
            {Icon && <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
