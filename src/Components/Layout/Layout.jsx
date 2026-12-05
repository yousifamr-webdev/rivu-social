import React, { useContext } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../Navbar/Navbar";
import SuggestedUsers from "../Discovery/SuggestedUsers";
import { UserContext } from "../../Context/UserContext";

/**
 * 1B + 5A Application Shell:
 * - Auth routes (/login, /register) render full-screen 2A Split-Screen AuthShell.
 * - Authenticated routes render Top Navbar + Centered 620px Stream + Persistent 300px Right Discovery Rail.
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
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      <Navbar />

      <div className="max-w-[1220px] w-full mx-auto px-3 sm:px-6 py-6 pb-24 md:pb-10 flex-1">
        <div className="flex justify-center gap-6 items-start">
          {/* Primary Feed / View Column (max-width 620px) */}
          <main className="w-full max-w-[620px] min-w-0">
            <Outlet />
          </main>

          {/* 5A Persistent Right Discovery Rail (300px) */}
          <aside className="hidden lg:block w-[300px] shrink-0 sticky top-[80px]">
            <SuggestedUsers />
          </aside>
        </div>
      </div>
    </div>
  );
}
