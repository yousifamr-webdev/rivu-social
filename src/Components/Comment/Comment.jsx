import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  CornerDownRight,
  Heart,
  ImagePlus,
  Loader2,
  Pencil,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import { formatRelativeTime } from "../../utils/formatTime";
import Avatar from "../Common/Avatar";

/**
 * Renders a comment or 1-level reply with like, owner edit,
 * comment-owner or post-owner delete, and 1-level reply thread.
 */
export default function Comment({
  comment,
  postId,
  postOwnerId,
  isReply = false,
  parentCommentId = null,
}) {
  const queryClient = useQueryClient();
  const currentUserId = localStorage.getItem("userId");

  const resolvedPostId = postId || comment?.post;
  const commentId = comment?._id || comment?.id;
  const creator = comment?.commentCreator;
  const isCommentOwner = creator?._id === currentUserId;
  const canDelete = isCommentOwner || postOwnerId === currentUserId;

  const initialLiked = Array.isArray(comment?.likes)
    ? comment.likes.some((id) => (typeof id === "string" ? id : id?._id) === currentUserId)
    : false;

  const [liked, setLiked] = useState(initialLiked);
  const [likesCount, setLikesCount] = useState(
    comment?.likesCount ?? comment?.likes?.length ?? 0,
  );
  const [likeAnimating, setLikeAnimating] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment?.content || "");
  const [editFile, setEditFile] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [showReplies, setShowReplies] = useState(false);
  const [replyComposerOpen, setReplyComposerOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replyFile, setReplyFile] = useState(null);
  const [replyPreview, setReplyPreview] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [replyPage, setReplyPage] = useState(1);

  const replyFileRef = useRef(null);
  const editFileRef = useRef(null);

  const repliesCount = comment?.repliesCount ?? 0;

  const { data: repliesData, isLoading: repliesLoading } = useQuery({
    queryKey: ["commentReplies", resolvedPostId, commentId, replyPage],
    queryFn: () =>
      api.get(
        `/posts/${resolvedPostId}/comments/${commentId}/replies?page=${replyPage}&limit=10`,
      ),
    select: (res) => res?.data,
    enabled: !isReply && showReplies && Boolean(resolvedPostId && commentId),
  });

  if (!comment) return null;

  const replies = repliesData?.data?.replies || [];
  const repliesPagination = repliesData?.meta?.pagination;

  function invalidateCommentQueries({ skipOwnReplies = false } = {}) {
    queryClient.invalidateQueries({ queryKey: ["getPostComments", resolvedPostId] });
    queryClient.invalidateQueries({ queryKey: ["getFeedPosts"] });
    queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
    queryClient.invalidateQueries({ queryKey: ["getUserPosts"] });
    queryClient.invalidateQueries({ queryKey: ["getSinglePost", resolvedPostId] });
    if (parentCommentId) {
      queryClient.invalidateQueries({
        queryKey: ["commentReplies", resolvedPostId, parentCommentId],
      });
    }
    if (skipOwnReplies) {
      queryClient.removeQueries({
        queryKey: ["commentReplies", resolvedPostId, commentId],
      });
    } else {
      queryClient.invalidateQueries({
        queryKey: ["commentReplies", resolvedPostId, commentId],
      });
    }
  }

  async function handleToggleLike() {
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikesCount((c) => Math.max(0, c + (nextLiked ? 1 : -1)));
    setLikeAnimating(true);
    setTimeout(() => setLikeAnimating(false), 260);

    try {
      const res = await api.put(
        `/posts/${resolvedPostId}/comments/${commentId}/like`,
      );
      const data = res.data?.data;
      if (typeof data?.liked === "boolean") setLiked(data.liked);
      if (typeof data?.likesCount === "number") setLikesCount(data.likesCount);
    } catch (err) {
      setLiked(!nextLiked);
      setLikesCount((c) => Math.max(0, c + (nextLiked ? -1 : 1)));
      toast.error(getApiErrorMessage(err, "Couldn't update comment like."));
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    const trimmed = editText.trim();
    if (!trimmed && !editFile) {
      toast.error("Comment cannot be empty.");
      return;
    }

    setSavingEdit(true);
    try {
      let payload;
      if (editFile) {
        const fd = new FormData();
        if (trimmed) fd.append("content", trimmed);
        fd.append("image", editFile);
        payload = fd;
      } else {
        payload = { content: trimmed };
      }
      const res = await api.put(
        `/posts/${resolvedPostId}/comments/${commentId}`,
        payload,
      );
      if (res.data?.success) {
        toast.success("Comment updated.");
        setIsEditing(false);
        setEditFile(null);
        invalidateCommentQueries();
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't update comment."));
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await api.delete(
        `/posts/${resolvedPostId}/comments/${commentId}`,
      );
      if (res.data?.success) {
        toast.success(isReply ? "Reply deleted." : "Comment deleted.");
        invalidateCommentQueries({ skipOwnReplies: !isReply });
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't delete comment."));
    } finally {
      setDeleting(false);
    }
  }

  function handleReplyFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (replyPreview) URL.revokeObjectURL(replyPreview);
    setReplyFile(file);
    setReplyPreview(URL.createObjectURL(file));
  }

  function clearReplyFile() {
    if (replyPreview) URL.revokeObjectURL(replyPreview);
    setReplyFile(null);
    setReplyPreview("");
    if (replyFileRef.current) replyFileRef.current.value = "";
  }

  async function handleSendReply(e) {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed && !replyFile) {
      toast.error("Write a reply or attach a photo.");
      return;
    }

    setSendingReply(true);
    try {
      let payload;
      if (replyFile) {
        const fd = new FormData();
        if (trimmed) fd.append("content", trimmed);
        fd.append("image", replyFile);
        payload = fd;
      } else {
        payload = { content: trimmed };
      }

      const res = await api.post(
        `/posts/${resolvedPostId}/comments/${commentId}/replies`,
        payload,
      );
      if (res.data?.success) {
        toast.success("Reply added.");
        setReplyText("");
        clearReplyFile();
        setReplyComposerOpen(false);
        setShowReplies(true);
        invalidateCommentQueries();
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't post your reply."));
    } finally {
      setSendingReply(false);
    }
  }

  const profileHref =
    creator?._id === currentUserId ? "/profile" : `/user/${creator?._id}`;

  return (
    <div className="space-y-2">
      <div className="flex items-start gap-2.5">
        <Link to={profileHref} className="shrink-0 mt-0.5">
          <Avatar src={creator?.photo} name={creator?.name} size={32} />
        </Link>

        <div className="flex-1 min-w-0">
          {/* Comment Bubble */}
          <div
            className="rounded-xl px-3.5 py-2.5"
            style={{ backgroundColor: "var(--bg-surface-subtle)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <Link
                to={profileHref}
                className="text-[14px] font-semibold hover:underline truncate"
                style={{ color: "var(--text-primary)" }}
              >
                {creator?.name || "Rivu User"}
              </Link>
              <span className="text-[12px] shrink-0" style={{ color: "var(--text-muted)" }}>
                {formatRelativeTime(comment.createdAt)}
              </span>
            </div>

            {isEditing ? (
              <form onSubmit={handleSaveEdit} className="mt-2 space-y-2">
                <input
                  type="text"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="rivu-input w-full h-9 px-3 text-sm"
                  placeholder="Edit your comment…"
                />
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <input
                      ref={editFileRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => setEditFile(e.target.files?.[0] || null)}
                      className="hidden"
                      id={`edit-comment-img-${commentId}`}
                    />
                    <label
                      htmlFor={`edit-comment-img-${commentId}`}
                      className="text-xs inline-flex items-center gap-1 cursor-pointer hover:underline"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>{editFile ? editFile.name : "Change image"}</span>
                    </label>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setEditText(comment.content || "");
                        setEditFile(null);
                      }}
                      className="rivu-btn-secondary h-7 px-3 text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingEdit}
                      className="rivu-btn-primary h-7 px-3 text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      {savingEdit && <Loader2 className="w-3 h-3 animate-spin" />}
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <>
                {comment.content && (
                  <p
                    className="text-[14px] leading-[1.5] mt-1 whitespace-pre-wrap break-words"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {comment.content}
                  </p>
                )}
                {comment.image && (
                  <img
                    src={comment.image}
                    alt="Comment attachment"
                    className="mt-2 max-h-56 rounded-xl border object-cover"
                    style={{ borderColor: "var(--border-subtle)" }}
                  />
                )}
              </>
            )}
          </div>

          {/* Inline Comment Action Bar */}
          <div className="flex flex-wrap items-center gap-3 px-1.5 mt-1 text-[12px] font-medium">
            <button
              type="button"
              onClick={handleToggleLike}
              className="inline-flex items-center gap-1 cursor-pointer transition-colors hover:opacity-80"
              style={{ color: liked ? "var(--rivu-coral)" : "var(--text-muted)" }}
            >
              <Heart
                className={`w-3.5 h-3.5 ${likeAnimating ? "rivu-pop" : ""}`}
                fill={liked ? "currentColor" : "none"}
                strokeWidth={1.85}
              />
              <span>{likesCount > 0 ? likesCount : "Like"}</span>
            </button>

            {!isReply && (
              <button
                type="button"
                onClick={() => {
                  setReplyComposerOpen((prev) => !prev);
                  setShowReplies(true);
                }}
                className="inline-flex items-center gap-1 cursor-pointer hover:underline"
                style={{ color: "var(--text-muted)" }}
              >
                <CornerDownRight className="w-3.5 h-3.5" strokeWidth={1.85} />
                <span>Reply</span>
              </button>
            )}

            {isCommentOwner && !isEditing && (
              <button
                type="button"
                onClick={() => {
                  setEditText(comment.content || "");
                  setIsEditing(true);
                }}
                className="inline-flex items-center gap-1 cursor-pointer hover:underline"
                style={{ color: "var(--text-muted)" }}
              >
                <Pencil className="w-3 h-3" strokeWidth={1.85} />
                <span>Edit</span>
              </button>
            )}

            {canDelete && (
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="inline-flex items-center gap-1 cursor-pointer hover:underline disabled:opacity-50"
                style={{ color: "var(--color-error)" }}
              >
                <Trash2 className="w-3 h-3" strokeWidth={1.85} />
                <span>{deleting ? "Deleting…" : "Delete"}</span>
              </button>
            )}

            {!isReply && repliesCount > 0 && !showReplies && (
              <button
                type="button"
                onClick={() => setShowReplies(true)}
                className="font-semibold cursor-pointer hover:underline"
                style={{ color: "var(--rivu-indigo)" }}
              >
                View {repliesCount} {repliesCount === 1 ? "reply" : "replies"}
              </button>
            )}
          </div>

          {/* 1-Level Reply Composer */}
          {!isReply && replyComposerOpen && (
            <form onSubmit={handleSendReply} className="mt-2.5 ml-2 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Reply to ${creator?.name || "comment"}…`}
                  className="rivu-input flex-1 h-9 px-3 text-sm"
                />
                <input
                  ref={replyFileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleReplyFileChange}
                  className="hidden"
                  id={`reply-file-${commentId}`}
                />
                <label
                  htmlFor={`reply-file-${commentId}`}
                  aria-label="Attach photo to reply"
                  className="w-9 h-9 rounded-full border inline-flex items-center justify-center cursor-pointer hover:bg-[var(--bg-surface-hover)]"
                  style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
                >
                  <ImagePlus className="w-4 h-4" />
                </label>
                <button
                  type="submit"
                  disabled={sendingReply || (!replyText.trim() && !replyFile)}
                  aria-label="Send reply"
                  className="rivu-btn-primary w-9 h-9 inline-flex items-center justify-center cursor-pointer"
                >
                  {sendingReply ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>
              {replyPreview && (
                <div className="relative inline-block">
                  <img
                    src={replyPreview}
                    alt="Reply upload preview"
                    className="h-20 rounded-xl border object-cover"
                    style={{ borderColor: "var(--border-subtle)" }}
                  />
                  <button
                    type="button"
                    onClick={clearReplyFile}
                    aria-label="Remove reply image"
                    className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-black/75 text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </form>
          )}
        </div>
      </div>

      {/* Indented 1-Level Reply Thread with 2px Vertical Guide Line */}
      {!isReply && showReplies && (
        <div
          className="ml-10 pl-3.5 border-l-2 space-y-2.5 pt-1"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          {repliesLoading && (
            <div className="flex items-center gap-2 text-xs py-1" style={{ color: "var(--text-muted)" }}>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Loading replies…</span>
            </div>
          )}

          {replies.map((reply) => (
            <Comment
              key={reply._id || reply.id}
              comment={reply}
              postId={resolvedPostId}
              postOwnerId={postOwnerId}
              isReply
              parentCommentId={commentId}
            />
          ))}

          {repliesPagination && replyPage < repliesPagination.numberOfPages && (
            <button
              type="button"
              onClick={() => setReplyPage((p) => p + 1)}
              className="text-xs font-semibold cursor-pointer hover:underline"
              style={{ color: "var(--rivu-indigo)" }}
            >
              Show more replies
            </button>
          )}
        </div>
      )}
    </div>
  );
}
