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
import { formatRelativeTime } from "../../utils/formatTime";
import Avatar from "../Common/Avatar";
import UpdatePost from "../UpdatePost/UpdatePost";
import { LikesListModal, SharePostModal } from "./PostModals";
import Comment from "../Comment/Comment";
import CommentSection from "../Comments/CommentSection";

/**
 * 3A Rivu Post Card (16px radius, 20px padding, 1px hairline border).
 * Supports likes + likes modal, bookmarks, share/repost embeds, owner edit/delete,
 * topComment preview, and expandable inline comments + 1-level replies.
 */
export default function PostCard({ post, defaultExpandedComments = false }) {
  const queryClient = useQueryClient();
  const currentUserId = localStorage.getItem("userId");
  const menuRef = useRef(null);

  const postId = post?.id || post?._id;
  const author = post?.user;
  const isOwner = author?._id === currentUserId;

  const initialLiked = Array.isArray(post?.likes)
    ? post.likes.some((item) => (typeof item === "string" ? item : item?._id) === currentUserId)
    : false;

  const [liked, setLiked] = useState(initialLiked);
  const [likesCount, setLikesCount] = useState(post?.likesCount ?? post?.likes?.length ?? 0);
  const [likePop, setLikePop] = useState(false);

  const [bookmarked, setBookmarked] = useState(Boolean(post?.bookmarked));
  const [bookmarkPop, setBookmarkPop] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [likesModalOpen, setLikesModalOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [commentsExpanded, setCommentsExpanded] = useState(defaultExpandedComments);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLiked(
      Array.isArray(post?.likes)
        ? post.likes.some((item) => (typeof item === "string" ? item : item?._id) === currentUserId)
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
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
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
      toast.success(next ? "Saved to bookmarks." : "Removed from bookmarks.");
      queryClient.invalidateQueries({ queryKey: ["getBookmarks"] });
      queryClient.invalidateQueries({ queryKey: ["getUserData"] });
    } catch (err) {
      setBookmarked(!next);
      toast.error(getApiErrorMessage(err, "Couldn't update bookmark."));
    }
  }

  async function handleDeletePost() {
    setMenuOpen(false);
    setDeleting(true);
    try {
      const res = await api.delete(`/posts/${postId}`);
      if (res.data?.success) {
        toast.success("Post deleted.");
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
      className="rounded-2xl border p-5 transition-colors"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      {/* Share indicator */}
      {post.isShare && (
        <div
          className="flex items-center gap-1.5 text-[12px] font-medium mb-2.5"
          style={{ color: "var(--rivu-indigo)" }}
        >
          <Repeat2 className="w-3.5 h-3.5" strokeWidth={2} />
          <span>{author?.name} shared a post</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to={profileHref} className="shrink-0">
            <Avatar src={author?.photo} name={author?.name} size={40} />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Link
                to={profileHref}
                className="text-[15px] font-semibold leading-[1.35] hover:underline truncate"
                style={{ color: "var(--text-primary)" }}
              >
                {author?.name || "Rivu User"}
              </Link>
              {author?.username && (
                <span className="text-[13px] truncate" style={{ color: "var(--text-muted)" }}>
                  @{author.username}
                </span>
              )}
            </div>
            <Link
              to={`/postdetails/${postId}`}
              className="text-[13px] font-medium hover:underline inline-block"
              style={{ color: "var(--text-muted)" }}
            >
              {formatRelativeTime(post.createdAt)}
            </Link>
          </div>
        </div>

        {isOwner && (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Post options"
              aria-expanded={menuOpen}
              className="w-9 h-9 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)]"
              style={{ color: "var(--text-muted)" }}
            >
              <MoreHorizontal className="w-5 h-5" strokeWidth={1.85} />
            </button>

            {menuOpen && (
              <div
                className="absolute right-0 mt-1 w-40 rounded-xl border p-1.5 z-20"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  boxShadow: "var(--shadow-popover)",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setEditOpen(true);
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left text-sm font-medium inline-flex items-center gap-2 cursor-pointer hover:bg-[var(--bg-surface-hover)]"
                  style={{ color: "var(--text-primary)" }}
                >
                  <Pencil className="w-4 h-4" strokeWidth={1.85} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeletePost}
                  className="w-full px-3 py-2 rounded-lg text-left text-sm font-medium inline-flex items-center gap-2 cursor-pointer hover:bg-[var(--bg-surface-hover)] disabled:opacity-50"
                  style={{ color: "var(--color-error)" }}
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.85} />
                  <span>{deleting ? "Deleting…" : "Delete"}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Body */}
      {post.body && (
        <Link to={`/postdetails/${postId}`} className="block mt-3">
          <p
            className="text-[15px] leading-[1.55] whitespace-pre-wrap break-words"
            style={{ color: "var(--text-primary)" }}
          >
            {post.body}
          </p>
        </Link>
      )}

      {/* Media */}
      {post.image && (
        <Link
          to={`/postdetails/${postId}`}
          className="block mt-3 rounded-xl overflow-hidden border"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <img
            src={post.image}
            alt={post.body || "Post media"}
            className="w-full max-h-[520px] object-cover block"
          />
        </Link>
      )}

      {/* Nested Shared Post Embed */}
      {post.isShare && post.sharedPost && (
        <Link
          to={`/postdetails/${post.sharedPost._id || post.sharedPost.id}`}
          className="block mt-3 rounded-xl border p-3.5 transition-colors hover:border-[var(--border-strong)]"
          style={{
            backgroundColor: "var(--bg-surface-subtle)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Avatar
              src={post.sharedPost.user?.photo}
              name={post.sharedPost.user?.name}
              size={28}
            />
            <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              {post.sharedPost.user?.name}
            </span>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              · {formatRelativeTime(post.sharedPost.createdAt)}
            </span>
          </div>
          {post.sharedPost.body && (
            <p
              className="text-sm leading-relaxed whitespace-pre-wrap"
              style={{ color: "var(--text-secondary)" }}
            >
              {post.sharedPost.body}
            </p>
          )}
          {post.sharedPost.image && (
            <img
              src={post.sharedPost.image}
              alt={post.sharedPost.body || "Shared media"}
              className="mt-2.5 w-full max-h-72 object-cover rounded-lg border"
              style={{ borderColor: "var(--border-subtle)" }}
            />
          )}
        </Link>
      )}

      {/* Engagement Counters Row (Clickable Likes List) */}
      {(likesCount > 0 || commentsCount > 0 || sharesCount > 0) && (
        <div
          className="flex items-center justify-between text-[13px] font-medium mt-3 pt-1"
          style={{ color: "var(--text-muted)" }}
        >
          <div>
            {likesCount > 0 && (
              <button
                type="button"
                onClick={() => setLikesModalOpen(true)}
                className="hover:underline cursor-pointer"
              >
                {likesCount} {likesCount === 1 ? "like" : "likes"}
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            {commentsCount > 0 && (
              <button
                type="button"
                onClick={() => setCommentsExpanded((prev) => !prev)}
                className="hover:underline cursor-pointer"
              >
                {commentsCount} {commentsCount === 1 ? "comment" : "comments"}
              </button>
            )}
            {sharesCount > 0 && (
              <span>
                {sharesCount} {sharesCount === 1 ? "share" : "shares"}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Action Bar */}
      <div
        className="flex items-center justify-between gap-1 pt-2.5 mt-3 border-t"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <button
          type="button"
          onClick={handleToggleLike}
          aria-pressed={liked}
          className="h-10 px-3 rounded-full inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)]"
          style={{ color: liked ? "var(--rivu-coral)" : "var(--text-muted)" }}
        >
          <Heart
            className={`w-[18px] h-[18px] ${likePop ? "rivu-pop" : ""}`}
            fill={liked ? "currentColor" : "none"}
            strokeWidth={1.85}
          />
          <span>{liked ? "Liked" : "Like"}</span>
        </button>

        <button
          type="button"
          onClick={() => setCommentsExpanded((prev) => !prev)}
          aria-expanded={commentsExpanded}
          className="h-10 px-3 rounded-full inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)]"
          style={{ color: commentsExpanded ? "var(--rivu-indigo)" : "var(--text-muted)" }}
        >
          <MessageCircle className="w-[18px] h-[18px]" strokeWidth={1.85} />
          <span>Comment</span>
        </button>

        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="h-10 px-3 rounded-full inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)]"
          style={{ color: "var(--text-muted)" }}
        >
          <Share2 className="w-[18px] h-[18px]" strokeWidth={1.85} />
          <span>Share</span>
        </button>

        <button
          type="button"
          onClick={handleToggleBookmark}
          aria-label={bookmarked ? "Remove bookmark" : "Bookmark post"}
          aria-pressed={bookmarked}
          className="w-10 h-10 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)]"
          style={{ color: bookmarked ? "var(--rivu-plum)" : "var(--text-muted)" }}
        >
          <Bookmark
            className={`w-[18px] h-[18px] ${bookmarkPop ? "rivu-pop" : ""}`}
            fill={bookmarked ? "currentColor" : "none"}
            strokeWidth={1.85}
          />
        </button>
      </div>

      {/* Collapsed topComment Preview */}
      {!commentsExpanded && post.topComment && (
        <div
          className="pt-3 mt-3 border-t space-y-2"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <Comment
            comment={post.topComment}
            postId={postId}
            postOwnerId={author?._id}
          />
          {commentsCount > 1 && (
            <button
              type="button"
              onClick={() => setCommentsExpanded(true)}
              className="text-xs font-semibold pl-10 cursor-pointer hover:underline"
              style={{ color: "var(--rivu-indigo)" }}
            >
              View all {commentsCount} comments
            </button>
          )}
        </div>
      )}

      {/* Full Expandable Comment & 1-Level Reply Thread */}
      {commentsExpanded && (
        <CommentSection postId={postId} postOwnerId={author?._id} />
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
    </article>
  );
}
