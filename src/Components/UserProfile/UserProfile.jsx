import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { UserCheck, UserPlus } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import Avatar from "../Common/Avatar";
import UserPosts from "../UserPosts/UserPosts";

/**
 * Public User Profile view powered by GET /users/:userId/profile
 * and PUT /users/:userId/follow.
 */
export default function UserProfile() {
  const { userId } = useParams();
  const queryClient = useQueryClient();
  const currentUserId = localStorage.getItem("userId");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["userProfile", userId],
    queryFn: () => api.get(`/users/${userId}/profile`),
    select: (res) => res?.data?.data,
    enabled: Boolean(userId),
  });

  const user = data?.user;
  const [isFollowing, setIsFollowing] = useState(Boolean(data?.isFollowing));
  const [followersCount, setFollowersCount] = useState(
    user?.followersCount ?? user?.followers?.length ?? 0,
  );
  const [togglingFollow, setTogglingFollow] = useState(false);

  useEffect(() => {
    if (data) {
      setIsFollowing(Boolean(data.isFollowing));
      setFollowersCount(
        data.user?.followersCount ?? data.user?.followers?.length ?? 0,
      );
    }
  }, [data]);

  async function handleFollowToggle() {
    const next = !isFollowing;
    setIsFollowing(next);
    setFollowersCount((c) => Math.max(0, c + (next ? 1 : -1)));
    setTogglingFollow(true);

    try {
      const res = await api.put(`/users/${userId}/follow`);
      if (typeof res.data?.data?.following === "boolean") {
        setIsFollowing(res.data.data.following);
      }
      if (typeof res.data?.data?.followersCount === "number") {
        setFollowersCount(res.data.data.followersCount);
      }
      queryClient.invalidateQueries({ queryKey: ["getUserData"] });
      queryClient.invalidateQueries({ queryKey: ["getFeedPosts"] });
      queryClient.invalidateQueries({ queryKey: ["suggestedUsers"] });
    } catch (err) {
      setIsFollowing(!next);
      setFollowersCount((c) => Math.max(0, c + (next ? -1 : 1)));
      toast.error(getApiErrorMessage(err, "Couldn't update follow status."));
    } finally {
      setTogglingFollow(false);
    }
  }

  return (
    <div className="space-y-4">
      {isError && (
        <div
          role="alert"
          className="rounded-2xl border p-4 text-sm font-medium"
          style={{
            backgroundColor: "var(--color-error-soft)",
            borderColor: "var(--color-error)",
            color: "var(--color-error)",
          }}
        >
          {getApiErrorMessage(error, "Couldn't load this profile.")}
        </div>
      )}

      <section
        className="rounded-2xl border p-6"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        {isLoading ? (
          <div className="flex items-center gap-4 animate-pulse">
            <div className="w-[88px] h-[88px] rounded-full" style={{ backgroundColor: "var(--bg-surface-subtle)" }} />
            <div className="space-y-2 flex-1">
              <div className="h-5 w-40 rounded" style={{ backgroundColor: "var(--bg-surface-subtle)" }} />
              <div className="h-3.5 w-24 rounded" style={{ backgroundColor: "var(--bg-surface-subtle)" }} />
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <Avatar src={user?.photo} name={user?.name} size={88} />

            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h1
                    className="font-display font-extrabold text-[26px] leading-[1.2] tracking-[-0.02em] truncate"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {user?.name}
                  </h1>
                  {user?.username && (
                    <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>
                      @{user.username}
                    </p>
                  )}
                </div>

                {userId !== currentUserId && (
                  <button
                    type="button"
                    disabled={togglingFollow}
                    onClick={handleFollowToggle}
                    className={`${
                      isFollowing ? "rivu-btn-secondary" : "rivu-btn-primary"
                    } h-[36px] px-4 inline-flex items-center gap-1.5 text-xs cursor-pointer`}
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
                )}
              </div>

              <div className="flex items-center gap-5 pt-1 text-sm">
                <span>
                  <strong className="font-semibold" style={{ color: "var(--text-primary)" }}>
                    {followersCount}
                  </strong>{" "}
                  <span style={{ color: "var(--text-muted)" }}>Followers</span>
                </span>
                <span>
                  <strong className="font-semibold" style={{ color: "var(--text-primary)" }}>
                    {user?.followingCount ?? user?.following?.length ?? 0}
                  </strong>{" "}
                  <span style={{ color: "var(--text-muted)" }}>Following</span>
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      <UserPosts
        id={userId}
        emptyTitle="No posts yet."
        emptyDescription="When this person shares posts, they'll show up here."
      />
    </div>
  );
}
