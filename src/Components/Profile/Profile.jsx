import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { Calendar, Mail, ShieldCheck, User as UserIcon } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import Avatar from "../Common/Avatar";
import UserPosts from "../UserPosts/UserPosts";
import ChangePasswordModal from "../ChangePasswordModal/ChangePasswordModal";
import UploadProfilePhoto from "../UploadProfilePhoto/UploadProfilePhoto";
import CreatePost from "../CreatePost/CreatePost";
import PostCard from "../PostCard/PostCard";
import EmptyState from "../Brand/EmptyState";

const PROFILE_TABS = [
  { key: "posts", label: "Posts" },
  { key: "bookmarks", label: "Bookmarks" },
  { key: "security", label: "Password & Security" },
];

/**
 * 4A Centered Profile Hero Card + Horizontal Tabs (Posts · Bookmarks · Password & Security).
 */
export default function Profile() {
  const [activeTab, setActiveTab] = useState("posts");

  const { data: user, isLoading, isError, error } = useQuery({
    queryKey: ["getUserData"],
    queryFn: () => api.get("/users/profile-data"),
    select: (res) => res?.data?.data?.user,
  });

  const { data: bookmarksData, isLoading: bookmarksLoading } = useQuery({
    queryKey: ["getBookmarks", 1],
    queryFn: () => api.get("/users/bookmarks?page=1&limit=20"),
    select: (res) => res?.data?.data?.bookmarks || [],
    enabled: activeTab === "bookmarks",
  });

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
          {getApiErrorMessage(error, "Couldn't load your profile.")}
        </div>
      )}

      {/* 4A Centered Profile Hero Card */}
      <section
        className="rounded-2xl border p-6"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        {isLoading ? (
          <div className="flex flex-col sm:flex-row items-center gap-5 animate-pulse">
            <div className="w-[88px] h-[88px] rounded-full" style={{ backgroundColor: "var(--bg-surface-subtle)" }} />
            <div className="space-y-2 flex-1">
              <div className="h-5 w-44 rounded" style={{ backgroundColor: "var(--bg-surface-subtle)" }} />
              <div className="h-3.5 w-32 rounded" style={{ backgroundColor: "var(--bg-surface-subtle)" }} />
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <Avatar src={user?.photo} name={user?.name} size={88} />

            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h1
                    className="font-display font-extrabold text-[28px] leading-[1.2] tracking-[-0.02em] truncate"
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

                <UploadProfilePhoto currentPhoto={user?.photo} currentName={user?.name} />
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px]" style={{ color: "var(--text-muted)" }}>
                {user?.email && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    <span>{user.email}</span>
                  </span>
                )}
                {user?.gender && (
                  <span className="inline-flex items-center gap-1.5 capitalize">
                    <UserIcon className="w-3.5 h-3.5" />
                    <span>{user.gender}</span>
                  </span>
                )}
                {user?.dateOfBirth && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{dayjs(user.dateOfBirth).format("MMM D, YYYY")}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-5 pt-1 text-sm">
                <span>
                  <strong className="font-semibold" style={{ color: "var(--text-primary)" }}>
                    {user?.followersCount ?? user?.followers?.length ?? 0}
                  </strong>{" "}
                  <span style={{ color: "var(--text-muted)" }}>Followers</span>
                </span>
                <span>
                  <strong className="font-semibold" style={{ color: "var(--text-primary)" }}>
                    {user?.followingCount ?? user?.following?.length ?? 0}
                  </strong>{" "}
                  <span style={{ color: "var(--text-muted)" }}>Following</span>
                </span>
                <span>
                  <strong className="font-semibold" style={{ color: "var(--text-primary)" }}>
                    {user?.bookmarksCount ?? user?.bookmarks?.length ?? 0}
                  </strong>{" "}
                  <span style={{ color: "var(--text-muted)" }}>Bookmarks</span>
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Horizontal Pill Tabs */}
      <div
        className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full border"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
        role="tablist"
        aria-label="Profile sections"
      >
        {PROFILE_TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.key)}
              className="h-[34px] px-4 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              style={
                active
                  ? { backgroundColor: "var(--rivu-aubergine)", color: "var(--bg-canvas)" }
                  : { color: "var(--text-muted)" }
              }
            >
              {tab.key === "security" && <ShieldCheck className="w-3.5 h-3.5" />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      {activeTab === "posts" && (
        <div className="space-y-4">
          <CreatePost />
          <UserPosts
            id={user?._id}
            emptyTitle="No posts yet."
            emptyDescription="Share a thought, moment, or photo above to start your profile stream."
          />
        </div>
      )}

      {activeTab === "bookmarks" && (
        <div className="space-y-3">
          {bookmarksLoading && (
            <div
              className="rounded-2xl border p-5 h-36 animate-pulse"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            />
          )}
          {!bookmarksLoading && (bookmarksData?.length ?? 0) === 0 && (
            <EmptyState
              title="Nothing saved yet."
              description="Bookmark posts you want to revisit anytime."
            />
          )}
          {bookmarksData?.map((post) => (
            <PostCard key={post.id || post._id} post={{ ...post, bookmarked: true }} />
          ))}
        </div>
      )}

      {activeTab === "security" && <ChangePasswordModal />}
    </div>
  );
}
