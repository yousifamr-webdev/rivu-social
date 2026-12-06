import dayjs from "dayjs";

/**
 * Format an ISO timestamp into a concise Rivu metadata label
 * (e.g. "Just now", "5m ago", "2h ago", "3d ago", or "Dec 5, 2026").
 */
export function formatRelativeTime(isoString) {
  if (!isoString) return "";
  const date = dayjs(isoString);
  if (!date.isValid()) return "";

  const diffSeconds = Math.max(0, dayjs().diff(date, "second"));
  if (diffSeconds < 60) return "Just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.format("MMM D, YYYY");
}

/**
 * Compact numeric formatting above 9,999 (e.g. 12.4K) per PDF p.34.
 */
export function formatCompactCount(count) {
  const num = Number(count) || 0;
  if (num < 10000) return num.toLocaleString();
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(num);
}
