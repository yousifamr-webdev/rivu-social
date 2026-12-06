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
  MoreHorizontal,
  Sun,
  User as UserIcon,
} from "lucide-react";
import { UserContext } from "../../Context/UserContext";
import { useTheme } from "../../Context/ThemeContext";
import { api } from "../../utils/api";
import { RivuEmblem, RivuLockup } from "../Brand/RivuLogo";
import Avatar from "../Common/Avatar";
import { Badge } from "../UI/Badge";

/**
 * Account dropdown menu (PDF p.19):
 * 260px wide, 14px radius, 6px padding, 40px rows, Elevation 1 (--shadow).
 */
function AccountMenu({ user, theme, onToggleTheme, onSignOut, onClose, placement = "rail" }) {
  const positionClass =
    placement === "mobile"
      ? "right-0 top-[calc(100%+8px)]"
      : "left-0 bottom-[calc(100%+8px)] min-[900px]:max-[1199px]:left-[calc(100%+8px)] min-[900px]:max-[1199px]:bottom-0";

  return (
    <div
      role="menu"
      aria-label="Account options"
      className={`rivu-menu-in absolute ${positionClass} w-[260px] rounded-[var(--r-menu)] border p-1.5 z-40`}
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
        boxShadow: "var(--shadow)",
      }}
    >
      <div
        className="px-2.5 py-2 border-b mb-1"
        style={{ borderColor: "var(--border)" }}
      >
        <div
          className="text-[14px] font-semibold leading-[1.35] truncate"
          style={{ color: "var(--text)" }}
          title={user?.name || ""}
        >
          {user?.name || "Account"}
        </div>
        {user?.email && (
          <div
            className="text-[12.5px] leading-[1.4] truncate"
            style={{ color: "var(--muted)" }}
            title={user.email}
          >
            {user.email}
          </div>
        )}
      </div>

      <Link
        to="/profile"
        role="menuitem"
        onClick={onClose}
        className="w-full h-10 px-2.5 rounded-[var(--r-sm)] text-[14px] font-medium inline-flex items-center gap-2.5 transition-colors duration-[120ms] hover:bg-[var(--hover)]"
        style={{ color: "var(--text)" }}
      >
        <UserIcon className="w-4 h-4 shrink-0" strokeWidth={1.75} style={{ color: "var(--muted)" }} />
        <span>Profile & Settings</span>
      </Link>

      <Link
        to="/saved"
        role="menuitem"
        onClick={onClose}
        className="w-full h-10 px-2.5 rounded-[var(--r-sm)] text-[14px] font-medium inline-flex items-center gap-2.5 transition-colors duration-[120ms] hover:bg-[var(--hover)]"
        style={{ color: "var(--text)" }}
      >
        <Bookmark className="w-4 h-4 shrink-0" strokeWidth={1.75} style={{ color: "var(--muted)" }} />
        <span>Saved Bookmarks</span>
      </Link>

      <button
        type="button"
        role="menuitem"
        onClick={onToggleTheme}
        className="w-full h-10 px-2.5 rounded-[var(--r-sm)] text-[14px] font-medium inline-flex items-center gap-2.5 cursor-pointer transition-colors duration-[120ms] hover:bg-[var(--hover)]"
        style={{ color: "var(--text)" }}
      >
        {theme === "dark" ? (
          <Sun className="w-4 h-4 shrink-0" strokeWidth={1.75} style={{ color: "var(--muted)" }} />
        ) : (
          <Moon className="w-4 h-4 shrink-0" strokeWidth={1.75} style={{ color: "var(--muted)" }} />
        )}
        <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
      </button>

      <div className="my-1 border-t" style={{ borderColor: "var(--border)" }} />

      <button
        type="button"
        role="menuitem"
        onClick={onSignOut}
        className="w-full h-10 px-2.5 rounded-[var(--r-sm)] text-[14px] font-medium inline-flex items-center gap-2.5 cursor-pointer transition-colors duration-[120ms] hover:bg-[var(--danger-tint)]"
        style={{ color: "var(--danger)" }}
      >
        <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.75} />
        <span>Sign Out</span>
      </button>
    </div>
  );
}

/**
 * Rivu Navigation Shell (PDF p.10, p.11, p.19, p.33):
 * - >= 1200px: 240px sticky left rail with official SVG lockup (34px), nav items, bottom account card
 * - 900-1199px: 72px sticky icon rail with tooltips + Discover added
 * - < 900px: 56px top bar (28px lockup left, 32px avatar right) + 64px bottom bar with safe-area inset
 */
