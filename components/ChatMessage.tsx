"use client";

import React from "react";
import { twMerge } from "tailwind-merge";
import { Check, CheckCheck, AlertCircle, Clock, Paperclip, Play, File } from "lucide-react";
import Avatar from "./Avatar";
import { SmartObjectChip, parseMessageEntities } from "./SmartObject";
import type { SmartObjectProps, EntityStatus } from "./SmartObject";

// ── Types ─────────────────────────────────────────────────────────────────────

export type MessageStatus = "sending" | "sent" | "delivered" | "read" | "failed";
export type MessageType   = "text" | "image" | "audio" | "attachment" | "typing";

/**
 * If a message contains entity references (e.g. @VENDA123),
 * you can pass a resolver so the chip can show live status.
 */
export type EntityResolver = (ref_id: string) => Pick<SmartObjectProps, "kind" | "title" | "status"> | undefined;

export type MessageReaction = {
  emoji: string;
  count: number;
  reacted?: boolean;
};

export type MessageReplyTo = {
  senderName: string;
  content: string;
};

export type MessageAttachment = {
  name: string;
  size?: string;
};

export type ChatMessageProps = {
  content?: string;
  senderName?: string;
  avatarSrc?: string;
  /** true = current user's message (right-aligned, indigo bubble) */
  mine?: boolean;
  timestamp?: string;
  status?: MessageStatus;
  type?: MessageType;
  replyTo?: MessageReplyTo;
  reactions?: MessageReaction[];
  attachment?: MessageAttachment;
  imageUrl?: string;
  imageAlt?: string;
  audioDuration?: string;
  /**
   * Show avatar + sender name.
   * Set false for consecutive messages from the same sender.
   * @default true
   */
  showAvatar?: boolean;
  onReact?: (emoji: string) => void;
  /** Called when user clicks a @ENTITYREF chip inside the message */
  onEntityClick?: (ref_id: string) => void;
  /** Resolves live data for entity chips */
  entityResolver?: EntityResolver;
  className?: string;
  componentId?: string;
};

// ── Helpers ───────────────────────────────────────────────────────────────────

const WAVEFORM_HEIGHTS = [8, 14, 20, 12, 18, 22, 10, 16, 24, 14, 20, 8, 18, 12, 22, 16, 10, 20, 14, 8];

