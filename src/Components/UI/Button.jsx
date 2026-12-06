import React from "react";

const VARIANT_CLASSES = {
  primary:
    "bg-[var(--accent)] text-[var(--on-accent)] border border-transparent hover:bg-[var(--accent-hover)] active:bg-[var(--accent-press)]",
  secondary:
    "bg-transparent text-[var(--text)] border border-[var(--border-strong)] hover:bg-[var(--hover)]",
  ghost:
    "bg-transparent text-[var(--muted)] border border-transparent hover:bg-[var(--hover)] hover:text-[var(--text)]",
  danger:
    "bg-transparent text-[var(--danger)] border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] hover:bg-[var(--danger-tint)]",
  "danger-solid":
    "bg-[var(--danger)] text-[var(--on-accent)] border border-transparent hover:opacity-90",
};

const SIZE_CLASSES = {
  sm: "h-[34px] px-4 text-[14px]",
  md: "h-10 px-5 text-[14px]",
  lg: "h-12 px-7 text-[15px]",
};

const ICON_SIZE_CLASSES = {
  sm: "w-[34px] h-[34px] p-0",
  md: "w-10 h-10 p-0",
  lg: "w-12 h-12 p-0",
};

/**
 * 16px 1.5px-stroke spinner rotating at 700ms per PDF p.12.
 */
export function ButtonSpinner({ size = 16, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      className={`rivu-spin shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="1.5"
      />
      <path
        d="M14 8a6 6 0 0 0-6-6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Rivu Button primitive (PDF p.12):
 * variants: primary | secondary | ghost | danger | danger-solid
 * sizes: sm (34px) | md (40px) | lg (48px)
 */
export default function Button({
  variant = "primary",
  size = "md",
  iconOnly = false,
  loading = false,
  disabled = false,
  icon = null,
  rightIcon = null,
  className = "",
  type = "button",
  children,
  ...props
}) {
  const isDisabled = disabled || loading;
  const sizeClass = iconOnly ? ICON_SIZE_CLASSES[size] : SIZE_CLASSES[size];
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`rivu-hit-target inline-flex items-center justify-center gap-2 rounded-full font-semibold leading-none tracking-normal select-none cursor-pointer transition-[background-color,color,border-color,opacity,transform] duration-[120ms] ease-out active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none disabled:active:scale-100 ${sizeClass} ${variantClass} ${className}`}
      {...props}
    >
      {loading ? <ButtonSpinner size={16} /> : icon}
      {!iconOnly && children}
      {!loading && rightIcon}
    </button>
  );
}
