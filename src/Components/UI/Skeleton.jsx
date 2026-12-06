import React from "react";

/**
 * Base skeleton shimmer block (1.4s linear shimmer, static under prefers-reduced-motion).
 */
export function SkeletonBlock({ className = "", style = {} }) {
  return (
    <div
      aria-hidden="true"
      className={`rivu-skeleton rounded-[var(--r-sm)] ${className}`}
      style={style}
    />
  );
}

/**
 * Skeleton mirroring a Rivu PostCard (PDF p.16).
 */
export function PostCardSkeleton({ showMedia = true }) {
  return (
    <div
      aria-hidden="true"
      className="rounded-[var(--r-lg)] border p-4 min-[900px]:p-5 space-y-3"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
      }}
    >
      <div className="flex items-center gap-3">
        <SkeletonBlock className="w-10 h-10 rounded-full shrink-0" />
        <div className="space-y-1.5 flex-1">
          <SkeletonBlock className="h-3.5 w-36" />
          <SkeletonBlock className="h-3 w-24" />
        </div>
      </div>
      <div className="space-y-2 pt-1">
        <SkeletonBlock className="h-3.5 w-11/12" />
        <SkeletonBlock className="h-3.5 w-2/3" />
      </div>
      {showMedia && (
        <SkeletonBlock className="h-44 w-full rounded-[var(--r-md)]" />
      )}
    </div>
  );
}

/**
 * Skeleton mirroring Suggested People rows (PDF p.20).
 */
export function SuggestedUsersSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-3">
      {[1, 2, 3, 4, 5].map((n) => (
        <div key={n} className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <SkeletonBlock className="w-10 h-10 rounded-full shrink-0" />
            <div className="space-y-1.5 flex-1">
              <SkeletonBlock className="h-3.5 w-24" />
              <SkeletonBlock className="h-3 w-16" />
            </div>
          </div>
          <SkeletonBlock className="h-[34px] w-20 rounded-full shrink-0" />
        </div>
      ))}
    </div>
  );
}

/**
 * Skeleton mirroring Notification rows (PDF p.20).
 */
export function NotificationsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-[var(--r-lg)] border overflow-hidden divide-y"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
      }}
    >
      {[1, 2, 3, 4].map((n) => (
        <div
          key={n}
          className="px-5 py-[14px] flex items-center gap-3"
          style={{ borderColor: "var(--border)" }}
        >
          <SkeletonBlock className="w-11 h-11 rounded-full shrink-0" />
          <div className="space-y-1.5 flex-1">
            <SkeletonBlock className="h-3.5 w-3/4" />
            <SkeletonBlock className="h-3 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Skeleton mirroring Profile hero card (PDF p.28).
 */
export function ProfileHeroSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col sm:flex-row sm:items-center gap-5"
    >
      <SkeletonBlock className="w-[88px] h-[88px] rounded-full shrink-0" />
      <div className="space-y-2.5 flex-1">
        <SkeletonBlock className="h-6 w-48" />
        <SkeletonBlock className="h-3.5 w-32" />
        <SkeletonBlock className="h-3.5 w-64" />
      </div>
    </div>
  );
}
