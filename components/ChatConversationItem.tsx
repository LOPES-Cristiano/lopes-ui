"use client";

import React from "react";
import { twMerge } from "tailwind-merge";
import { BellOff, Pin } from "lucide-react";
import Avatar from "./Avatar";

// ── Types ─────────────────────────────────────────────────────────────────────

export type ChatConversationItemProps = {
  name: string;
  avatarSrc?: string;
  lastMessage?: string;
  timestamp?: string;
  /** Number of unread messages */
  unread?: number;
  /** Show online dot on avatar */
  online?: boolean;
  /** Highlighted active state */
  active?: boolean;
  /** Muted conversation (bell icon) */
  muted?: boolean;
  /** Pinned conversation (pin icon) */
  pinned?: boolean;
  onClick?: () => void;
  className?: string;
  componentId?: string;
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function ChatConversationItem({
  name,
  avatarSrc,
  lastMessage,
  timestamp,
  unread = 0,
  online,
  active = false,
  muted = false,
  pinned = false,
  onClick,
  className,
  componentId,
}: ChatConversationItemProps) {
  const hasUnread = unread > 0;

  return (
    <button
      type="button"
      onClick={onClick}
      {...(componentId ? { "data-component-id": componentId } : {})}
      className={twMerge(
        "w-full flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-control)] text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        active
          ? "bg-brand-soft hover:bg-brand-soft/80"
          : "hover:bg-surface-hover",
        className
      )}
    >
      <Avatar
        name={name}
        src={avatarSrc}
        size="md"
        status={online ? "online" : undefined}
        className="shrink-0"
      />

      <div className="flex-1 min-w-0">
        {/* Row 1: Name + meta icons + timestamp */}
        <div className="flex items-center justify-between gap-1">
          <span className={twMerge(
            "text-sm font-semibold truncate",
            active ? "text-brand-soft-foreground" : "text-foreground"
          )}>
            {name}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            {pinned && <Pin size={11} className="text-muted-foreground" />}
            {muted  && <BellOff size={11} className="text-muted-foreground" />}
            {timestamp && (
              <span className={twMerge(
                "text-[11px]",
                hasUnread ? "text-brand font-semibold" : "text-muted-foreground"
              )}>
                {timestamp}
              </span>
            )}
          </div>
        </div>

        {/* Row 2: Last message preview + unread badge */}
        <div className="flex items-center justify-between gap-1 mt-0.5">
          <p className={twMerge(
            "text-xs truncate leading-relaxed",
            hasUnread ? "text-foreground font-medium" : "text-muted-foreground"
          )}>
            {lastMessage ?? ""}
          </p>
          {hasUnread && (
            <span className="shrink-0 min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-brand-foreground text-[10px] font-bold flex items-center justify-center">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
