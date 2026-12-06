import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Bookmark,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Repeat2,
  Share2,
  Trash2,
} from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import { formatCompactCount, formatRelativeTime } from "../../utils/formatTime";
import Avatar from "../Common/Avatar";
import Modal from "../Common/Modal";
import Button from "../UI/Button";
import UpdatePost from "../UpdatePost/UpdatePost";
import { LikesListModal, SharePostModal } from "./PostModals";
import CommentSection from "../Comments/CommentSection";

/**
 * Rivu Post Card (PDF p.15, p.16, p.27, p.33, p.34):
 * - 16px radius, 1px --border, padding 16px mobile / 20px tablet+desktop, no shadow
 * - Header: Avatar 40, name 15/600, @handle · time 13/500 --muted, 34px ghost menu
 * - Media: 12px radius, 1px --border, max-height 480px, no overlays
 * - Stats line: 13px/500, likes clickable (--text 600), hidden when all zero
 * - Action row: 36px buttons (14/600), bookmark right-aligned 40px icon-only
 */
export default function PostCard({
  post,
  defaultExpandedComments = false,
  stickyCommentComposer = false,
}) {
  const queryClient = useQueryClient();
  const currentUserId = localStorage.getItem("userId");
  const menuRef = useRef(null);

  const postId = post?.id || post?._id;
  const author = post?.user;
  const isOwner = author?._id === currentUserId;

  const initialLiked = Array.isArray(post?.likes)
    ? post.likes.some(
        (item) => (typeof item === "string" ? item : item?._id) === currentUserId,
      )
    : false;

  const [liked, setLiked] = useState(initialLiked);
  const [likesCount, setLikesCount] = useState(
    post?.likesCount ?? post?.likes?.length ?? 0,
  );
  const [likePop, setLikePop] = useState(false);

  const [bookmarked, setBookmarked] = useState(Boolean(post?.bookmarked));
  const [bookmarkPop, setBookmarkPop] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [likesModalOpen, setLikesModalOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [commentsExpanded, setCommentsExpanded] = useState(defaultExpandedComments);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLiked(
      Array.isArray(post?.likes)
        ? post.likes.some(
            (item) => (typeof item === "string" ? item : item?._id) === currentUserId,
          )
        : false,
    );
    setLikesCount(post?.likesCount ?? post?.likes?.length ?? 0);
    setBookmarked(Boolean(post?.bookmarked));
  }, [post, currentUserId]);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function handleEsc(e) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen]);

  if (!post) return null;

  const profileHref = isOwner ? "/profile" : `/user/${author?._id}`;
  const commentsCount = post.commentsCount ?? 0;
  const sharesCount = post.sharesCount ?? 0;

  async function handleToggleLike() {
    const next = !liked;
    setLiked(next);
    setLikesCount((c) => Math.max(0, c + (next ? 1 : -1)));
    setLikePop(true);
    setTimeout(() => setLikePop(false), 260);

    try {
      const res = await api.put(`/posts/${postId}/like`);
      const data = res.data?.data;
      if (typeof data?.liked === "boolean") setLiked(data.liked);
      if (typeof data?.likesCount === "number") setLikesCount(data.likesCount);
      queryClient.invalidateQueries({ queryKey: ["postLikes", postId] });
    } catch (err) {
      setLiked(!next);
      setLikesCount((c) => Math.max(0, c + (next ? -1 : 1)));
      toast.error(getApiErrorMessage(err, "Couldn't update like."));
    }
  }

  async function handleToggleBookmark() {
    const next = !bookmarked;
    setBookmarked(next);
    setBookmarkPop(true);
    setTimeout(() => setBookmarkPop(false), 260);

    try {
      const res = await api.put(`/posts/${postId}/bookmark`);
      if (typeof res.data?.data?.bookmarked === "boolean") {
        setBookmarked(res.data.data.bookmarked);
      }
      if (next) {
        toast.success("Saved to bookmarks.");
      }
      queryClient.invalidateQueries({ queryKey: ["getBookmarks"] });
      queryClient.invalidateQueries({ queryKey: ["getUserData"] });
    } catch (err) {
      setBookmarked(!next);
      toast.error(getApiErrorMessage(err, "Couldn't update bookmark."));
    }
  }

  async function handleDeletePost() {
    setDeleting(true);
    try {
      const res = await api.delete(`/posts/${postId}`);
      if (res.data?.success) {
        toast.success("Post deleted.");
        setDeleteOpen(false);
        queryClient.invalidateQueries({ queryKey: ["getFeedPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getUserPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getBookmarks"] });
        queryClient.invalidateQueries({ queryKey: ["getSinglePost", postId] });
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't delete post."));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <article
      className="rounded-[var(--r-lg)] border p-4 min-[900px]:p-5"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
      }}
    >
      {/* Shared indicator */}
      {post.isShare && (
        <div
          className="flex items-center gap-1.5 text-[13px] font-semibold mb-2.5"
          style={{ color: "var(--link)" }}
        >
          <Repeat2 className="w-[15px] h-[15px] shrink-0" strokeWidth={1.9} />
          <span>{author?.name} shared a post</span>
        </div>
      )}

      {/* 2. Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to={profileHref} className="shrink-0 rounded-full">
            <Avatar
              src={author?.photo}
              name={author?.name}
              userId={author?._id}
              size={40}
            />
          </Link>

          <div className="min-w-0 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <Link
              to={profileHref}
              className="text-[15px] font-semibold leading-[1.35] tracking-[-0.005em] hover:underline truncate max-w-full"
              style={{ color: "var(--text)" }}
              title={author?.name || "Rivu User"}
            >
              {author?.name || "Rivu User"}
            </Link>

            <span
              className="text-[13px] font-medium leading-[1.4] tracking-[0.01em] truncate"
              style={{ color: "var(--muted)" }}
            >
              {author?.username && (
                <span title={`@${author.username}`}>@{author.username} · </span>
              )}
              <Link to={`/postdetails/${postId}`} className="hover:underline">
                {formatRelativeTime(post.createdAt)}
              </Link>
            </span>
          </div>
        </div>

        {isOwner && (
          <div className="relative shrink-0" ref={menuRef}>
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="More options"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              icon={<MoreHorizontal className="w-[18px] h-[18px]" strokeWidth={1.75} />}
            />

            {menuOpen && (
              <div
                role="menu"
                aria-label="Post options"
                className="rivu-menu-in absolute right-0 mt-1 w-44 rounded-[var(--r-menu)] border p-1.5 z-40"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                  boxShadow: "var(--shadow)",
                }}
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setEditOpen(true);
                  }}
                  className="w-full h-10 px-2.5 rounded-[var(--r-sm)] text-left text-[14px] font-medium inline-flex items-center gap-2.5 cursor-pointer transition-colors hover:bg-[var(--hover)]"
                  style={{ color: "var(--text)" }}
                >
                  <Pencil className="w-4 h-4 shrink-0" strokeWidth={1.75} style={{ color: "var(--muted)" }} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setDeleteOpen(true);
                  }}
                  className="w-full h-10 px-2.5 rounded-[var(--r-sm)] text-left text-[14px] font-medium inline-flex items-center gap-2.5 cursor-pointer transition-colors hover:bg-[var(--danger-tint)]"
                  style={{ color: "var(--danger)" }}
                >
                  <Trash2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. Body */}
      {post.body && (
        <Link to={`/postdetails/${postId}`} className="block mt-3">
          <p
            className="text-[15px] font-normal leading-[1.55] whitespace-pre-wrap break-words"
            style={{ color: "var(--text)" }}
          >
            {post.body}
          </p>
        </Link>
      )}

      {/* 4. Media (max-height 480px, 12px radius, 1px --border, no overlays) */}
      {post.image && (
        <Link
          to={`/postdetails/${postId}`}
          className="block mt-3 rounded-[var(--r-md)] overflow-hidden border"
          style={{ borderColor: "var(--border)" }}
        >
          <img
            src={post.image}
            alt={post.body || ""}
            className="w-full max-h-[480px] object-cover block"
          />
        </Link>
      )}

      {/* Nested Shared Post Embed */}
      {post.isShare && post.sharedPost && (
        <Link
          to={`/postdetails/${post.sharedPost._id || post.sharedPost.id}`}
          className="block mt-3 rounded-[var(--r-md)] border p-3.5 transition-colors hover:border-[var(--border-strong)]"
          style={{
            backgroundColor: "var(--hover)",
            borderColor: "var(--border)",
          }}
        >
          <div className="flex items-center gap-2 mb-2 min-w-0">
            <Avatar
              src={post.sharedPost.user?.photo}
              name={post.sharedPost.user?.name}
              userId={post.sharedPost.user?._id}
              size={28}
            />
            <span
              className="text-[14px] font-semibold truncate"
              style={{ color: "var(--text)" }}
              title={post.sharedPost.user?.name}
            >
              {post.sharedPost.user?.name}
            </span>
            <span
              className="text-[13px] font-medium shrink-0"
              style={{ color: "var(--muted)" }}
            >
              · {formatRelativeTime(post.sharedPost.createdAt)}
            </span>
          </div>
          {post.sharedPost.body && (
            <p
              className="text-[14.5px] leading-[1.5] whitespace-pre-wrap break-words"
              style={{ color: "var(--text)" }}
            >
              {post.sharedPost.body}
            </p>
          )}
          {post.sharedPost.image && (
            <img
              src={post.sharedPost.image}
              alt={post.sharedPost.body || ""}
              className="mt-2.5 w-full max-h-72 object-cover rounded-[var(--r-md)] border"
              style={{ borderColor: "var(--border)" }}
            />
          )}
        </Link>
      )}

      {/* 5. Stats line (hidden when all zero; zero counts omitted) */}
      {(likesCount > 0 || commentsCount > 0 || sharesCount > 0) && (
        <div
          className="flex items-center gap-3 text-[13px] font-medium tabular-nums mt-3"
          style={{ color: "var(--muted)" }}
        >
          {likesCount > 0 && (
            <button
              type="button"
              onClick={() => setLikesModalOpen(true)}
              className="font-semibold hover:underline cursor-pointer"
              style={{ color: "var(--text)" }}
            >
              {formatCompactCount(likesCount)} {likesCount === 1 ? "like" : "likes"}
            </button>
          )}
          {commentsCount > 0 && (
            <button
              type="button"
              onClick={() => setCommentsExpanded((prev) => !prev)}
              className="hover:underline cursor-pointer"
            >
              {formatCompactCount(commentsCount)} {commentsCount === 1 ? "comment" : "comments"}
            </button>
          )}
          {sharesCount > 0 && (
            <span>
              {formatCompactCount(sharesCount)} {sharesCount === 1 ? "share" : "shares"}
            </span>
          )}
        </div>
      )}

      {/* 6. Single Action Row (36px buttons, 14px/600, bookmark auto-pushed right 40px) */}
      <div
        className="flex items-center gap-1 pt-2 mt-2 border-t"
        style={{ borderColor: "var(--border)" }}
      >
        <button
          type="button"
          onClick={handleToggleLike}
          aria-pressed={liked}
          aria-label={liked ? "Unlike" : "Like"}
          className="rivu-hit-target h-9 px-3 min-[360px]:px-[14px] rounded-full inline-flex items-center justify-center gap-1.5 text-[14px] font-semibold leading-none transition-[background-color,color,transform] duration-[120ms] ease-out active:scale-[0.97] cursor-pointer hover:bg-[var(--hover)]"
          style={{ color: liked ? "var(--accent)" : "var(--muted)" }}
        >
          <Heart
            className={`w-[18px] h-[18px] shrink-0 ${likePop ? "rivu-pop" : ""}`}
            fill={liked ? "currentColor" : "none"}
            strokeWidth={1.75}
          />
          <span className="hidden min-[360px]:inline">
            {liked ? "Liked" : "Like"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setCommentsExpanded((prev) => !prev)}
          aria-expanded={commentsExpanded}
          aria-label="Comment"
          className="rivu-hit-target h-9 px-3 min-[360px]:px-[14px] rounded-full inline-flex items-center justify-center gap-1.5 text-[14px] font-semibold leading-none transition-[background-color,color,transform] duration-[120ms] ease-out active:scale-[0.97] cursor-pointer hover:bg-[var(--hover)]"
          style={{ color: commentsExpanded ? "var(--link)" : "var(--muted)" }}
        >
          <MessageCircle className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} />
          <span className="hidden min-[360px]:inline">Comment</span>
        </button>

        <button
          type="button"
          onClick={() => setShareOpen(true)}
          aria-label="Share"
          className="rivu-hit-target h-9 px-3 min-[360px]:px-[14px] rounded-full inline-flex items-center justify-center gap-1.5 text-[14px] font-semibold leading-none transition-[background-color,color,transform] duration-[120ms] ease-out active:scale-[0.97] cursor-pointer hover:bg-[var(--hover)]"
          style={{ color: "var(--muted)" }}
        >
          <Share2 className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} />
          <span className="hidden min-[360px]:inline">Share</span>
        </button>

        <button
          type="button"
          onClick={handleToggleBookmark}
          aria-label={bookmarked ? "Remove bookmark" : "Bookmark"}
          aria-pressed={bookmarked}
          className="rivu-hit-target ml-auto w-10 h-9 rounded-full inline-flex items-center justify-center transition-[background-color,color,transform] duration-[120ms] ease-out active:scale-[0.97] cursor-pointer hover:bg-[var(--hover)]"
          style={{ color: bookmarked ? "var(--plum)" : "var(--muted)" }}
        >
          <Bookmark
            className={`w-[18px] h-[18px] shrink-0 ${bookmarkPop ? "rivu-pop" : ""}`}
            fill={bookmarked ? "currentColor" : "none"}
            strokeWidth={1.75}
          />
        </button>
      </div>

      {/* 7. Collapsed Top Comment Preview (PDF p.15) */}
      {!commentsExpanded && post.topComment && (
        <div className="mt-2 space-y-2">
          <div className="flex items-start gap-2.5">
            <Link
              to={
                post.topComment.commentCreator?._id === currentUserId
                  ? "/profile"
                  : `/user/${post.topComment.commentCreator?._id}`
              }
              className="shrink-0 mt-0.5 rounded-full"
            >
              <Avatar
                src={post.topComment.commentCreator?.photo}
                name={post.topComment.commentCreator?.name}
                userId={post.topComment.commentCreator?._id}
                size={28}
              />
            </Link>
            <div
              className="flex-1 min-w-0 rounded-[var(--r-md)] px-[14px] py-[10px]"
              style={{ backgroundColor: "var(--hover)" }}
            >
              <div className="flex items-center justify-between gap-2">
                <Link
                  to={
                    post.topComment.commentCreator?._id === currentUserId
                      ? "/profile"
                      : `/user/${post.topComment.commentCreator?._id}`
                  }
                  className="text-[13.5px] font-semibold hover:underline truncate"
                  style={{ color: "var(--text)" }}
                >
                  {post.topComment.commentCreator?.name || "Rivu User"}
                </Link>
                <span
                  className="text-[12px] font-medium shrink-0"
                  style={{ color: "var(--muted)" }}
                >
                  {formatRelativeTime(post.topComment.createdAt)}
                </span>
              </div>
              {post.topComment.content && (
                <p
                  className="text-[14px] leading-[1.45] mt-0.5 break-words"
                  style={{ color: "var(--text)" }}
                >
                  {post.topComment.content}
                </p>
              )}
            </div>
          </div>

          {commentsCount > 1 && (
            <button
              type="button"
              onClick={() => setCommentsExpanded(true)}
              className="text-[13px] font-semibold pl-9 cursor-pointer hover:underline"
              style={{ color: "var(--link)" }}
            >
              View all {formatCompactCount(commentsCount)} comments
            </button>
          )}
        </div>
      )}

      {/* Full Expandable Comments & 1-Level Replies */}
      {commentsExpanded && (
        <CommentSection
          postId={postId}
          postOwnerId={author?._id}
          stickyComposer={stickyCommentComposer}
        />
      )}

      {/* Modals */}
      <UpdatePost
        post={post}
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
      />
      <LikesListModal
        postId={postId}
        isOpen={likesModalOpen}
        onClose={() => setLikesModalOpen(false)}
      />
      <SharePostModal
        post={post}
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
      />

      {/* Delete Confirmation Modal (PDF p.21 & p.34) */}
      <Modal
        isOpen={deleteOpen}
        onClose={() => !deleting && setDeleteOpen(false)}
        title="Delete post?"
        size="sm"
      >
        <p className="text-[15px] leading-[1.5]" style={{ color: "var(--muted)" }}>
          This post and all its comments will be permanently removed.
        </p>
        <div className="flex items-center justify-end gap-2 mt-6">
          <Button
            variant="secondary"
            size="sm"
            disabled={deleting}
            onClick={() => setDeleteOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger-solid"
            size="sm"
            loading={deleting}
            onClick={handleDeletePost}
          >
            {deleting ? "Deleting…" : "Delete"}
          </Button>
        </div>
      </Modal>
    </article>
  );
}
