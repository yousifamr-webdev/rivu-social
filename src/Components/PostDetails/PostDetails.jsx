import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import PostCard from "../PostCard/PostCard";
import EmptyState from "../Brand/EmptyState";

export default function PostDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isError, isLoading, error } = useQuery({
    queryKey: ["getSinglePost", id],
    queryFn: () => api.get(`/posts/${id}`),
    select: (res) => res?.data?.data?.post || res?.data?.post,
    enabled: Boolean(id),
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rivu-btn-secondary h-[34px] px-3.5 inline-flex items-center gap-1.5 text-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      {isLoading && (
        <div
          className="rounded-2xl border p-5 space-y-3 animate-pulse"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full" style={{ backgroundColor: "var(--bg-surface-subtle)" }} />
            <div className="space-y-1.5">
              <div className="h-3.5 w-32 rounded" style={{ backgroundColor: "var(--bg-surface-subtle)" }} />
              <div className="h-3 w-20 rounded" style={{ backgroundColor: "var(--bg-surface-subtle)" }} />
            </div>
          </div>
          <div className="h-36 w-full rounded-xl" style={{ backgroundColor: "var(--bg-surface-subtle)" }} />
        </div>
      )}

      {isError && (
        <EmptyState
          title="Post unavailable"
          description={getApiErrorMessage(error, "This post may have been deleted or cannot be reached.")}
          action={
            <button
              type="button"
              onClick={() => navigate("/")}
              className="rivu-btn-primary h-[36px] px-4 cursor-pointer"
            >
              Back to Feed
            </button>
          }
        />
      )}

      {!isLoading && !isError && data && (
        <PostCard post={data} defaultExpandedComments />
      )}
    </div>
  );
}
