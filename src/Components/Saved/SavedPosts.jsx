import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import PostCard from "../PostCard/PostCard";
import EmptyState from "../Brand/EmptyState";
import Alert from "../UI/Alert";
import Button from "../UI/Button";
import Pagination from "../UI/Pagination";
import { PostCardSkeleton } from "../UI/Skeleton";

/**
 * Saved / Bookmarked posts view (PDF p.30).
 */
export default function SavedPosts() {
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["getBookmarks", page],
    queryFn: () => api.get(`/users/bookmarks?page=${page}&limit=10`),
    select: (res) => res?.data,
  });

  const bookmarks = data?.data?.bookmarks || [];
  const pagination = data?.meta?.pagination;

  return (
    <div className="rivu-enter space-y-3">
      <div
        className="rounded-[var(--r-lg)] border p-5"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <h1
          className="font-display font-bold text-[20px] leading-[1.3] tracking-[-0.015em]"
          style={{ color: "var(--ink)" }}
        >
          Saved Bookmarks
        </h1>
        <p
          className="text-[14px] leading-[1.4] mt-1"
          style={{ color: "var(--muted)" }}
        >
          Posts you saved to revisit anytime.
        </p>
      </div>

      {isLoading && (
        <div className="space-y-3">
          <PostCardSkeleton showMedia />
          <PostCardSkeleton showMedia={false} />
        </div>
      )}

      {isError && (
        <Alert
          tone="error"
          action={
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          }
        >
          {getApiErrorMessage(error, "Couldn’t load saved bookmarks.")}
        </Alert>
      )}

      {!isLoading && !isError && bookmarks.length === 0 && (
        <EmptyState
          title="Nothing saved yet."
          description="Bookmark posts you want to revisit anytime."
          action={
            <Button variant="primary" size="sm" onClick={() => navigate("/")}>
              Explore Feed
            </Button>
          }
        />
      )}

      <div className="space-y-3">
        {bookmarks.map((post) => (
          <PostCard
            key={post.id || post._id}
            post={{ ...post, bookmarked: true }}
          />
        ))}
      </div>

      {pagination && pagination.numberOfPages > 1 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.numberOfPages}
          onPageChange={(nextPage) => {
            setPage(nextPage);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}
    </div>
  );
}
