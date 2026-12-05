import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { CheckCheck, ChevronLeft, ChevronRight, Heart, MessageCircle, Repeat2, UserPlus } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import { formatRelativeTime } from "../../utils/formatTime";
import Avatar from "../Common/Avatar";
import EmptyState from "../Brand/EmptyState";

function getNotificationMeta(notif) {
  const actor = notif.actor || notif.sender || notif.from || notif.user || {};
  const actorName = actor.name || "Someone";
  const type = (notif.type || notif.action || "").toLowerCase();

  let icon = <Heart className="w-3.5 h-3.5" />;
  let text = notif.message || "interacted with your post.";

  if (type.includes("follow")) {
    icon = <UserPlus className="w-3.5 h-3.5" />;
    text = notif.message || `${actorName} started following you.`;
  } else if (type.includes("reply")) {
    icon = <MessageCircle className="w-3.5 h-3.5" />;
    text = notif.message || `${actorName} replied to your comment.`;
  } else if (type.includes("comment")) {
    icon = <MessageCircle className="w-3.5 h-3.5" />;
    text = notif.message || `${actorName} commented on your post.`;
  } else if (type.includes("share")) {
    icon = <Repeat2 className="w-3.5 h-3.5" />;
    text = notif.message || `${actorName} shared your post.`;
  } else if (type.includes("like")) {
    icon = <Heart className="w-3.5 h-3.5" />;
    text = notif.message || `${actorName} liked your post.`;
  }

  return { actor, actorName, icon, text };
}

/**
 * 5A Dedicated Notifications View powered by /notifications endpoints.
 */
export default function Notifications() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [markingAll, setMarkingAll] = useState(false);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["notifications", unreadOnly, page],
    queryFn: () =>
      api.get(`/notifications?unread=${unreadOnly}&page=${page}&limit=15`),
    select: (res) => res?.data,
  });

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ["unreadNotificationsCount"],
    queryFn: () => api.get("/notifications/unread-count"),
    select: (res) => res?.data?.data?.unreadCount ?? 0,
  });

  const notifications = data?.data?.notifications || [];
  const pagination = data?.meta?.pagination;

  async function handleMarkAllRead() {
    setMarkingAll(true);
    try {
      const res = await api.patch("/notifications/read-all");
      if (res.data?.success) {
        toast.success("All notifications marked as read.");
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
        queryClient.invalidateQueries({ queryKey: ["unreadNotificationsCount"] });
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't mark all as read."));
    } finally {
      setMarkingAll(false);
    }
  }

  async function handleNotificationClick(notif) {
    const id = notif._id || notif.id;
    const isRead = Boolean(notif.isRead ?? notif.read);

    if (!isRead && id) {
      try {
        await api.patch(`/notifications/${id}/read`);
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
        queryClient.invalidateQueries({ queryKey: ["unreadNotificationsCount"] });
      } catch {
        // Non-blocking
      }
    }

    const postId =
      notif.post?._id ||
      notif.post ||
      (notif.entityType === "post" ? notif.entityId : null) ||
      notif.entity?._id;
    const actorId = (notif.actor || notif.sender || notif.from)?._id;

    if (postId && typeof postId === "string") {
      navigate(`/postdetails/${postId}`);
    } else if (actorId) {
      navigate(`/user/${actorId}`);
    }
  }

  return (
    <div className="space-y-4">
      <div
        className="rounded-2xl border p-5 flex flex-wrap items-center justify-between gap-3"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div>
          <h1
            className="font-display font-bold text-xl tracking-[-0.015em]"
            style={{ color: "var(--text-primary)" }}
          >
            Notifications
          </h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
            {unreadCount > 0 ? `${unreadCount} unread updates` : "You're all caught up."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex p-1 rounded-full border"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            {[
              { value: false, label: "All" },
              { value: true, label: "Unread" },
            ].map((tab) => {
              const active = unreadOnly === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => {
                    setUnreadOnly(tab.value);
                    setPage(1);
                  }}
                  className="h-7 px-3 rounded-full text-xs font-semibold cursor-pointer transition-colors"
                  style={
                    active
                      ? { backgroundColor: "var(--rivu-aubergine)", color: "var(--bg-canvas)" }
                      : { color: "var(--text-muted)" }
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              disabled={markingAll}
              onClick={handleMarkAllRead}
              className="rivu-btn-secondary h-[34px] px-3.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>{markingAll ? "Marking…" : "Mark all as read"}</span>
            </button>
          )}
        </div>
      </div>

      {isLoading && (
        <div
          className="rounded-2xl border p-5 h-48 animate-pulse"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        />
      )}

      {isError && (
        <div
          role="alert"
          className="rounded-2xl border p-4 text-sm font-medium"
          style={{
            backgroundColor: "var(--color-error-soft)",
            borderColor: "var(--color-error)",
            color: "var(--color-error)",
          }}
        >
          {getApiErrorMessage(error, "Couldn't load notifications.")}
        </div>
      )}

      {!isLoading && !isError && notifications.length === 0 && (
        <EmptyState
          title="You're all caught up."
          description="When people like, comment, reply, or follow you, it'll show up here."
        />
      )}

      {notifications.length > 0 && (
        <div
          className="rounded-2xl border overflow-hidden divide-y"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          {notifications.map((notif) => {
            const isRead = Boolean(notif.isRead ?? notif.read);
            const { actor, actorName, icon, text } = getNotificationMeta(notif);

            return (
              <button
                key={notif._id || notif.id}
                type="button"
                onClick={() => handleNotificationClick(notif)}
                className="w-full text-left p-4 flex items-start gap-3 transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)]"
                style={{
                  backgroundColor: isRead ? "transparent" : "var(--rivu-coral-soft)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div className="relative shrink-0">
                  <Avatar src={actor.photo} name={actorName} size={40} />
                  <span
                    className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border flex items-center justify-center"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                      color: "var(--rivu-coral)",
                    }}
                  >
                    {icon}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm leading-snug" style={{ color: "var(--text-primary)" }}>
                    {text}
                  </p>
                  <span className="text-xs mt-1 inline-block" style={{ color: "var(--text-muted)" }}>
                    {formatRelativeTime(notif.createdAt)}
                  </span>
                </div>

                {!isRead && (
                  <span
                    className="w-2 h-2 rounded-full mt-2 shrink-0"
                    style={{ backgroundColor: "var(--rivu-coral)" }}
                    aria-label="Unread notification"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {pagination && pagination.numberOfPages > 1 && (
        <div
          className="rounded-2xl border px-4 py-3 flex items-center justify-between"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rivu-btn-secondary h-[34px] px-3.5 inline-flex items-center gap-1 text-xs disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>
          <span className="text-[13px] font-medium" style={{ color: "var(--text-muted)" }}>
            Page {pagination.currentPage} of {pagination.numberOfPages}
          </span>
          <button
            type="button"
            disabled={page >= pagination.numberOfPages}
            onClick={() => setPage((p) => p + 1)}
            className="rivu-btn-secondary h-[34px] px-3.5 inline-flex items-center gap-1 text-xs disabled:opacity-40 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
