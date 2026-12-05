import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import PostCard from "../PostCard/PostCard";
import EmptyState from "../Brand/EmptyState";

/**
 * Saved / Bookmarked posts view powered by GET /users/bookmarks.
 */
export default function SavedPosts() {
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["getBookmarks", page],
    queryFn: () => api.get(`/users/bookmarks?page=${page}&limit=10`),
    select: (res) => res?.data,
  });

  const bookmarks = data?.data?.bookmarks || [];
  const pagination = data?.meta?.pagination;

  return (
    <div className="space-y-4">
      <div
        className="rounded-2xl border p-5"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <h1
          className="font-display font-bold text-xl tracking-[-0.015em]"
          style={{ color: "var(--text-primary)" }}
        >
          Saved Bookmarks
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
          Posts you saved to revisit anytime.
        </p>
      </div>

      {isLoading && (
        <div
          className="rounded-2xl border p-5 h-44 animate-pulse"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        />
      )}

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
          {getApiErrorMessage(error, "Couldn't load saved bookmarks.")}
        </div>
      )}

      {!isLoading && !isError && bookmarks.length === 0 && (
        <EmptyState
          title="Nothing saved yet."
          description="Bookmark posts you want to revisit anytime."
          action={
            <Link
              to="/"
              className="rivu-btn-primary h-[36px] px-4 inline-flex items-center"
            >
              Explore Feed
            </Link>
          }
        />
      )}

      <div className="space-y-3">
        {bookmarks.map((post) => (
          <PostCard key={post.id || post._id} post={{ ...post, bookmarked: true }} />
        ))}
      </div>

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
