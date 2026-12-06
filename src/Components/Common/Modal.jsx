import React, { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import Button from "../UI/Button";

const SIZE_WIDTHS = {
  sm: "min-[900px]:max-w-[380px]",
  edit: "min-[900px]:max-w-[460px]",
  default: "min-[900px]:max-w-[520px]",
};

/**
 * Accessible Rivu Modal / Mobile Bottom Sheet (PDF p.21 & p.33 & p.34):
 * - >= 900px: centered dialog, radius 16, padding 24, widths 520 / 460 / 380
 * - < 900px: full-width bottom sheet, radius 16 16 0 0, max-height 90vh, 16px padding + safe-area inset, 36x4 drag handle
 * - --overlay + 2px backdrop blur, click or Esc closes, focus trapped & returned to trigger
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "default",
}) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement;

    const focusTimer = requestAnimationFrame(() => {
      const container = dialogRef.current;
      if (!container) return;
      const focusable = container.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        container.focus();
      }
    });

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onClose?.();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      cancelAnimationFrame(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === "function") {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const widthClass = SIZE_WIDTHS[size] || SIZE_WIDTHS.default;

  return (
    <div
      className="rivu-overlay-in fixed inset-0 z-50 flex items-end min-[900px]:items-center justify-center min-[900px]:p-4 backdrop-blur-[2px]"
      style={{ backgroundColor: "var(--overlay)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : "Dialog"}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`rivu-sheet-in min-[900px]:rivu-modal-in w-full ${widthClass} min-[900px]:max-w-[calc(100vw-32px)] rounded-t-[var(--r-lg)] rounded-b-none min-[900px]:rounded-[var(--r-lg)] border border-b-0 min-[900px]:border-b p-4 pb-[calc(16px+env(safe-area-inset-bottom))] min-[900px]:p-6 max-h-[90vh] overflow-y-auto focus:outline-none`}
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: "var(--shadow-modal)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle (36x4) */}
        <div
          className="min-[900px]:hidden w-9 h-1 rounded-full mx-auto mb-3"
          style={{ backgroundColor: "var(--border-strong)" }}
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-3 mb-4">
          <h2
            id={titleId}
            className="font-display font-bold text-[20px] leading-[1.3] tracking-[-0.015em]"
            style={{ color: "var(--ink)" }}
          >
            {title}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            onClick={onClose}
            aria-label="Close"
            icon={<X className="w-[18px] h-[18px]" strokeWidth={1.75} />}
          />
        </div>

        {children}
      </div>
    </div>
  );
}
