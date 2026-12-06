import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  CheckCheck,
  Heart,
  MessageCircle,
  Repeat2,
  UserPlus,
} from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import { formatRelativeTime } from "../../utils/formatTime";
import Avatar from "../Common/Avatar";
import EmptyState from "../Brand/EmptyState";
import Button from "../UI/Button";
import SegmentedTabs from "../UI/SegmentedTabs";
import { UnreadDot } from "../UI/Badge";
import Alert from "../UI/Alert";
import Pagination from "../UI/Pagination";
import { NotificationsSkeleton } from "../UI/Skeleton";

function getNotificationMeta(notif) {
  const actor = notif.actor || notif.sender || notif.from || notif.user || {};
  const actorName = actor.name || "Someone";
  const type = (notif.type || notif.action || "").toLowerCase();

  let Icon = Heart;
  let badgeColor = "var(--accent)";
  let actionPhrase = "interacted with your post.";

  if (type.includes("follow")) {
    Icon = UserPlus;
    badgeColor = "var(--avatar-0)";
    actionPhrase = "started following you.";
  } else if (type.includes("reply")) {
    Icon = MessageCircle;
    badgeColor = "var(--accent)";
    actionPhrase = "replied to your comment.";
  } else if (type.includes("comment")) {
    Icon = MessageCircle;
    badgeColor = "var(--avatar-1)";
    actionPhrase = "commented on your post.";
  } else if (type.includes("share")) {
    Icon = Repeat2;
    badgeColor = "var(--avatar-1)";
    actionPhrase = "shared your post.";
  } else if (type.includes("like")) {
    Icon = Heart;
    badgeColor = "var(--accent)";
    actionPhrase = "liked your post.";
  }

  // Prefer explicit API message if provided, while keeping actor name bold when possible
  const rawMessage = typeof notif.message === "string" ? notif.message.trim() : "";
  const messageWithoutActor =
    rawMessage && rawMessage.toLowerCase().startsWith(actorName.toLowerCase())
      ? rawMessage.slice(actorName.length).trim()
      : null;

  return {
    actor,
    actorName,
    Icon,
    badgeColor,
    rawMessage,
    messageWithoutActor: messageWithoutActor ?? actionPhrase,
  };
}

/**
 * Notifications view (PDF p.20 & p.29):
 * - Header card: Jakarta 20/700, subtitle "{n} unread updates", All | Unread segmented tabs, Mark all as read (secondary sm)
 * - Row: padding 14 20, avatar 44 with 20px typed badge, text 15 with name 600, time 12.5 --muted
 * - Unread: --accent-tint fill, 3px left indicator (radius 0 3 3 0), 8px coral dot right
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
    <div className="rivu-enter space-y-3">
      <div
        className="rounded-[var(--r-lg)] border p-5 space-y-3"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1
              className="font-display font-bold text-[20px] leading-[1.3] tracking-[-0.015em]"
              style={{ color: "var(--ink)" }}
            >
              Notifications
            </h1>
            <p
              className="text-[13px] font-medium mt-0.5 tabular-nums"
              style={{ color: "var(--muted)" }}
            >
              {unreadCount > 0
                ? `${unreadCount} ${unreadCount === 1 ? "unread update" : "unread updates"}`
                : "You’re all caught up."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SegmentedTabs
              ariaLabel="Notifications filter"
              value={unreadOnly ? "unread" : "all"}
              onChange={(key) => {
                setUnreadOnly(key === "unread");
                setPage(1);
              }}
              tabs={[
                { key: "all", label: "All" },
                { key: "unread", label: "Unread" },
              ]}
            />

            {unreadCount > 0 && (
              <Button
                variant="secondary"
                size="sm"
                loading={markingAll}
                onClick={handleMarkAllRead}
                icon={<CheckCheck className="w-4 h-4 shrink-0" strokeWidth={1.75} />}
              >
                <span className="hidden min-[440px]:inline">
                  {markingAll ? "Marking…" : "Mark all as read"}
                </span>
              </Button>
            )}
          </div>
        </div>
      </div>

      {isLoading && <NotificationsSkeleton />}

      {isError && (
        <Alert tone="error">
          {getApiErrorMessage(error, "Couldn't load notifications.")}
        </Alert>
      )}

      {!isLoading && !isError && notifications.length === 0 && (
        <EmptyState
          title="You’re all caught up."
          description="When people like, comment, reply, or follow you, it’ll show up here."
        />
      )}

      {notifications.length > 0 && (
        <div
          className="rounded-[var(--r-lg)] border overflow-hidden divide-y"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          {notifications.map((notif) => {
            const isRead = Boolean(notif.isRead ?? notif.read);
            const { actor, actorName, Icon, badgeColor, rawMessage, messageWithoutActor } =
              getNotificationMeta(notif);

            return (
              <button
                key={notif._id || notif.id}
                type="button"
                onClick={() => handleNotificationClick(notif)}
                className="relative w-full text-left py-[14px] px-5 flex items-center gap-3.5 transition-colors duration-[200ms] ease-out cursor-pointer hover:bg-[var(--hover)]"
                style={{
                  backgroundColor: isRead ? "transparent" : "var(--accent-tint)",
                  borderColor: "var(--border)",
                }}
              >
                {!isRead && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-0 bottom-0 w-[3px] rounded-r-[3px]"
                    style={{ backgroundColor: "var(--accent)" }}
                  />
                )}

                <div className="relative shrink-0">
                  <Avatar
                    src={actor.photo}
                    name={actorName}
                    userId={actor._id}
                    size={44}
                  />
                  <span
                    className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center ring-2"
                    style={{
                      backgroundColor: badgeColor,
                      color: "var(--on-accent)",
                      "--tw-ring-color": "var(--surface)",
                    }}
                    aria-hidden="true"
                  >
                    <Icon className="w-[11px] h-[11px]" strokeWidth={2.2} />
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <p
                    className="text-[15px] leading-[1.4] break-words"
                    style={{ color: "var(--text)" }}
                  >
                    {rawMessage && !rawMessage.toLowerCase().startsWith(actorName.toLowerCase()) ? (
                      rawMessage
                    ) : (
                      <>
                        <span className="font-semibold">{actorName}</span>{" "}
                        {messageWithoutActor}
                      </>
                    )}
                  </p>
                  <span
                    className="text-[12.5px] font-medium mt-0.5 inline-block"
                    style={{ color: "var(--muted)" }}
                  >
                    {formatRelativeTime(notif.createdAt)}
                  </span>
                </div>

                {!isRead && <UnreadDot label="Unread notification" />}
              </button>
            );
          })}
        </div>
      )}

      {pagination && pagination.numberOfPages > 1 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.numberOfPages}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
