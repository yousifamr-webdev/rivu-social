import React, { useContext } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../Navbar/Navbar";
import SuggestedUsers from "../Discovery/SuggestedUsers";
import { UserContext } from "../../Context/UserContext";

/**
 * Rivu Application Shell (PDF p.10 & p.33):
 * - Auth routes (/login, /register) or unauthenticated state render standalone.
 * - >= 1200px: 3 columns (Left rail 240 · Feed 620 · Right rail 300, gap 32, outer padding 32).
 * - 900-1199px: Icon rail 72 · fluid feed max 640 centered · right rail hidden.
 * - < 900px: Mobile top 56 + bottom 64 + safe-area inset · 12px gutters (max 640 centered on 600-899).
 */
export default function Layout() {
  const { userLogin } = useContext(UserContext);
  const { pathname } = useLocation();

  const isAuthRoute = pathname === "/login" || pathname === "/register";

  if (isAuthRoute || !userLogin) {
    return <Outlet />;
  }

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
    >
      <div className="min-[900px]:max-w-[1288px] min-[900px]:mx-auto min-[900px]:px-8 min-[900px]:flex min-[900px]:items-start min-[900px]:gap-[var(--gap-col)]">
        <Navbar />

        <div className="flex-1 min-w-0 px-3 pt-3 pb-[calc(80px+env(safe-area-inset-bottom))] min-[900px]:px-0 min-[900px]:py-6 min-[900px]:flex min-[900px]:justify-center min-[900px]:gap-[var(--gap-col)] min-[900px]:items-start">
          {/* Feed / View Column: 620px on >= 1200, max 640px centered on 600-1199, full-bleed on < 600 */}
          <main className="w-full min-[600px]:max-w-[640px] min-[600px]:mx-auto min-[1200px]:max-w-[var(--feed-w)] min-[1200px]:mx-0 min-w-0">
            <Outlet />
          </main>

          {/* Persistent 300px Right Rail (>= 1200px only, sticky top 0) */}
          <aside className="hidden min-[1200px]:block w-[var(--right-w)] shrink-0 sticky top-6">
            <SuggestedUsers />
          </aside>
        </div>
      </div>
    </div>
  );
}
