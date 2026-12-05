import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import Modal from "../Common/Modal";
import Avatar from "../Common/Avatar";

/**
 * Clickable Likes List Modal powered by GET /posts/:postId/likes.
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
    <Modal isOpen={isOpen} onClose={onClose} title="Liked by" maxWidth="max-w-md">
      {isLoading && (
        <div className="py-8 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--rivu-coral)" }} />
        </div>
      )}

      {isError && (
        <p className="text-sm py-4" style={{ color: "var(--color-error)" }}>
          {getApiErrorMessage(error, "Couldn't load likes.")}
        </p>
      )}

      {!isLoading && !isError && likes.length === 0 && (
        <p className="text-sm py-4 text-center" style={{ color: "var(--text-muted)" }}>
          No likes yet. Be the first to like this post.
        </p>
      )}

      <div className="space-y-2.5">
        {likes.map((person) => (
          <Link
            key={person._id}
            to={`/user/${person._id}`}
            onClick={onClose}
            className="flex items-center gap-3 p-2 rounded-xl transition-colors hover:bg-[var(--bg-surface-hover)]"
          >
            <Avatar src={person.photo} name={person.name} size={40} />
            <div className="min-w-0">
              <div className="text-[15px] font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                {person.name}
              </div>
              {person.username && (
                <div className="text-[13px] truncate" style={{ color: "var(--text-muted)" }}>
                  @{person.username}
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {pagination && pagination.numberOfPages > 1 && (
        <div className="flex items-center justify-between pt-4 mt-4 border-t" style={{ borderColor: "var(--border-subtle)" }}>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rivu-btn-secondary h-[34px] px-3.5 text-xs disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            Page {page} of {pagination.numberOfPages}
          </span>
          <button
            type="button"
            disabled={page >= pagination.numberOfPages}
            onClick={() => setPage((p) => p + 1)}
            className="rivu-btn-secondary h-[34px] px-3.5 text-xs disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </Modal>
  );
}

/**
 * Share / Repost Modal powered by POST /posts/:postId/share.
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
    <Modal isOpen={isOpen} onClose={onClose} title="Share Post">
      <form onSubmit={handleShare} className="space-y-4">
        <textarea
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Add your thoughts about this post (optional)…"
          className="rivu-input w-full p-3.5 text-[15px] leading-[1.55] resize-none"
        />

        {targetPost && (
          <div
            className="rounded-xl border p-3.5 space-y-2"
            style={{
              backgroundColor: "var(--bg-surface-subtle)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="flex items-center gap-2">
              <Avatar src={targetPost.user?.photo} name={targetPost.user?.name} size={28} />
              <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                {targetPost.user?.name}
              </span>
            </div>
            {targetPost.body && (
              <p className="text-sm line-clamp-3" style={{ color: "var(--text-secondary)" }}>
                {targetPost.body}
              </p>
            )}
            {targetPost.image && (
              <img
                src={targetPost.image}
                alt="Shared post preview"
                className="w-full max-h-40 object-cover rounded-lg border"
                style={{ borderColor: "var(--border-subtle)" }}
              />
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rivu-btn-secondary h-10 px-4 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rivu-btn-primary h-10 px-5 inline-flex items-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sharing…</span>
              </>
            ) : (
              <span>Share</span>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
