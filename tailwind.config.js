// Tailwind theme extension merged from brand/Implementation/tailwind.snippet.js.
// Colors read CSS variables from src/styles/tokens.css so light/dark switch via [data-theme].
export default {
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        border: "var(--border)",
        "border-strong": "var(--border-strong)",
        hover: "var(--hover)",
        ink: "var(--ink)",
        text: "var(--text)",
        muted: "var(--muted)",
        faint: "var(--faint)",
        accent: {
          DEFAULT: "var(--accent)",
          hover: "var(--accent-hover)",
          press: "var(--accent-press)",
          text: "var(--accent-text)",
          tint: "var(--accent-tint)",
        },
        link: "var(--link)",
        focus: "var(--focus)",
        plum: "var(--plum)",
        danger: "var(--danger)",
        success: "var(--success)",
        warn: "var(--warn)",
        brand: {
          navy: "#121536",
          aubergine: "#3B0F3C",
          indigo: "#3D3B8E",
          rose: "#D93867",
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        ui: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        sm: "8px",
        md: "12px",
        lg: "16px",
        menu: "14px",
        pill: "9999px",
      },
      boxShadow: {
        menu: "var(--shadow)",
        modal: "var(--shadow-modal)",
      },
      spacing: {
        rail: "240px",
        feed: "620px",
        "right-rail": "300px",
      },
    },
  },
};
