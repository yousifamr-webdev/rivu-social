import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import PostCard from "../PostCard/PostCard";
import EmptyState from "../Brand/EmptyState";
import Alert from "../UI/Alert";
import Button from "../UI/Button";
import Pagination from "../UI/Pagination";
import { PostCardSkeleton } from "../UI/Skeleton";

export default function UserPosts({
  id,
  emptyTitle = "No posts yet.",
  emptyDescription = "Posts shared here will appear in this stream.",
}) {
  const [page, setPage] = useState(1);

  const { data, isError, isLoading, error, refetch } = useQuery({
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
        <PostCardSkeleton showMedia />
        <PostCardSkeleton showMedia={false} />
      </div>
    );
  }

  if (isError) {
    return (
      <Alert
        tone="error"
        action={
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        }
      >
        {getApiErrorMessage(error, "Couldn’t load posts.")}
      </Alert>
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
