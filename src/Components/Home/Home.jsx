import React, { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import CreatePost from "../CreatePost/CreatePost";
import PostCard from "../PostCard/PostCard";
import EmptyState from "../Brand/EmptyState";
import Button from "../UI/Button";
import SegmentedTabs from "../UI/SegmentedTabs";
import Alert from "../UI/Alert";
import Pagination from "../UI/Pagination";
import { PostCardSkeleton } from "../UI/Skeleton";

const FEED_TABS = [
  { key: "all", label: "All" },
  { key: "following", label: "Following" },
  { key: "me", label: "My Posts" },
];

export default function Home() {
  const [feedOnly, setFeedOnly] = useState("all");
  const [page, setPage] = useState(1);
  const feedHeadingRef = useRef(null);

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

  function handlePageChange(nextPage) {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
    feedHeadingRef.current?.focus({ preventScroll: true });
  }

  const emptyCopy =
    feedOnly === "following"
      ? {
          title: "Your stream is quiet.",
          description:
            "Follow a few people from Suggested People to see their latest posts here.",
          action: (
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleTabChange("all")}
            >
              Explore Feed
            </Button>
          ),
        }
      : feedOnly === "me"
        ? {
            title: "No posts yet.",
            description:
              "Share your first thought or photo above to start your stream.",
          }
        : {
            title: "No posts in this stream yet.",
            description: "Be the first to share something with the community.",
          };

  return (
    <div className="rivu-enter space-y-3">
      <h1 ref={feedHeadingRef} tabIndex={-1} className="sr-only-text focus:outline-none">
        Rivu Feed
      </h1>

      <CreatePost />

      {/* Feed Filter Tabs + Refresh (PDF p.23 & p.24) */}
      <div className="flex items-center justify-between gap-3 py-1">
        <SegmentedTabs
          ariaLabel="Feed filter"
          tabs={FEED_TABS}
          value={feedOnly}
          onChange={handleTabChange}
        />

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          aria-label="Refresh"
          className="rivu-hit-target w-[34px] h-[34px] rounded-full border inline-flex items-center justify-center transition-colors duration-[120ms] cursor-pointer hover:bg-[var(--hover)] disabled:opacity-50"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            color: "var(--muted)",
          }}
        >
          <RefreshCw
            className={`w-4 h-4 ${isFetching ? "rivu-spin" : ""}`}
            strokeWidth={1.75}
          />
        </button>
      </div>

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="space-y-3">
          <PostCardSkeleton showMedia />
          <PostCardSkeleton showMedia={false} />
          <PostCardSkeleton showMedia />
        </div>
      )}

      {/* Error State with Inline Retry */}
      {isError && (
        <Alert
          tone="error"
          action={
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          }
        >
          {getApiErrorMessage(
            error,
            "Couldn’t load the feed. Check your connection and try again.",
          )}
        </Alert>
      )}

      {/* Empty State */}
      {!isLoading && !isError && posts.length === 0 && (
        <EmptyState
          title={emptyCopy.title}
          description={emptyCopy.description}
          action={emptyCopy.action}
        />
      )}

      {/* Post Stream (12px vertical gap) */}
      <div key={feedOnly} className="rivu-enter space-y-3">
        {posts.map((post) => (
          <PostCard key={post.id || post._id} post={post} />
        ))}
      </div>

      {/* Pagination */}
      {pagination && pagination.numberOfPages > 1 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.numberOfPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}
