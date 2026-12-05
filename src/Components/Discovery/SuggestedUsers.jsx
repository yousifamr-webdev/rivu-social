import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { ChevronLeft, ChevronRight, Moon, Sun, UserPlus, UserCheck } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import { useTheme } from "../../Context/ThemeContext";
import Avatar from "../Common/Avatar";

/**
 * 5A Persistent Right Discovery Rail (300px) with Suggested Users,
 * Follow/Following toggles (PUT /users/:userId/follow), pagination,
 * and 6A Sidebar Theme Toggle footer.
 */
export default function SuggestedUsers({ compact = false }) {
  const queryClient = useQueryClient();
  const { theme, toggleTheme } = useTheme();
  const [page, setPage] = useState(1);
  const [followingMap, setFollowingMap] = useState({});
  const [pendingIds, setPendingIds] = useState({});

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["suggestedUsers", page],
    queryFn: () => api.get(`/users/suggestions?page=${page}&limit=5`),
    select: (res) => res?.data,
    enabled: Boolean(localStorage.getItem("userToken")),
  });

  const suggestions = data?.data?.suggestions || [];
  const pagination = data?.meta?.pagination;

  async function handleFollowToggle(userId) {
    const currentlyFollowing = Boolean(followingMap[userId]);
    setFollowingMap((prev) => ({ ...prev, [userId]: !currentlyFollowing }));
    setPendingIds((prev) => ({ ...prev, [userId]: true }));

    try {
      const res = await api.put(`/users/${userId}/follow`);
      if (typeof res.data?.data?.following === "boolean") {
        setFollowingMap((prev) => ({ ...prev, [userId]: res.data.data.following }));
      }
      queryClient.invalidateQueries({ queryKey: ["getUserData"] });
      queryClient.invalidateQueries({ queryKey: ["getFeedPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userProfile", userId] });
    } catch (err) {
      setFollowingMap((prev) => ({ ...prev, [userId]: currentlyFollowing }));
      toast.error(getApiErrorMessage(err, "Couldn't update follow status."));
    } finally {
      setPendingIds((prev) => ({ ...prev, [userId]: false }));
    }
  }

  return (
    <div className="space-y-3">
      <section
        className="rounded-2xl border p-4"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
        aria-label="Suggested people to follow"
      >
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <h2
            className="font-display font-bold text-base tracking-[-0.01em]"
            style={{ color: "var(--text-primary)" }}
          >
            Suggested People
          </h2>
          {pagination && pagination.numberOfPages > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous suggestions"
                className="w-7 h-7 rounded-full border inline-flex items-center justify-center disabled:opacity-40 cursor-pointer hover:bg-[var(--bg-surface-hover)]"
                style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={page >= pagination.numberOfPages}
                onClick={() => setPage((p) => p + 1)}
                aria-label="Next suggestions"
                className="w-7 h-7 rounded-full border inline-flex items-center justify-center disabled:opacity-40 cursor-pointer hover:bg-[var(--bg-surface-hover)]"
                style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex items-center gap-2.5 animate-pulse">
                <div
                  className="w-9 h-9 rounded-full shrink-0"
                  style={{ backgroundColor: "var(--bg-surface-subtle)" }}
                />
                <div className="flex-1 space-y-1.5">
                  <div
                    className="h-3 w-24 rounded"
                    style={{ backgroundColor: "var(--bg-surface-subtle)" }}
                  />
                  <div
                    className="h-2.5 w-16 rounded"
                    style={{ backgroundColor: "var(--bg-surface-subtle)" }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {isError && (
          <p className="text-xs" style={{ color: "var(--color-error)" }}>
            {getApiErrorMessage(error, "Couldn't load suggestions.")}
          </p>
        )}

        {!isLoading && !isError && suggestions.length === 0 && (
          <p className="text-xs py-2" style={{ color: "var(--text-muted)" }}>
            No suggestions right now.
          </p>
        )}

        <div className="space-y-3">
          {suggestions.map((person) => {
            const isFollowing = Boolean(followingMap[person._id]);
            const isPending = Boolean(pendingIds[person._id]);
            return (
              <div key={person._id} className="flex items-center justify-between gap-2.5">
                <Link
                  to={`/user/${person._id}`}
                  className="flex items-center gap-2.5 min-w-0 flex-1 group"
                >
                  <Avatar src={person.photo} name={person.name} size={36} />
                  <div className="min-w-0">
                    <div
                      className="text-sm font-semibold truncate group-hover:underline"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {person.name}
                    </div>
                    <div className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                      {person.username ? `@${person.username}` : `${person.followersCount ?? 0} followers`}
                    </div>
                  </div>
                </Link>

                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleFollowToggle(person._id)}
                  className={`${
                    isFollowing ? "rivu-btn-secondary" : "rivu-btn-primary"
                  } h-[34px] px-3.5 text-xs inline-flex items-center gap-1.5 shrink-0 cursor-pointer`}
                >
                  {isFollowing ? (
                    <>
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Follow</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6A Sidebar Footer: Light / Dark Theme Toggle */}
      {!compact && (
        <div
          className="rounded-2xl border p-3.5 flex items-center justify-between gap-3"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div>
            <div className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
              Appearance
            </div>
            <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              {theme === "dark" ? "Dark theme active" : "Light theme active"}
            </div>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="rivu-btn-secondary h-[34px] px-3.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            {theme === "dark" ? (
              <>
                <Sun className="w-3.5 h-3.5" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
