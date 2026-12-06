import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { UserCheck, UserPlus } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import { formatCompactCount } from "../../utils/formatTime";
import Avatar from "../Common/Avatar";
import UserPosts from "../UserPosts/UserPosts";
import Button from "../UI/Button";
import Alert from "../UI/Alert";
import { ProfileHeroSkeleton } from "../UI/Skeleton";

/**
 * Public User Profile view (PDF p.28):
 * Same hero without email/meta; Follow (secondary sm) / Following (ghost sm) replaces Change photo;
 * no composer or settings tabs.
 */
export default function UserProfile() {
  const { userId } = useParams();
  const queryClient = useQueryClient();
  const currentUserId = localStorage.getItem("userId");

  const { data, isLoading, isError, error, refetch } = useQuery({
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
    <div className="rivu-enter space-y-3">
      {isError && (
        <Alert
          tone="error"
          action={
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          }
        >
          {getApiErrorMessage(error, "Couldn’t load this profile.")}
        </Alert>
      )}

      <section
        className="rounded-[var(--r-lg)] border p-5 sm:p-6"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        {isLoading ? (
          <ProfileHeroSkeleton />
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <Avatar
              src={user?.photo}
              name={user?.name}
              userId={user?._id || userId}
              size={88}
            />

            <div className="flex-1 min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h1
                    className="font-display font-extrabold text-[24px] min-[900px]:text-[28px] leading-[1.2] tracking-[-0.02em] truncate"
                    style={{ color: "var(--ink)" }}
                    title={user?.name}
                  >
                    {user?.name}
                  </h1>
                  {user?.username && (
                    <p
                      className="text-[14px] font-medium truncate mt-0.5"
                      style={{ color: "var(--muted)" }}
                    >
                      @{user.username}
                    </p>
                  )}
                </div>

                {userId !== currentUserId && (
                  <Button
                    variant={isFollowing ? "ghost" : "secondary"}
                    size="sm"
                    loading={togglingFollow}
                    onClick={handleFollowToggle}
                    className="min-w-[104px]"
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
                )}
              </div>

              <div className="flex items-center gap-5 pt-0.5 text-[14px] tabular-nums">
                <span>
                  <strong className="font-bold" style={{ color: "var(--text)" }}>
                    {formatCompactCount(followersCount)}
                  </strong>{" "}
                  <span style={{ color: "var(--muted)" }}>Followers</span>
                </span>
                <span>
                  <strong className="font-bold" style={{ color: "var(--text)" }}>
                    {formatCompactCount(
                      user?.followingCount ?? user?.following?.length ?? 0,
                    )}
                  </strong>{" "}
                  <span style={{ color: "var(--muted)" }}>Following</span>
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      <UserPosts
        id={userId}
        emptyTitle="No posts yet."
        emptyDescription="When this person shares posts, they’ll show up here."
      />
    </div>
  );
}
