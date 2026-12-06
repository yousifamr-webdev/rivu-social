import React from "react";
import SuggestedUsers from "../Discovery/SuggestedUsers";

/**
 * Dedicated Discovery & Appearance route for mobile/tablet screens (PDF p.31 & p.32).
 */
export default function DiscoverPage() {
  return (
    <div className="rivu-enter space-y-3">
      <div
        className="rounded-[var(--r-lg)] border p-5"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <h1
          className="font-display font-bold text-[20px] leading-[1.3] tracking-[-0.015em]"
          style={{ color: "var(--ink)" }}
        >
          Discover People
        </h1>
        <p
          className="text-[14px] leading-[1.5] mt-1"
          style={{ color: "var(--muted)" }}
        >
          Follow voices you enjoy to shape your Following stream.
        </p>
      </div>

      <SuggestedUsers />
    </div>
  );
}