function StatusIcon({ status }: { status: MessageStatus }) {
  if (status === "sending")   return <Clock       size={12} className="text-brand-foreground/70" />;
  if (status === "sent")      return <Check       size={12} className="text-brand-foreground/70" />;
  if (status === "delivered") return <CheckCheck  size={12} className="text-brand-foreground/70" />;
  if (status === "read")      return <CheckCheck  size={12} className="text-brand-foreground" />;
  if (status === "failed")    return <AlertCircle size={12} className="text-red-400" />;
  return null;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function ChatMessage({
  content,
  senderName,
  avatarSrc,
  mine = false,
  timestamp,
  status,
  type = "text",
  replyTo,
  reactions,
  attachment,
  imageUrl,
  imageAlt,
  audioDuration,
  showAvatar = true,
  onReact,
  onEntityClick,
  entityResolver,
  className,
  componentId,
}: ChatMessageProps) {

  // ── Typing indicator ──────────────────────────────────────────────────────
  if (type === "typing") {
    return (
      <div className={twMerge("flex items-end gap-2", className)}>
        {showAvatar
          ? <Avatar name={senderName} src={avatarSrc} size="sm" className="shrink-0" />
          : <div className="w-8 shrink-0" />
        }
        <div className="rounded-[var(--radius-overlay)] rounded-bl-sm bg-surface border border-border px-4 py-3.5 shadow-[var(--shadow-control)]">
          <div className="flex gap-1 items-center">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce"
                style={{ animationDelay: `${i * 150}ms` }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const isMine  = mine;
  const hasMedia = type === "image" || type === "attachment" || type === "audio";

  // ── Bubble styles ─────────────────────────────────────────────────────────
  const bubbleCls = isMine
    ? "bg-brand text-brand-foreground rounded-[var(--radius-overlay)] rounded-br-sm shadow-[var(--shadow-control)]"
    : "bg-surface border border-border text-foreground rounded-[var(--radius-overlay)] rounded-bl-sm shadow-[var(--shadow-control)]";

  const timestampCls = isMine ? "text-brand-foreground/75" : "text-muted-foreground";

  const replyBgCls = isMine
    ? "bg-brand-active/60 border-brand-foreground/40 text-brand-foreground/90"
    : "bg-surface-muted border-brand text-muted-foreground";

  return (
    <div
      {...(componentId ? { "data-component-id": componentId } : {})}
      className={twMerge(
        "flex items-end gap-2 group",
        isMine ? "flex-row-reverse" : "flex-row",
        className
      )}
    >
      {/* Avatar / spacer */}
      {showAvatar
        ? <Avatar name={senderName} src={avatarSrc} size="sm" className="shrink-0" />
        : <div className="w-8 shrink-0" />
      }

      {/* Column: name + bubble + reactions */}
      <div className={twMerge("flex flex-col gap-1 max-w-[85%] sm:max-w-[75%] min-w-0", isMine ? "items-end" : "items-start")}>

        {/* Sender name — others only, first in group */}
        {!isMine && showAvatar && senderName && (
          <span className="text-xs font-semibold text-muted-foreground ml-1">{senderName}</span>
        )}

        {/* Bubble */}
        <div className={bubbleCls}>

          {/* Reply quote */}
          {replyTo && (
            <div className={twMerge(
              "mx-2 mt-2 px-2.5 py-1.5 rounded-[var(--radius-control)] text-xs border-l-2",
              replyBgCls
            )}>
              <p className="font-semibold mb-0.5">{replyTo.senderName}</p>
              <p className="line-clamp-2 opacity-90">{replyTo.content}</p>
            </div>
          )}

          {/* Image */}
          {type === "image" && imageUrl && (
            <div className={twMerge("overflow-hidden rounded-[var(--radius-control)]", replyTo ? "mt-1.5 mx-2" : "")}>
              <img
                src={imageUrl}
                alt={imageAlt ?? "imagem"}
                className="max-w-[220px] max-h-[220px] object-cover block"
              />
            </div>
          )}

          {/* Attachment */}
          {type === "attachment" && attachment && (
            <div className="flex items-center gap-3 px-3.5 py-2.5 min-w-[160px] sm:min-w-[210px] max-w-full">
              <div className={twMerge(
                "flex items-center justify-center w-9 h-9 rounded-[var(--radius-control)] shrink-0",
                isMine ? "bg-brand-hover" : "bg-surface-muted"
              )}>
                <File size={16} className={isMine ? "text-brand-foreground" : "text-muted-foreground"} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{attachment.name}</p>
                {attachment.size && (
                  <p className={twMerge("text-xs", isMine ? "text-brand-foreground/75" : "text-muted-foreground")}>
                    {attachment.size}
                  </p>
                )}
              </div>
              <Paperclip size={14} className={isMine ? "text-brand-foreground/75" : "text-muted-foreground"} />
            </div>
          )}

          {/* Audio */}
          {type === "audio" && (
            <div className="flex items-center gap-2.5 px-3 py-2.5 min-w-[160px] sm:min-w-[200px] max-w-full">
              <button
                type="button"
                aria-label="Reproduzir áudio"
                className={twMerge(
                  "flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  isMine ? "bg-brand-hover hover:bg-brand-active" : "bg-surface-muted hover:bg-surface-hover"
                )}
              >
                <Play size={14} fill="currentColor" className={isMine ? "text-brand-foreground" : "text-foreground"} />
              </button>
              <div className="flex items-end gap-0.5 h-6 flex-1">
                {WAVEFORM_HEIGHTS.map((h, i) => (
                  <div
                    key={i}
                    className={twMerge("w-1 rounded-full", isMine ? "bg-brand-foreground/50" : "bg-border-strong")}
                    style={{ height: `${h}px` }}
                  />
                ))}
              </div>
              {audioDuration && (
                <span className={twMerge("text-xs shrink-0", isMine ? "text-brand-foreground/75" : "text-muted-foreground")}>
                  {audioDuration}
                </span>
              )}
            </div>
          )}

          {/* Text — with entity chip rendering */}
          {content && (
            <div className={twMerge(
              "text-sm px-3.5 leading-relaxed break-words",
              hasMedia || replyTo ? "pt-1.5 pb-1" : "py-2.5"
            )}>
              {parseMessageEntities(content).map((seg, i) => {
                if (seg.kind === "text") {
                  return <span key={i} className="whitespace-pre-wrap">{seg.text}</span>;
                }
                const resolved = entityResolver?.(seg.ref_id);
                return (
                  <SmartObjectChip
                    key={i}
                    kind={resolved?.kind ?? seg.entityKind}
                    ref_id={seg.ref_id}
                    title={resolved?.title ?? seg.ref_id}
                    status={(resolved?.status ?? "pending") as EntityStatus}
                    onOpen={() => onEntityClick?.(seg.ref_id)}
                  />
                );
              })}
            </div>
          )}

          {/* Timestamp + status */}
          {(timestamp || (isMine && status)) && (
            <div className="flex items-center justify-end gap-1 px-3 pb-2">
              {timestamp && (
                <span className={twMerge("text-[10px]", timestampCls)}>{timestamp}</span>
              )}
              {isMine && status && <StatusIcon status={status} />}
            </div>
          )}
        </div>

        {/* Reactions */}
        {reactions && reactions.length > 0 && (
          <div className={twMerge("flex flex-wrap gap-1 px-1", isMine ? "justify-end" : "justify-start")}>
            {reactions.map((r) => (
              <button
                key={r.emoji}
                type="button"
                onClick={() => onReact?.(r.emoji)}
                className={twMerge(
                  "flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  r.reacted
                    ? "bg-brand-soft border-brand-border text-brand-soft-foreground"
                    : "bg-surface border-border text-muted-foreground hover:border-brand-border hover:text-foreground"
                )}
              >
                <span>{r.emoji}</span>
                <span className="font-medium">{r.count}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
