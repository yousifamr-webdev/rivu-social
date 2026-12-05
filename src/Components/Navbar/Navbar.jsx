import React, { useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Bookmark,
  Compass,
  Home as HomeIcon,
  LogOut,
  Moon,
  Sun,
  User as UserIcon,
} from "lucide-react";
import { UserContext } from "../../Context/UserContext";
import { useTheme } from "../../Context/ThemeContext";
import { api } from "../../utils/api";
import { RivuLockup } from "../Brand/RivuLogo";
import Avatar from "../Common/Avatar";

/**
 * 1B Top Navigation Bar + Mobile Bottom Navigation Bar.
 * Displays Rivu horizontal lockup, unread notification badge, and profile menu.
 */
export default function Navbar() {
  const { userLogin, setuserLogin } = useContext(UserContext);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const { data: user } = useQuery({
    queryKey: ["getUserData"],
    queryFn: () => api.get("/users/profile-data"),
    select: (res) => res?.data?.data?.user,
    enabled: Boolean(userLogin),
  });

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ["unreadNotificationsCount"],
    queryFn: () => api.get("/notifications/unread-count"),
    select: (res) => res?.data?.data?.unreadCount ?? 0,
    enabled: Boolean(userLogin),
    refetchInterval: 60000,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [menuOpen]);

  function signOut() {
    setMenuOpen(false);
    localStorage.removeItem("userToken");
    localStorage.removeItem("userId");
    setuserLogin(null);
    queryClient.clear();
    navigate("/login");
  }

  const desktopLinks = [
    { to: "/", label: "Feed", icon: HomeIcon, end: true },
    { to: "/saved", label: "Saved", icon: Bookmark },
    { to: "/notifications", label: "Notifications", icon: Bell, badge: unreadCount },
    { to: "/profile", label: "Profile", icon: UserIcon },
  ];

  const mobileLinks = [
    { to: "/", label: "Feed", icon: HomeIcon, end: true },
    { to: "/discover", label: "Discover", icon: Compass },
    { to: "/saved", label: "Saved", icon: Bookmark },
    { to: "/notifications", label: "Alerts", icon: Bell, badge: unreadCount },
    { to: "/profile", label: "Profile", icon: UserIcon },
  ];

  return (
    <>
      <header
        className="sticky top-0 z-40 h-14 sm:h-[60px] border-b"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="max-w-[1220px] h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0 py-1" aria-label="Rivu Home">
            <RivuLockup variant="horizontal" emblemSize={30} />
          </Link>

          {userLogin && (
            <>
              {/* Desktop Primary Links */}
              <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
                {desktopLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className="h-10 px-4 rounded-full inline-flex items-center gap-2 text-[14px] font-semibold transition-colors"
                      style={({ isActive }) => ({
                        backgroundColor: isActive ? "var(--rivu-coral-soft)" : "transparent",
                        color: isActive ? "var(--rivu-coral)" : "var(--text-secondary)",
                      })}
                    >
                      <Icon className="w-[18px] h-[18px]" strokeWidth={1.85} />
                      <span>{item.label}</span>
                      {item.badge > 0 && (
                        <span
                          className="min-w-[18px] h-[18px] px-1.5 rounded-full text-[11px] font-bold text-white inline-flex items-center justify-center"
                          style={{ backgroundColor: "var(--rivu-coral)" }}
                        >
                          {item.badge > 99 ? "99+" : item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </nav>

              {/* Right Avatar Dropdown */}
              <div className="relative flex items-center gap-2" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-label="Account menu"
                  aria-expanded={menuOpen}
                  className="inline-flex items-center gap-2 p-1 pr-2 rounded-full border transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)]"
                  style={{
                    borderColor: "var(--border-subtle)",
                    backgroundColor: "var(--bg-surface)",
                  }}
                >
                  <Avatar src={user?.photo} name={user?.name} size={32} />
                  <span
                    className="hidden sm:inline text-sm font-semibold max-w-[120px] truncate"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {user?.name || "Account"}
                  </span>
                </button>

                {menuOpen && (
                  <div
                    className="absolute right-0 top-12 w-56 rounded-2xl border p-2 z-50"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                      boxShadow: "var(--shadow-popover)",
                    }}
                  >
                    <div
                      className="px-3 py-2 border-b mb-1.5"
                      style={{ borderColor: "var(--border-subtle)" }}
                    >
                      <div
                        className="text-sm font-semibold truncate"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {user?.name}
                      </div>
                      <div className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                        {user?.email}
                      </div>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="w-full px-3 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2.5 hover:bg-[var(--bg-surface-hover)]"
                      style={{ color: "var(--text-primary)" }}
                    >
                      <UserIcon className="w-4 h-4" />
                      <span>Profile & Settings</span>
                    </Link>

                    <Link
                      to="/saved"
                      onClick={() => setMenuOpen(false)}
                      className="w-full px-3 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2.5 hover:bg-[var(--bg-surface-hover)]"
                      style={{ color: "var(--text-primary)" }}
                    >
                      <Bookmark className="w-4 h-4" />
                      <span>Saved Bookmarks</span>
                    </Link>

                    <button
                      type="button"
                      onClick={toggleTheme}
                      className="w-full px-3 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2.5 cursor-pointer hover:bg-[var(--bg-surface-hover)]"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {theme === "dark" ? (
                        <Sun className="w-4 h-4" />
                      ) : (
                        <Moon className="w-4 h-4" />
                      )}
                      <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
                    </button>

                    <div
                      className="my-1.5 border-t"
                      style={{ borderColor: "var(--border-subtle)" }}
                    />

                    <button
                      type="button"
                      onClick={signOut}
                      className="w-full px-3 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2.5 cursor-pointer hover:bg-[var(--bg-surface-hover)]"
                      style={{ color: "var(--color-error)" }}
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (40x40px+ touch targets) */}
      {userLogin && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 h-[60px] border-t flex items-center justify-around px-2"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          {mobileLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className="min-w-[48px] min-h-[44px] px-2 rounded-xl flex flex-col items-center justify-center gap-0.5 relative"
                style={({ isActive }) => ({
                  color: isActive ? "var(--rivu-coral)" : "var(--text-muted)",
                })}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" strokeWidth={1.85} />
                  {item.badge > 0 && (
                    <span
                      className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full text-[10px] font-bold text-white inline-flex items-center justify-center"
                      style={{ backgroundColor: "var(--rivu-coral)" }}
                    >
                      {item.badge > 9 ? "9+" : item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-medium leading-none">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      )}
    </>
  );
}
