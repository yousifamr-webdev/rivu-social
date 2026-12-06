import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { Calendar, Mail, ShieldCheck, User as UserIcon } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import { formatCompactCount } from "../../utils/formatTime";
import Avatar from "../Common/Avatar";
import UserPosts from "../UserPosts/UserPosts";
import ChangePasswordModal from "../ChangePasswordModal/ChangePasswordModal";
import UploadProfilePhoto from "../UploadProfilePhoto/UploadProfilePhoto";
import CreatePost from "../CreatePost/CreatePost";
import PostCard from "../PostCard/PostCard";
import EmptyState from "../Brand/EmptyState";
import SegmentedTabs from "../UI/SegmentedTabs";
import Alert from "../UI/Alert";
import Button from "../UI/Button";
import { PostCardSkeleton, ProfileHeroSkeleton } from "../UI/Skeleton";

const PROFILE_TABS = [
  { key: "posts", label: "Posts" },
  { key: "bookmarks", label: "Bookmarks" },
  {
    key: "security",
    label: (
      <>
        <span className="hidden min-[460px]:inline">Password &amp; </span>
        <span>Security</span>
      </>
    ),
    icon: ShieldCheck,
  },
];

/**
 * Profile Hero Card + Segmented Tabs (Posts · Bookmarks · Password & Security) (PDF p.28, p.31, p.32).
 */
export default function Profile() {
  const [activeTab, setActiveTab] = useState("posts");

  const { data: user, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["getUserData"],
    queryFn: () => api.get("/users/profile-data"),
    select: (res) => res?.data?.data?.user,
  });

  const {
    data: bookmarksData,
    isLoading: bookmarksLoading,
    isError: bookmarksError,
    error: bookmarksErrObj,
    refetch: refetchBookmarks,
  } = useQuery({
    queryKey: ["getBookmarks", 1],
    queryFn: () => api.get("/users/bookmarks?page=1&limit=20"),
    select: (res) => res?.data?.data?.bookmarks || [],
    enabled: activeTab === "bookmarks",
  });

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
          {getApiErrorMessage(error, "Couldn’t load your profile.")}
        </Alert>
      )}

      {/* Profile Hero Card (PDF p.28: padding 24, avatar 88, Display 28/24 mobile, handle 14, meta 13/15px icons) */}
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
              userId={user?._id}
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
                      title={`@${user.username}`}
                    >
                      @{user.username}
                    </p>
                  )}
                </div>

                <UploadProfilePhoto
                  currentPhoto={user?.photo}
                  currentName={user?.name}
                  userId={user?._id}
                />
              </div>

              <div
                className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] font-medium"
                style={{ color: "var(--muted)" }}
              >
                {user?.email && (
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <Mail className="w-[15px] h-[15px] shrink-0" strokeWidth={1.75} />
                    <span className="truncate">{user.email}</span>
                  </span>
                )}
                {user?.dateOfBirth && (
                  <span className="inline-flex items-center gap-1.5 shrink-0">
                    <Calendar className="w-[15px] h-[15px] shrink-0" strokeWidth={1.75} />
                    <span>{dayjs(user.dateOfBirth).format("MMM D, YYYY")}</span>
                  </span>
                )}
                {user?.gender && (
                  <span className="inline-flex items-center gap-1.5 capitalize shrink-0">
                    <UserIcon className="w-[15px] h-[15px] shrink-0" strokeWidth={1.75} />
                    <span>{user.gender}</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-0.5 text-[14px] tabular-nums">
                <span>
                  <strong className="font-bold" style={{ color: "var(--text)" }}>
                    {formatCompactCount(
                      user?.followersCount ?? user?.followers?.length ?? 0,
                    )}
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
                <span>
                  <strong className="font-bold" style={{ color: "var(--text)" }}>
                    {formatCompactCount(
                      user?.bookmarksCount ?? user?.bookmarks?.length ?? 0,
                    )}
                  </strong>{" "}
                  <span style={{ color: "var(--muted)" }}>Bookmarks</span>
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Segmented Tabs */}
      <div className="py-1 overflow-x-auto">
        <SegmentedTabs
          ariaLabel="Profile sections"
          tabs={PROFILE_TABS}
          value={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {/* Tab Panels */}
      {activeTab === "posts" && (
        <div key="posts" className="rivu-enter space-y-3">
          <CreatePost />
          <UserPosts
            id={user?._id}
            emptyTitle="No posts yet."
            emptyDescription="Share a thought, moment, or photo above to start your profile stream."
          />
        </div>
      )}

      {activeTab === "bookmarks" && (
        <div key="bookmarks" className="rivu-enter space-y-3">
          {bookmarksLoading && (
            <>
              <PostCardSkeleton showMedia={false} />
              <PostCardSkeleton showMedia />
            </>
          )}

          {bookmarksError && (
            <Alert
              tone="error"
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => refetchBookmarks()}
                >
                  Retry
                </Button>
              }
            >
              {getApiErrorMessage(bookmarksErrObj, "Couldn’t load bookmarks.")}
            </Alert>
          )}

          {!bookmarksLoading &&
            !bookmarksError &&
            (bookmarksData?.length ?? 0) === 0 && (
              <EmptyState
                title="Nothing saved yet."
                description="Bookmark posts you want to revisit anytime."
              />
            )}

          {bookmarksData?.map((post) => (
            <PostCard
              key={post.id || post._id}
              post={{ ...post, bookmarked: true }}
            />
          ))}
        </div>
      )}

      {activeTab === "security" && (
        <div key="security" className="rivu-enter">
          <ChangePasswordModal />
        </div>
      )}
    </div>
  );
}
