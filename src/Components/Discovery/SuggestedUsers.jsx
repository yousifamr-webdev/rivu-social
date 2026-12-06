import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import { formatCompactCount } from "../../utils/formatTime";
import { useTheme } from "../../Context/ThemeContext";
import Avatar from "../Common/Avatar";
import Button from "../UI/Button";
import SegmentedTabs from "../UI/SegmentedTabs";
import Alert from "../UI/Alert";
import { SuggestedUsersSkeleton } from "../UI/Skeleton";

/**
 * Persistent Right Discovery Rail & /discover card (PDF p.20):
 * - Suggested People: padding 16 16 8, title Jakarta 700 18, 34px ghost pager
 * - Row: Avatar 40, name 15/600 + handle 13 --muted, Follow (secondary sm) / Following (ghost sm)
 * - Appearance: padding 12 16, segmented Light | Dark (28px items)
 */
export default function SuggestedUsers({ compact = false }) {
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();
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
        className="rounded-[var(--r-lg)] border pt-4 px-4 pb-3"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
        aria-label="Suggested people to follow"
      >
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <h2
            className="font-display font-bold text-[18px] leading-[1.3] tracking-[-0.015em]"
            style={{ color: "var(--ink)" }}
          >
            Suggested People
          </h2>

          {pagination && pagination.numberOfPages > 1 && (
            <div className="flex items-center gap-0.5">
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous suggestions"
                icon={<ChevronLeft className="w-4 h-4" strokeWidth={1.75} />}
              />
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                disabled={page >= pagination.numberOfPages}
                onClick={() => setPage((p) => p + 1)}
                aria-label="Next suggestions"
                icon={<ChevronRight className="w-4 h-4" strokeWidth={1.75} />}
              />
            </div>
          )}
        </div>

        {isLoading && <SuggestedUsersSkeleton />}

        {isError && (
          <Alert tone="error">
            {getApiErrorMessage(error, "Couldn't load suggestions.")}
          </Alert>
        )}

        {!isLoading && !isError && suggestions.length === 0 && (
          <p className="text-[13px] py-2" style={{ color: "var(--muted)" }}>
            No suggestions right now.
          </p>
        )}

        <div className="space-y-3">
          {suggestions.map((person) => {
            const isFollowing = Boolean(followingMap[person._id]);
            const isPending = Boolean(pendingIds[person._id]);
            return (
              <div
                key={person._id}
                className="flex items-center justify-between gap-2.5"
              >
                <Link
                  to={`/user/${person._id}`}
                  className="flex items-center gap-2.5 min-w-0 flex-1 group"
                >
                  <Avatar
                    src={person.photo}
                    name={person.name}
                    userId={person._id}
                    size={40}
                  />
                  <div className="min-w-0">
                    <div
                      className="text-[15px] font-semibold leading-[1.35] tracking-[-0.005em] truncate group-hover:underline"
                      style={{ color: "var(--text)" }}
                      title={person.name}
                    >
                      {person.name}
                    </div>
                    <div
                      className="text-[13px] font-medium leading-[1.35] truncate"
                      style={{ color: "var(--muted)" }}
                      title={person.username ? `@${person.username}` : undefined}
                    >
                      {person.username
                        ? `@${person.username}`
                        : `${formatCompactCount(person.followersCount ?? 0)} followers`}
                    </div>
                  </div>
                </Link>

                <Button
                  variant={isFollowing ? "ghost" : "secondary"}
                  size="sm"
                  loading={isPending}
                  onClick={() => handleFollowToggle(person._id)}
                  className="shrink-0 min-w-[96px]"
                  icon={
                    isFollowing ? (
                      <UserCheck className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    ) : (
                      <UserPlus className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    )
                  }
                >
                  <span>{isFollowing ? "Following" : "Follow"}</span>
                </Button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Appearance Card (PDF p.20) */}
      {!compact && (
        <div
          className="rounded-[var(--r-lg)] border py-3 px-4 flex items-center justify-between gap-3"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          <div className="min-w-0">
            <div
              className="text-[14px] font-semibold leading-[1.35]"
              style={{ color: "var(--text)" }}
            >
              Appearance
            </div>
            <div
              className="text-[12.5px] font-medium leading-[1.4]"
              style={{ color: "var(--muted)" }}
            >
              {theme === "dark" ? "Dark mode" : "Light mode"}
            </div>
          </div>

          <SegmentedTabs
            variant="compact"
            ariaLabel="Theme appearance"
            value={theme}
            onChange={(nextTheme) => setTheme(nextTheme)}
            tabs={[
              { key: "light", label: "Light", icon: Sun },
              { key: "dark", label: "Dark", icon: Moon },
            ]}
          />
        </div>
      )}
    </div>
  );
}
