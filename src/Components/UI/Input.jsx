import React, { forwardRef, useId } from "react";
import { AlertCircle } from "lucide-react";

/**
 * Accessible field label + error/helper wrapper matching PDF p.13.
 */
export function FieldWrapper({
  id,
  label,
  optional = false,
  error,
  helper,
  children,
  className = "",
}) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const msgId = `${fieldId}-msg`;

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={fieldId}
          className="block text-[13px] font-semibold leading-[1.4] mb-1.5"
          style={{ color: "var(--text)" }}
        >
          {label}
          {optional && (
            <span className="font-medium ml-1" style={{ color: "var(--muted)" }}>
              (optional)
            </span>
          )}
        </label>
      )}
      {typeof children === "function"
        ? children({
            id: fieldId,
            "aria-invalid": error ? "true" : undefined,
            "aria-describedby": error || helper ? msgId : undefined,
          })
        : children}
      {error ? (
        <p
          id={msgId}
          role="alert"
          aria-live="polite"
          className="mt-1.5 flex items-start gap-1.5 text-[12.5px] font-medium leading-[1.4] tracking-[0.01em]"
          style={{ color: "var(--danger)" }}
        >
          <AlertCircle className="w-3.5 h-3.5 mt-[2px] shrink-0" strokeWidth={1.9} />
          <span>{error}</span>
        </p>
      ) : helper ? (
        <p
          id={msgId}
          className="mt-1.5 text-[12.5px] font-medium leading-[1.4] tracking-[0.01em]"
          style={{ color: "var(--muted)" }}
        >
          {helper}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Rivu Input primitive (PDF p.13): 44px height, 12px radius, 15px Inter 400.
 */
export const Input = forwardRef(function Input(
  { className = "", error = false, rightAdornment = null, ...props },
  ref,
) {
  return (
    <div className="relative">
      <input
        ref={ref}
        aria-invalid={error ? "true" : props["aria-invalid"]}
        className={`rivu-field w-full h-11 rounded-[var(--r-md)] bg-[var(--surface)] border border-[var(--border-strong)] hover:border-[var(--faint)] disabled:opacity-60 disabled:bg-[var(--hover)] disabled:cursor-not-allowed text-[15px] font-normal text-[var(--text)] placeholder:text-[var(--faint)] transition-[border-color,box-shadow] duration-[100ms] ease-out ${
          rightAdornment ? "pl-[14px] pr-11" : "px-[14px]"
        } ${className}`}
        {...props}
      />
      {rightAdornment && (
        <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center">
          {rightAdornment}
        </div>
      )}
    </div>
  );
});

/**
 * Rivu Textarea primitive (PDF p.13): 12px radius, 15px Inter 400.
 */
export const Textarea = forwardRef(function Textarea(
  { className = "", error = false, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      aria-invalid={error ? "true" : props["aria-invalid"]}
      className={`rivu-field w-full rounded-[var(--r-md)] bg-[var(--surface)] border border-[var(--border-strong)] hover:border-[var(--faint)] disabled:opacity-60 disabled:bg-[var(--hover)] disabled:cursor-not-allowed px-[14px] py-3 text-[15px] font-normal leading-[1.55] text-[var(--text)] placeholder:text-[var(--faint)] transition-[border-color,box-shadow] duration-[100ms] ease-out ${className}`}
      {...props}
    />
  );
});

/**
 * Radio pills (44px high, 12px radius) matching PDF p.13 & p.26.
 */
export function RadioPills({ options, name, value, onChange, registerProps, error = false }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {options.map((opt) => {
        const inputProps = registerProps ? registerProps(opt.value) : {};
        const checked = value !== undefined ? value === opt.value : undefined;

        return (
          <label
            key={opt.value}
            className={`relative h-11 px-3.5 rounded-[var(--r-md)] bg-[var(--surface)] border flex items-center gap-2.5 text-[14px] font-medium cursor-pointer select-none transition-[border-color,box-shadow,background-color] duration-[120ms] ease-out has-[:checked]:border-[var(--focus)] has-[:checked]:shadow-[0_0_0_3px_var(--focus-ring)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--focus)] has-[:focus-visible]:outline-offset-2 ${
              error
                ? "border-[var(--danger)]"
                : "border-[var(--border-strong)] hover:border-[var(--faint)]"
            }`}
            style={{ color: "var(--text)" }}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={checked}
              onChange={onChange}
              className="peer sr-only"
              {...inputProps}
            />
            <span
              className="w-4 h-4 rounded-full border border-[var(--border-strong)] peer-checked:border-[var(--focus)] peer-checked:border-[5px] bg-[var(--surface)] transition-all shrink-0"
              aria-hidden="true"
            />
            <span>{opt.label}</span>
          </label>
        );
      })}
    </div>
  );
}
