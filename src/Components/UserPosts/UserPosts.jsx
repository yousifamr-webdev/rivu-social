import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import PostCard from "../PostCard/PostCard";
import EmptyState from "../Brand/EmptyState";

export default function UserPosts({ id, emptyTitle = "No posts yet.", emptyDescription = "Posts shared here will appear in this stream." }) {
  const [page, setPage] = useState(1);

  const { data, isError, isLoading, error } = useQuery({
    queryKey: ["getUserPosts", id, page],
    queryFn: () => api.get(`/users/${id}/posts?page=${page}&limit=10`),
    select: (res) => res?.data,
    enabled: Boolean(id),
    staleTime: 30000,
  });

  const posts = data?.data?.posts || [];
  const pagination = data?.meta?.pagination;

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((n) => (
          <div
            key={n}
            className="rounded-2xl border p-5 h-36 animate-pulse"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border p-4 text-sm font-medium"
        style={{
          backgroundColor: "var(--color-error-soft)",
          borderColor: "var(--color-error)",
          color: "var(--color-error)",
        }}
      >
        {getApiErrorMessage(error, "Couldn't load posts.")}
      </div>
    );
  }

  if (posts.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="space-y-3">
      {posts.map((post) => (
        <PostCard key={post.id || post._id} post={post} />
      ))}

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
            onClick={() => setPage((p) => Math.max(1, p - 1))}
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
            onClick={() => setPage((p) => p + 1)}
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
