import React from "react";
import SuggestedUsers from "../Discovery/SuggestedUsers";

/**
 * Dedicated Discovery & Appearance route for mobile/tablet screens
 * where the desktop right rail is collapsed.
 */
export default function DiscoverPage() {
  return (
    <div className="space-y-4">
      <div
        className="rounded-2xl border p-5"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <h1
          className="font-display font-bold text-xl tracking-[-0.015em]"
          style={{ color: "var(--text-primary)" }}
        >
          Discover People
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
          Follow voices you enjoy to shape your Following stream.
        </p>
      </div>
      <SuggestedUsers />
    </div>
  );
}
