import React, { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { ImagePlus, Send, X } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import Avatar from "../Common/Avatar";
import Comment from "../Comment/Comment";
import Button from "../UI/Button";
import Alert from "../UI/Alert";
import { SkeletonBlock } from "../UI/Skeleton";

/**
 * Expandable / paginated comments section for a post (PDF p.18 & p.27).
 * Supports text and image comments via POST /posts/:postId/comments.
 */
export default function CommentSection({
  postId,
  postOwnerId,
  limit = 10,
  stickyComposer = false,
}) {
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
      className="rivu-expand-in pt-3.5 mt-3.5 border-t space-y-3.5"
      style={{ borderColor: "var(--border)" }}
    >
      {/* Comment Composer (PDF p.18: Avatar 32 + 40px Pill Input w/ Image Button + 40px Primary Send) */}
      <form
        onSubmit={handleAddComment}
        className={`space-y-2 ${
          stickyComposer
            ? "max-[899px]:sticky max-[899px]:bottom-[calc(64px+env(safe-area-inset-bottom))] max-[899px]:bg-[var(--surface)] max-[899px]:py-2 max-[899px]:z-10"
            : ""
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Avatar
            src={currentUser?.photo}
            name={currentUser?.name || "You"}
            userId={currentUser?._id}
            size={32}
          />

          <div
            className="rivu-field-focus-within flex-1 min-w-0 h-10 rounded-full border flex items-center pl-4 pr-1.5 transition-[border-color,box-shadow] duration-[100ms]"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            <input
              type="text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write a comment…"
              aria-label="Write a comment"
              className="flex-1 min-w-0 bg-transparent border-0 focus:outline-none text-[14.5px] leading-none placeholder:text-[var(--faint)]"
              style={{ color: "var(--text)" }}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
              id={`comment-img-${postId}`}
            />
            <label
              htmlFor={`comment-img-${postId}`}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              aria-label="Attach photo to comment"
              className="rivu-hit-target w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--hover)] hover:text-[var(--text)] shrink-0"
              style={{ color: "var(--muted)" }}
            >
              <ImagePlus className="w-4 h-4" strokeWidth={1.75} />
            </label>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            iconOnly
            loading={submitting}
            disabled={!content.trim() && !selectedFile}
            aria-label="Post comment"
            icon={<Send className="w-4 h-4" strokeWidth={1.75} />}
          />
        </div>

        {previewUrl && (
          <div className="rivu-media-in relative inline-block ml-10">
            <img
              src={previewUrl}
              alt="Comment upload preview"
              className="h-24 rounded-[var(--r-md)] border object-cover"
              style={{ borderColor: "var(--border)" }}
            />
            <button
              type="button"
              onClick={clearImage}
              aria-label="Remove comment image"
              className="rivu-hit-target absolute -top-2 -right-2 w-6 h-6 rounded-full inline-flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: "rgba(18, 21, 54, 0.72)",
                color: "var(--on-accent)",
              }}
            >
              <X className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </div>
        )}
      </form>

      {/* Comments List */}
      {isLoading && (
        <div className="space-y-3 py-1">
          {[1, 2].map((n) => (
            <div key={n} className="flex items-start gap-2.5">
              <SkeletonBlock className="w-8 h-8 rounded-full shrink-0" />
              <SkeletonBlock className="h-14 flex-1 rounded-[var(--r-md)]" />
            </div>
          ))}
        </div>
      )}

      {isError && (
        <Alert tone="error">
          {getApiErrorMessage(error, "Couldn't load comments.")}
        </Alert>
      )}

      {!isLoading && !isError && comments.length === 0 && (
        <p
          className="text-[13px] py-2 text-center"
          style={{ color: "var(--muted)" }}
        >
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
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Newer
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
            Older
          </Button>
        </div>
      )}
    </div>
  );
}
