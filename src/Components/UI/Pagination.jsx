import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "./Button";

/**
 * Rivu Pagination Bar (PDF p.33 & p.34):
 * - Full bar on desktop/tablet; compact Previous/Next with centered page text on mobile.
 * - Uses tabular-nums for page numbers.
 */
export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  prevLabel = "Previous",
  nextLabel = "Next",
  compact = false,
  className = "",
}) {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <div
      className={`rounded-[var(--r-lg)] border px-3 sm:px-4 py-3 flex items-center justify-between gap-2 ${className}`}
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
      }}
    >
      <Button
        variant="secondary"
        size="sm"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        icon={<ChevronLeft className="w-4 h-4" strokeWidth={1.75} />}
        className={compact ? "!px-3" : "!px-3 sm:!px-4"}
      >
        <span>{prevLabel}</span>
      </Button>

      <span
        className="text-[13px] font-medium tabular-nums text-center"
        style={{ color: "var(--muted)" }}
      >
        Page {currentPage} of {totalPages}
      </span>

      <Button
        variant="secondary"
        size="sm"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        rightIcon={<ChevronRight className="w-4 h-4" strokeWidth={1.75} />}
        className={compact ? "!px-3" : "!px-3 sm:!px-4"}
      >
        <span>{nextLabel}</span>
      </Button>
    </div>
  );
}
