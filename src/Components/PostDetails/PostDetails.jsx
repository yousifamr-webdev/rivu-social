import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { api } from "../../utils/api";
import PostCard from "../PostCard/PostCard";
import EmptyState from "../Brand/EmptyState";
import Button from "../UI/Button";
import { PostCardSkeleton } from "../UI/Skeleton";

export default function PostDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isError, isLoading, refetch } = useQuery({
    queryKey: ["getSinglePost", id],
    queryFn: () => api.get(`/posts/${id}`),
    select: (res) => res?.data?.data?.post || res?.data?.post,
    enabled: Boolean(id),
  });

  return (
    <div className="rivu-enter space-y-3">
      <div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate(-1)}
          icon={<ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.75} />}
        >
          Back
        </Button>
      </div>

      {isLoading && <PostCardSkeleton showMedia />}

      {(isError || (!isLoading && !data)) && (
        <EmptyState
          variant="error"
          title="This post is unavailable"
          description="It may have been deleted, or the link is wrong. Check the link and try again."
          action={
            <>
              <Button variant="secondary" size="sm" onClick={() => refetch()}>
                Try again
              </Button>
              <Button variant="primary" size="sm" onClick={() => navigate("/")}>
                Back to Feed
              </Button>
            </>
          }
        />
      )}

      {!isLoading && !isError && data && (
        <PostCard
          post={data}
          defaultExpandedComments
          stickyCommentComposer
        />
      )}
    </div>
  );
}
