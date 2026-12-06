import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Heart,
  ImagePlus,
  MessageCircle,
  Pencil,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import { formatCompactCount, formatRelativeTime } from "../../utils/formatTime";
import Avatar from "../Common/Avatar";
import Button, { ButtonSpinner } from "../UI/Button";
import { SkeletonBlock } from "../UI/Skeleton";

/**
 * Renders a comment or 1-level reply (PDF p.18):
 * - Avatar 32, bubble --hover, radius 12, padding 10 14, author 14/600, time 12/500 --muted, text 14.5
 * - 28px ghost action chips (12.5/600): like, reply, edit, delete (--danger, icon+label, no underline)
 * - 1-level reply thread indented via 2px guide line (--border-strong, ml-[14px], pl-4)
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
    ? comment.likes.some(
        (id) => (typeof id === "string" ? id : id?._id) === currentUserId,
      )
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

  const [confirmingDelete, setConfirmingDelete] = useState(false);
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
        setConfirmingDelete(false);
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
        <Link to={profileHref} className="shrink-0 mt-0.5 rounded-full">
          <Avatar
            src={creator?.photo}
            name={creator?.name}
            userId={creator?._id}
            size={32}
          />
        </Link>

        <div className="flex-1 min-w-0">
          {/* Comment Bubble (PDF p.18: --hover, radius 12, padding 10 14) */}
          <div
            className="rounded-[var(--r-md)] px-[14px] py-[10px]"
            style={{ backgroundColor: "var(--hover)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <Link
                to={profileHref}
                className="text-[14px] font-semibold leading-[1.35] hover:underline truncate"
                style={{ color: "var(--text)" }}
                title={creator?.name || "Rivu User"}
              >
                {creator?.name || "Rivu User"}
              </Link>
              <span
                className="text-[12px] font-medium shrink-0"
                style={{ color: "var(--muted)" }}
              >
                {formatRelativeTime(comment.createdAt)}
              </span>
            </div>

            {isEditing ? (
              <form
                onSubmit={handleSaveEdit}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setIsEditing(false);
                    setEditText(comment.content || "");
                    setEditFile(null);
                  }
                }}
                className="rivu-expand-in mt-2 space-y-2.5"
              >
                <input
                  type="text"
                  autoFocus
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="rivu-field w-full h-10 rounded-[var(--r-md)] border px-3 text-[14.5px]"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text)",
                  }}
                  placeholder="Edit your comment…"
                  aria-label="Edit comment"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <input
                      ref={editFileRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => setEditFile(e.target.files?.[0] || null)}
                      className="sr-only"
                      id={`edit-comment-img-${commentId}`}
                    />
                    <label
                      htmlFor={`edit-comment-img-${commentId}`}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          editFileRef.current?.click();
                        }
                      }}
                      className="h-[34px] px-3 rounded-full inline-flex items-center gap-1.5 text-[13px] font-semibold cursor-pointer transition-colors hover:bg-[var(--surface)]"
                      style={{ color: "var(--muted)" }}
                    >
                      <ImagePlus className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                      <span className="truncate max-w-[160px]">
                        {editFile ? editFile.name : "Change image"}
                      </span>
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setIsEditing(false);
                        setEditText(comment.content || "");
                        setEditFile(null);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      loading={savingEdit}
                    >
                      {savingEdit ? "Saving…" : "Save"}
                    </Button>
                  </div>
                </div>
              </form>
            ) : (
              <>
                {comment.content && (
                  <p
                    className="text-[14.5px] leading-[1.45] mt-1 whitespace-pre-wrap break-words"
                    style={{ color: "var(--text)" }}
                  >
                    {comment.content}
                  </p>
                )}
                {comment.image && (
                  <img
                    src={comment.image}
                    alt="Comment attachment"
                    className="mt-2 max-w-[260px] w-full max-h-56 rounded-[var(--r-md)] border object-cover"
                    style={{ borderColor: "var(--border)" }}
                  />
                )}
              </>
            )}
          </div>

          {/* 28px Ghost Action Chips (PDF p.18) */}
          {!isEditing && (
            <div className="flex flex-wrap items-center gap-1 mt-1">
              <button
                type="button"
                onClick={handleToggleLike}
                aria-pressed={liked}
                aria-label={liked ? "Unlike comment" : "Like comment"}
                className="rivu-hit-target h-7 px-2 rounded-full inline-flex items-center gap-1 text-[12.5px] font-semibold cursor-pointer transition-colors duration-[120ms] hover:bg-[var(--hover)]"
                style={{ color: liked ? "var(--accent)" : "var(--muted)" }}
              >
                <Heart
                  className={`w-3.5 h-3.5 shrink-0 ${likeAnimating ? "rivu-pop" : ""}`}
                  fill={liked ? "currentColor" : "none"}
                  strokeWidth={1.75}
                />
                <span className="tabular-nums">
                  {likesCount > 0 ? formatCompactCount(likesCount) : "Like"}
                </span>
              </button>

              {!isReply && (
                <button
                  type="button"
                  onClick={() => {
                    setReplyComposerOpen((prev) => !prev);
                    setShowReplies(true);
                  }}
                  className="rivu-hit-target h-7 px-2 rounded-full inline-flex items-center gap-1 text-[12.5px] font-semibold cursor-pointer transition-colors duration-[120ms] hover:bg-[var(--hover)] hover:text-[var(--text)]"
                  style={{ color: "var(--muted)" }}
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  <span>Reply</span>
                </button>
              )}

              {isCommentOwner && (
                <button
                  type="button"
                  onClick={() => {
                    setEditText(comment.content || "");
                    setIsEditing(true);
                    setConfirmingDelete(false);
                  }}
                  className="rivu-hit-target h-7 px-2 rounded-full inline-flex items-center gap-1 text-[12.5px] font-semibold cursor-pointer transition-colors duration-[120ms] hover:bg-[var(--hover)] hover:text-[var(--text)]"
                  style={{ color: "var(--muted)" }}
                >
                  <Pencil className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  <span>Edit</span>
                </button>
              )}

              {canDelete && !confirmingDelete && (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="rivu-hit-target h-7 px-2 rounded-full inline-flex items-center gap-1 text-[12.5px] font-semibold cursor-pointer transition-colors duration-[120ms] hover:bg-[var(--danger-tint)]"
                  style={{ color: "var(--danger)" }}
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  <span>Delete</span>
                </button>
              )}

              {canDelete && confirmingDelete && (
                <span className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={handleDelete}
                    className="h-7 px-2.5 rounded-full inline-flex items-center gap-1 text-[12.5px] font-semibold cursor-pointer transition-opacity disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--danger)",
                      color: "var(--on-accent)",
                    }}
                  >
                    {deleting ? <ButtonSpinner size={12} /> : <Trash2 className="w-3 h-3" />}
                    <span>{deleting ? "Deleting…" : "Confirm delete"}</span>
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => setConfirmingDelete(false)}
                    className="h-7 px-2.5 rounded-full inline-flex items-center text-[12.5px] font-semibold cursor-pointer hover:bg-[var(--hover)]"
                    style={{ color: "var(--muted)" }}
                  >
                    Cancel
                  </button>
                </span>
              )}

              {!isReply && repliesCount > 0 && !showReplies && (
                <button
                  type="button"
                  onClick={() => setShowReplies(true)}
                  className="h-7 px-2 rounded-full text-[12.5px] font-semibold cursor-pointer hover:underline"
                  style={{ color: "var(--link)" }}
                >
                  View {formatCompactCount(repliesCount)}{" "}
                  {repliesCount === 1 ? "reply" : "replies"}
                </button>
              )}
            </div>
          )}

          {/* 1-Level Reply Composer (opens below target comment) */}
          {!isReply && replyComposerOpen && (
            <form onSubmit={handleSendReply} className="rivu-expand-in mt-2.5 space-y-2">
              <div className="flex items-center gap-2">
                <div
                  className="rivu-field-focus-within flex-1 min-w-0 h-10 rounded-full border flex items-center pl-4 pr-1.5 transition-[border-color,box-shadow] duration-[100ms]"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-strong)",
                  }}
                >
                  <input
                    type="text"
                    autoFocus
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Reply to ${creator?.name || "comment"}…`}
                    aria-label={`Reply to ${creator?.name || "comment"}`}
                    className="flex-1 min-w-0 bg-transparent border-0 focus:outline-none text-[14.5px] leading-none placeholder:text-[var(--faint)]"
                    style={{ color: "var(--text)" }}
                  />
                  <input
                    ref={replyFileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleReplyFileChange}
                    className="sr-only"
                    id={`reply-file-${commentId}`}
                  />
                  <label
                    htmlFor={`reply-file-${commentId}`}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        replyFileRef.current?.click();
                      }
                    }}
                    aria-label="Attach photo to reply"
                    className="rivu-hit-target w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--hover)] shrink-0"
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
                  loading={sendingReply}
                  disabled={!replyText.trim() && !replyFile}
                  aria-label="Send reply"
                  icon={<Send className="w-4 h-4" strokeWidth={1.75} />}
                />
              </div>

              {replyPreview && (
                <div className="rivu-media-in relative inline-block">
                  <img
                    src={replyPreview}
                    alt="Reply upload preview"
                    className="h-20 rounded-[var(--r-md)] border object-cover"
                    style={{ borderColor: "var(--border)" }}
                  />
                  <button
                    type="button"
                    onClick={clearReplyFile}
                    aria-label="Remove reply image"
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
          )}
        </div>
      </div>

      {/* Indented 1-Level Reply Thread with 2px Vertical Guide Line (PDF p.18: ml-14px pl-16px) */}
      {!isReply && showReplies && (
        <div
          className="rivu-expand-in ml-[14px] pl-4 border-l-2 space-y-2.5 pt-1"
          style={{ borderColor: "var(--border-strong)" }}
        >
          {repliesLoading && (
            <div className="flex items-start gap-2.5 py-1">
              <SkeletonBlock className="w-8 h-8 rounded-full shrink-0" />
              <SkeletonBlock className="h-12 flex-1 rounded-[var(--r-md)]" />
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
              className="text-[13px] font-semibold cursor-pointer hover:underline"
              style={{ color: "var(--link)" }}
            >
              Show more replies
            </button>
          )}
        </div>
      )}
    </div>
  );
}