export default function Navbar() {
  const { userLogin, setuserLogin } = useContext(UserContext);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [railMenuOpen, setRailMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const railMenuRef = useRef(null);
  const mobileMenuRef = useRef(null);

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
    if (!railMenuOpen && !mobileMenuOpen) return;

    function handleOutside(e) {
      if (railMenuOpen && railMenuRef.current && !railMenuRef.current.contains(e.target)) {
        setRailMenuOpen(false);
      }
      if (mobileMenuOpen && mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) {
        setMobileMenuOpen(false);
      }
    }

    function handleEsc(e) {
      if (e.key === "Escape") {
        setRailMenuOpen(false);
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [railMenuOpen, mobileMenuOpen]);

  function signOut() {
    setRailMenuOpen(false);
    setMobileMenuOpen(false);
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

  const tabletLinks = [
    { to: "/", label: "Feed", icon: HomeIcon, end: true },
    { to: "/discover", label: "Discover", icon: Compass },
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

  const handleText = user?.username
    ? `@${user.username}`
    : user?.email || "";

  if (!userLogin) return null;

  return (
    <>
      {/* Desktop (>= 1200px) 240px Sticky Left Rail & Tablet (900-1199px) 72px Sticky Icon Rail */}
      <aside
        aria-label="Sidebar navigation"
        className="hidden min-[900px]:flex flex-col justify-between sticky top-0 h-screen shrink-0 py-5 w-[72px] min-[1200px]:w-[var(--rail-w)] z-20"
      >
        <div>
          {/* Desktop 240px Logo Lockup */}
          <div className="hidden min-[1200px]:block px-[14px] pt-1 pb-5">
            <Link to="/" className="inline-block rounded-[var(--r-sm)]" aria-label="Rivu Home">
              <RivuLockup height={34} />
            </Link>
          </div>

          {/* Tablet 72px Emblem */}
          <div className="flex min-[1200px]:hidden justify-center pt-1 pb-5">
            <Link
              to="/"
              className="w-11 h-11 rounded-[var(--r-md)] inline-flex items-center justify-center"
              aria-label="Rivu Home"
            >
              <RivuEmblem size={34} alt="Rivu" />
            </Link>
          </div>

          {/* Desktop Nav Items */}
          <nav aria-label="Primary navigation" className="hidden min-[1200px]:flex flex-col gap-1">
            {desktopLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `h-11 px-[14px] rounded-[var(--r-md)] flex items-center justify-between gap-3 text-[15px] font-semibold leading-[1.35] tracking-[-0.005em] transition-[background-color,color,transform] duration-[120ms] ease-out active:scale-[0.98] ${
                      isActive ? "" : "hover:bg-[var(--hover)] hover:text-[var(--text)]"
                    }`
                  }
                  style={({ isActive }) => ({
                    backgroundColor: isActive ? "var(--accent-tint)" : "transparent",
                    color: isActive ? "var(--accent-text)" : "var(--muted)",
                  })}
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon
                          className="w-[22px] h-[22px] shrink-0"
                          strokeWidth={isActive ? 1.9 : 1.75}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <Badge count={item.badge} />
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Tablet 72px Icon Rail Nav Items with tooltips */}
          <nav aria-label="Primary navigation" className="flex min-[1200px]:hidden flex-col items-center gap-1.5">
            {tabletLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  title={item.label}
                  aria-label={item.badge > 0 ? `${item.label}, ${item.badge} unread` : item.label}
                  className={({ isActive }) =>
                    `group relative w-11 h-11 rounded-[var(--r-md)] flex items-center justify-center transition-[background-color,color,transform] duration-[120ms] ease-out active:scale-[0.96] ${
                      isActive ? "" : "hover:bg-[var(--hover)] hover:text-[var(--text)]"
                    }`
                  }
                  style={({ isActive }) => ({
                    backgroundColor: isActive ? "var(--accent-tint)" : "transparent",
                    color: isActive ? "var(--accent-text)" : "var(--muted)",
                  })}
                >
                  {({ isActive }) => (
                    <>
                      <div className="relative">
                        <Icon
                          className="w-[22px] h-[22px]"
                          strokeWidth={isActive ? 1.9 : 1.75}
                        />
                        {item.badge > 0 && (
                          <Badge
                            count={item.badge}
                            compact
                            className="absolute -top-1.5 -right-2.5"
                          />
                        )}
                      </div>
                      <span
                        role="tooltip"
                        className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-[160ms] absolute left-[calc(100%+10px)] px-2.5 py-1 rounded-[var(--r-sm)] text-[12.5px] font-semibold whitespace-nowrap z-30 border"
                        style={{
                          backgroundColor: "var(--surface)",
                          borderColor: "var(--border)",
                          color: "var(--text)",
                          boxShadow: "var(--shadow)",
                        }}
                      >
                        {item.label}
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Account Card (PDF p.19) */}
        <div className="relative" ref={railMenuRef}>
          <button
            type="button"
            onClick={() => setRailMenuOpen((prev) => !prev)}
            aria-label="Account menu"
            aria-haspopup="menu"
            aria-expanded={railMenuOpen}
            className="w-full min-[900px]:max-[1199px]:w-12 min-[900px]:max-[1199px]:h-12 min-[900px]:max-[1199px]:mx-auto min-[900px]:max-[1199px]:px-0 min-[1200px]:h-[60px] min-[1200px]:px-3 rounded-[var(--r-lg)] border flex items-center justify-center min-[1200px]:justify-between gap-2.5 cursor-pointer transition-colors duration-[120ms] hover:bg-[var(--hover)]"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar
                src={user?.photo}
                name={user?.name}
                userId={user?._id}
                size={40}
              />
              <div className="hidden min-[1200px]:block text-left min-w-0">
                <div
                  className="text-[14px] font-semibold leading-[1.3] truncate"
                  style={{ color: "var(--text)" }}
                  title={user?.name || ""}
                >
                  {user?.name || "Account"}
                </div>
                {handleText && (
                  <div
                    className="text-[12.5px] leading-[1.3] truncate"
                    style={{ color: "var(--muted)" }}
                    title={handleText}
                  >
                    {handleText}
                  </div>
                )}
              </div>
            </div>
            <MoreHorizontal
              className="hidden min-[1200px]:block w-[18px] h-[18px] shrink-0"
              strokeWidth={1.75}
              style={{ color: "var(--muted)" }}
            />
          </button>

          {railMenuOpen && (
            <AccountMenu
              user={user}
              theme={theme}
              onToggleTheme={toggleTheme}
              onSignOut={signOut}
              onClose={() => setRailMenuOpen(false)}
              placement="rail"
            />
          )}
        </div>
      </aside>

      {/* Mobile (< 900px) 56px Top Bar (PDF p.10, p.11, p.33) */}
      <header
        className="min-[900px]:hidden sticky top-0 z-20 h-14 border-b px-3 flex items-center justify-between"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <Link to="/" className="inline-flex items-center min-h-[44px]" aria-label="Rivu Home">
          <RivuLockup height={28} compactBelow340 />
        </Link>

        <div className="relative" ref={mobileMenuRef}>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Account menu"
            aria-haspopup="menu"
            aria-expanded={mobileMenuOpen}
            className="min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-end cursor-pointer"
          >
            <Avatar
              src={user?.photo}
              name={user?.name}
              userId={user?._id}
              size={32}
            />
          </button>

          {mobileMenuOpen && (
            <AccountMenu
              user={user}
              theme={theme}
              onToggleTheme={toggleTheme}
              onSignOut={signOut}
              onClose={() => setMobileMenuOpen(false)}
              placement="mobile"
            />
          )}
        </div>
      </header>

      {/* Mobile (< 900px) 64px Bottom Bar + Safe-Area Inset (PDF p.10, p.31-33) */}
      <nav
        aria-label="Mobile navigation"
        className="min-[900px]:hidden fixed bottom-0 inset-x-0 z-20 border-t grid grid-cols-5"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        {mobileLinks.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className="h-16 flex flex-col items-center justify-center gap-1 relative transition-[color,transform] duration-[120ms] ease-out active:scale-[0.96]"
              style={({ isActive }) => ({
                color: isActive ? "var(--accent-text)" : "var(--muted)",
              })}
            >
              {({ isActive }) => (
                <>
                  <div className="relative">
                    <Icon
                      className="w-[22px] h-[22px]"
                      strokeWidth={isActive ? 1.9 : 1.75}
                    />
                    {item.badge > 0 && (
                      <Badge
                        count={item.badge}
                        compact
                        className="absolute -top-[6px] -right-[10px]"
                      />
                    )}
                  </div>
                  <span className="text-[11px] font-semibold leading-none">
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}
