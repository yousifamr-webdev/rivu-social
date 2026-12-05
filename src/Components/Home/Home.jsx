import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import CreatePost from "../CreatePost/CreatePost";
import PostCard from "../PostCard/PostCard";
import EmptyState from "../Brand/EmptyState";

const FEED_TABS = [
  { key: "all", label: "All" },
  { key: "following", label: "Following" },
  { key: "me", label: "My Posts" },
];

export default function Home() {
  const [feedOnly, setFeedOnly] = useState("all");
  const [page, setPage] = useState(1);

  const { data, isError, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["getFeedPosts", feedOnly, page],
    queryFn: () =>
      api.get(`/posts/feed?only=${feedOnly}&page=${page}&limit=10`),
    select: (res) => res?.data,
    staleTime: 30000,
    refetchOnWindowFocus: true,
  });

  const posts = data?.data?.posts || [];
  const pagination = data?.meta?.pagination;

  function handleTabChange(nextTab) {
    setFeedOnly(nextTab);
    setPage(1);
  }

  const emptyCopy =
    feedOnly === "following"
      ? {
          title: "Your stream is quiet.",
          description:
            "Follow a few people from Suggested Users to see their latest posts here.",
          action: (
            <button
              type="button"
              onClick={() => handleTabChange("all")}
              className="rivu-btn-primary h-[36px] px-4 cursor-pointer"
            >
              Browse All Posts
            </button>
          ),
        }
      : feedOnly === "me"
        ? {
            title: "No posts yet.",
            description: "Share your first thought or photo above to start your stream.",
          }
        : {
            title: "No posts in this stream yet.",
            description: "Be the first to share something with the community.",
          };

  return (
    <div className="space-y-4">
      <CreatePost />

      {/* Feed Filter Tabs */}
      <div className="flex items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-full border"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
          role="tablist"
          aria-label="Feed filter"
        >
          {FEED_TABS.map((tab) => {
            const active = feedOnly === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleTabChange(tab.key)}
                className="h-[34px] px-4 rounded-full text-[13px] font-semibold transition-colors cursor-pointer"
                style={
                  active
                    ? {
                        backgroundColor: "var(--rivu-aubergine)",
                        color: "var(--bg-canvas)",
                      }
                    : {
                        color: "var(--text-muted)",
                      }
                }
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          aria-label="Refresh feed"
          className="w-9 h-9 rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)]"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
            color: "var(--text-muted)",
          }}
        >
          <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="rounded-2xl border p-5 space-y-3 animate-pulse"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full"
                  style={{ backgroundColor: "var(--bg-surface-subtle)" }}
                />
                <div className="space-y-1.5">
                  <div
                    className="h-3.5 w-32 rounded"
                    style={{ backgroundColor: "var(--bg-surface-subtle)" }}
                  />
                  <div
                    className="h-3 w-20 rounded"
                    style={{ backgroundColor: "var(--bg-surface-subtle)" }}
                  />
                </div>
              </div>
              <div
                className="h-24 w-full rounded-xl"
                style={{ backgroundColor: "var(--bg-surface-subtle)" }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div
          role="alert"
          className="rounded-2xl border p-4 flex items-center justify-between gap-3"
          style={{
            backgroundColor: "var(--color-error-soft)",
            borderColor: "var(--color-error)",
            color: "var(--color-error)",
          }}
        >
          <span className="text-sm font-medium">
            {getApiErrorMessage(error, "Couldn't load the feed. Check your connection and try again.")}
          </span>
          <button
            type="button"
            onClick={() => refetch()}
            className="rivu-btn-secondary h-8 px-3 text-xs shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && posts.length === 0 && (
        <EmptyState
          title={emptyCopy.title}
          description={emptyCopy.description}
          action={emptyCopy.action}
        />
      )}

      {/* 3A Post Stream (12px vertical gap) */}
      <div className="space-y-3">
        {posts.map((post) => (
          <PostCard key={post.id || post._id} post={post} />
        ))}
      </div>

      {/* Pagination */}
      {pagination && pagination.numberOfPages > 1 && (
        <div
          className="rounded-2xl border px-4 py-3 flex items-center justify-between"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="rivu-btn-secondary h-[34px] px-3.5 inline-flex items-center gap-1 text-xs disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>
          <span className="text-[13px] font-medium" style={{ color: "var(--text-muted)" }}>
            Page {pagination.currentPage} of {pagination.numberOfPages}
          </span>
          <button
            type="button"
            disabled={page >= pagination.numberOfPages}
            onClick={() => {
              setPage((p) => p + 1);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="rivu-btn-secondary h-[34px] px-3.5 inline-flex items-center gap-1 text-xs disabled:opacity-40 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
