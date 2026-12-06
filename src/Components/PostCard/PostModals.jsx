import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import Modal from "../Common/Modal";
import Avatar from "../Common/Avatar";
import Button from "../UI/Button";
import { Textarea } from "../UI/Input";
import Alert from "../UI/Alert";
import { SkeletonBlock } from "../UI/Skeleton";

/**
 * Clickable Likes List Modal powered by GET /posts/:postId/likes (PDF p.21, width 380).
 */
export function LikesListModal({ postId, isOpen, onClose }) {
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["postLikes", postId, page],
    queryFn: () => api.get(`/posts/${postId}/likes?page=${page}&limit=20`),
    select: (res) => res?.data,
    enabled: isOpen && Boolean(postId),
  });

  const likes = data?.data?.likes || [];
  const pagination = data?.meta?.pagination;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Liked by" size="sm">
      {isLoading && (
        <div className="space-y-3 py-1">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex items-center gap-3">
              <SkeletonBlock className="w-10 h-10 rounded-full shrink-0" />
              <div className="space-y-1.5 flex-1">
                <SkeletonBlock className="h-3.5 w-32" />
                <SkeletonBlock className="h-3 w-20" />
              </div>
            </div>
          ))}
        </div>
      )}

      {isError && (
        <Alert tone="error">
          {getApiErrorMessage(error, "Couldn't load likes.")}
        </Alert>
      )}

      {!isLoading && !isError && likes.length === 0 && (
        <p
          className="text-[14px] py-4 text-center"
          style={{ color: "var(--muted)" }}
        >
          No likes yet. Be the first to like this post.
        </p>
      )}

      <div className="space-y-1">
        {likes.map((person) => (
          <Link
            key={person._id}
            to={`/user/${person._id}`}
            onClick={onClose}
            className="flex items-center gap-3 p-2 rounded-[var(--r-md)] transition-colors duration-[120ms] hover:bg-[var(--hover)]"
          >
            <Avatar
              src={person.photo}
              name={person.name}
              userId={person._id}
              size={40}
            />
            <div className="min-w-0">
              <div
                className="text-[15px] font-semibold leading-[1.35] truncate"
                style={{ color: "var(--text)" }}
                title={person.name}
              >
                {person.name}
              </div>
              {person.username && (
                <div
                  className="text-[13px] font-medium truncate"
                  style={{ color: "var(--muted)" }}
                >
                  @{person.username}
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {pagination && pagination.numberOfPages > 1 && (
        <div
          className="flex items-center justify-between pt-4 mt-4 border-t"
          style={{ borderColor: "var(--border)" }}
        >
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span
            className="text-[13px] font-medium tabular-nums"
            style={{ color: "var(--muted)" }}
          >
            Page {page} of {pagination.numberOfPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= pagination.numberOfPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </Modal>
  );
}

/**
 * Share / Repost Modal powered by POST /posts/:postId/share (PDF p.21).
 */
export function SharePostModal({ post, isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [body, setBody] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const targetPost = post?.sharedPost || post;
  const targetId = targetPost?.id || targetPost?._id || post?.id || post?._id;

  async function handleShare(e) {
    e.preventDefault();
    if (!targetId) return;
    setIsSubmitting(true);
    try {
      const payload = body.trim() ? { body: body.trim() } : {};
      const res = await api.post(`/posts/${targetId}/share`, payload);
      if (res.data?.success) {
        toast.success("Post shared to your stream.");
        setBody("");
        queryClient.invalidateQueries({ queryKey: ["getFeedPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getUserPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getSinglePost"] });
        onClose?.();
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't share this post."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Share Post" size="default">
      <form onSubmit={handleShare} className="space-y-4">
        <Textarea
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Add your thoughts about this post (optional)…"
          aria-label="Share caption"
          className="resize-none"
        />

        {targetPost && (
          <div
            className="rounded-[var(--r-md)] border p-3.5 space-y-2"
            style={{
              backgroundColor: "var(--hover)",
              borderColor: "var(--border)",
            }}
          >
            <div className="flex items-center gap-2">
              <Avatar
                src={targetPost.user?.photo}
                name={targetPost.user?.name}
                userId={targetPost.user?._id}
                size={28}
              />
              <span
                className="text-[14px] font-semibold truncate"
                style={{ color: "var(--text)" }}
              >
                {targetPost.user?.name}
              </span>
            </div>
            {targetPost.body && (
              <p
                className="text-[14px] leading-[1.45] line-clamp-3"
                style={{ color: "var(--muted)" }}
              >
                {targetPost.body}
              </p>
            )}
            {targetPost.image && (
              <img
                src={targetPost.image}
                alt="Shared post preview"
                className="w-full max-h-40 object-cover rounded-[var(--r-sm)] border"
                style={{ borderColor: "var(--border)" }}
              />
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" loading={isSubmitting}>
            {isSubmitting ? "Sharing…" : "Share"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
