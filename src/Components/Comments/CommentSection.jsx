import React, { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, Send, X } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import Avatar from "../Common/Avatar";
import Comment from "../Comment/Comment";

/**
 * Expandable / paginated comments section for a post.
 * Supports text and image comments via POST /posts/:postId/comments.
 */
export default function CommentSection({ postId, postOwnerId, limit = 10 }) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [content, setContent] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(1);

  const { data: currentUser } = useQuery({
    queryKey: ["getUserData"],
    queryFn: () => api.get("/users/profile-data"),
    select: (res) => res?.data?.data?.user,
    enabled: Boolean(localStorage.getItem("userToken")),
  });

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["getPostComments", postId, page, limit],
    queryFn: () =>
      api.get(`/posts/${postId}/comments?page=${page}&limit=${limit}`),
    select: (res) => res?.data,
    enabled: Boolean(postId),
  });

  const comments = data?.data?.comments || [];
  const pagination = data?.meta?.pagination;

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function clearImage() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleAddComment(e) {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed && !selectedFile) {
      toast.error("Write a comment or attach a photo.");
      return;
    }

    setSubmitting(true);
    try {
      let payload;
      if (selectedFile) {
        const fd = new FormData();
        if (trimmed) fd.append("content", trimmed);
        fd.append("image", selectedFile);
        payload = fd;
      } else {
        payload = { content: trimmed };
      }

      const res = await api.post(`/posts/${postId}/comments`, payload);
      if (res.data?.success) {
        toast.success("Comment added.");
        setContent("");
        clearImage();
        queryClient.invalidateQueries({ queryKey: ["getPostComments", postId] });
        queryClient.invalidateQueries({ queryKey: ["getFeedPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getUserPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getSinglePost", postId] });
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't add your comment."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="pt-3.5 mt-3.5 border-t space-y-3.5"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      {/* Comment Composer */}
      <form onSubmit={handleAddComment} className="space-y-2">
        <div className="flex items-center gap-2.5">
          <Avatar src={currentUser?.photo} name={currentUser?.name || "You"} size={32} />
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a comment…"
            className="rivu-input flex-1 h-10 px-3.5 text-sm"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            id={`comment-img-${postId}`}
          />
          <label
            htmlFor={`comment-img-${postId}`}
            aria-label="Attach photo to comment"
            className="w-10 h-10 rounded-full border inline-flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--bg-surface-hover)]"
            style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
          >
            <ImagePlus className="w-4 h-4" />
          </label>
          <button
            type="submit"
            disabled={submitting || (!content.trim() && !selectedFile)}
            aria-label="Post comment"
            className="rivu-btn-primary w-10 h-10 inline-flex items-center justify-center cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>

        {previewUrl && (
          <div className="relative inline-block ml-10">
            <img
              src={previewUrl}
              alt="Comment upload preview"
              className="h-24 rounded-xl border object-cover"
              style={{ borderColor: "var(--border-subtle)" }}
            />
            <button
              type="button"
              onClick={clearImage}
              aria-label="Remove comment image"
              className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-black/75 text-white inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </form>

      {/* Comments List */}
      {isLoading && (
        <div className="flex items-center gap-2 text-xs py-2" style={{ color: "var(--text-muted)" }}>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading comments…</span>
        </div>
      )}

      {isError && (
        <p className="text-xs" style={{ color: "var(--color-error)" }}>
          {getApiErrorMessage(error, "Couldn't load comments.")}
        </p>
      )}

      {!isLoading && !isError && comments.length === 0 && (
        <p className="text-xs py-1" style={{ color: "var(--text-muted)" }}>
          No comments yet. Start the conversation.
        </p>
      )}

      <div className="space-y-3">
        {comments.map((comment) => (
          <Comment
            key={comment._id || comment.id}
            comment={comment}
            postId={postId}
            postOwnerId={postOwnerId}
          />
        ))}
      </div>

      {pagination && pagination.numberOfPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rivu-btn-secondary h-8 px-3 text-xs disabled:opacity-40 cursor-pointer"
          >
            Newer
          </button>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            Page {page} of {pagination.numberOfPages}
          </span>
          <button
            type="button"
            disabled={page >= pagination.numberOfPages}
            onClick={() => setPage((p) => p + 1)}
            className="rivu-btn-secondary h-8 px-3 text-xs disabled:opacity-40 cursor-pointer"
          >
            Older
          </button>
        </div>
      )}
    </div>
  );
}
