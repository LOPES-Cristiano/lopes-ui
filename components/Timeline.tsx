"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { twMerge } from "tailwind-merge";
import { ChevronDown, Loader2, type LucideIcon } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────

export type TimelineColor =
  | "default"
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info";

export type TimelineLayout = "left" | "right" | "alternate";
export type TimelineOrientation = "vertical" | "horizontal";
export type TimelineSize   = "sm" | "md" | "lg";
export type ConnectorStyle = "solid" | "dashed" | "dotted";

export type TimelineItem = {
  id?: string;
  /** Main heading of the event */
  title: React.ReactNode;
  /** Body text / extra detail */
  description?: React.ReactNode;
  /** Date / time label */
  date?: React.ReactNode;
  /** Custom Lucide icon for the dot */
  icon?: LucideIcon;
  /** Dot / connector accent color */
  color?: TimelineColor;
  /** Optional badge/tag label */
  badge?: string;
  /** Show pulsing indicator or loading spinner for in-progress events */
  status?: "completed" | "current" | "loading";
  /** Allow collapsing/expanding the description */
  collapsible?: boolean;
  /** Initial expanded state when collapsible=true (default: true) */
  defaultExpanded?: boolean;
};

export type TimelineProps = {
  items: TimelineItem[];
  layout?: TimelineLayout;
  orientation?: TimelineOrientation;
  size?: TimelineSize;
  connectorStyle?: ConnectorStyle;
  className?: string;
  componentId?: string;
};

// ── Style maps ────────────────────────────────────────────────────────────────

const COLOR_MAP: Record<TimelineColor, { dot: string; ring: string; badge: string }> = {
  default: {
    dot:   "bg-muted-foreground border-muted-foreground",
    ring:  "ring-surface-muted",
    badge: "bg-surface-muted text-muted-foreground",
  },
  primary: {
    dot:   "bg-brand border-brand",
    ring:  "ring-brand-soft",
    badge: "bg-brand-soft text-brand-soft-foreground",
  },
  success: {
    dot:   "bg-success border-success",
    ring:  "ring-success-soft",
    badge: "bg-success-soft text-success-soft-foreground",
  },
  warning: {
    dot:   "bg-warning border-warning",
    ring:  "ring-warning-soft",
    badge: "bg-warning-soft text-warning-soft-foreground",
  },
  danger: {
    dot:   "bg-danger border-danger",
    ring:  "ring-danger-soft",
    badge: "bg-danger-soft text-danger-soft-foreground",
  },
  info: {
    dot:   "bg-info border-info",
    ring:  "ring-info-soft",
    badge: "bg-info-soft text-info-soft-foreground",
  },
};

const CONNECTOR_STYLE: Record<ConnectorStyle, string> = {
  solid:  "border-solid",
  dashed: "border-dashed",
  dotted: "border-dotted",
};

type SizeTokens = {
  dot: string;
  icon: number;
  title: string;
  body: string;
  date: string;
  badge: string;
  gap: string;
};

const SIZE_MAP: Record<TimelineSize, SizeTokens> = {
  sm: { dot: "w-6 h-6",  icon: 12, title: "text-sm",   body: "text-xs",  date: "text-[11px]", badge: "text-[10px] px-1.5 py-0.5", gap: "gap-3" },
  md: { dot: "w-8 h-8",  icon: 14, title: "text-sm",   body: "text-sm",  date: "text-xs",     badge: "text-xs px-2 py-0.5",        gap: "gap-4" },
  lg: { dot: "w-10 h-10", icon: 18, title: "text-base", body: "text-sm", date: "text-sm",     badge: "text-xs px-2.5 py-1",        gap: "gap-5" },
};

// ── Dot ───────────────────────────────────────────────────────────────────────

function Dot({
  item,
  size,
}: {
  item: TimelineItem;
  size: TimelineSize;
}) {
  const color  = item.color ?? (item.status === "current" || item.status === "loading" ? "primary" : "default");
  const c      = COLOR_MAP[color];
  const s      = SIZE_MAP[size];
  const Icon   = item.icon;

  return (
    <div
      className={twMerge(
        "relative shrink-0 flex items-center justify-center rounded-full z-10",
        "ring-4 border-2",
        s.dot, c.dot, c.ring,
        (Icon || item.status === "loading") ? "text-white" : "",
      )}
      aria-hidden="true"
    >
      {item.status === "current" && (
        <span className={twMerge("absolute inset-0 rounded-full animate-ping opacity-30", c.dot)} />
      )}
      {item.status === "loading" ? (
        <Loader2 size={s.icon} className="animate-spin" />
      ) : Icon ? (
        <Icon size={s.icon} />
      ) : null}
    </div>
  );
}

// ── Single item (left or right card) ─────────────────────────────────────────

function EventCard({
  item,
  size,
  align,
}: {
  item: TimelineItem;
  size: TimelineSize;
  align: "left" | "right";
}) {
  const s = SIZE_MAP[size];
  const color = item.color ?? "default";
  const c = COLOR_MAP[color];
  const [expanded, setExpanded] = useState(item.defaultExpanded ?? true);
  const reducedMotion = useReducedMotion();
  const showDescription = !item.collapsible || expanded;

  return (
    <div
      className={twMerge(
        "flex flex-col",
        align === "right" ? "items-end text-right" : "items-start text-left",
      )}
    >
      <div className="flex flex-col gap-0.5 bg-surface border border-border hover:border-border-strong rounded-[var(--radius-card)] shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-floating)] transition-[border-color,box-shadow] duration-200 px-4 py-3 max-w-sm w-full">
        <div
          onClick={item.collapsible ? () => setExpanded((v) => !v) : undefined}
          className={twMerge(
            "flex items-center gap-2",
            align === "right" ? "flex-row-reverse" : "",
            item.collapsible && "cursor-pointer select-none",
          )}
        >
          <p className={twMerge("font-semibold text-foreground flex-1", s.title)}>
            {item.title}
          </p>
          {item.badge && (
            <span className={twMerge("rounded-full font-medium leading-none", s.badge, c.badge)}>
              {item.badge}
            </span>
          )}
          {item.collapsible && (
            <motion.span
              initial={false}
              animate={{ rotate: expanded ? 0 : -90 }}
              transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 28 }}
              className="inline-flex text-muted-foreground"
            >
              <ChevronDown size={14} />
            </motion.span>
          )}
        </div>
        {item.description && (
          <div
            aria-hidden={!showDescription}
            className={twMerge(
              "grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none",
              showDescription ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
            )}
          >
            <div className="overflow-hidden">
              <div className={twMerge("text-muted-foreground mt-0.5", s.body)}>
                {item.description}
              </div>
            </div>
          </div>
        )}
        {item.date && (
          <p className={twMerge("text-muted-foreground/80 mt-1", s.date)}>
            {item.date}
          </p>
        )}
      </div>
    </div>
  );
}

// ── SimpleCard — for left/right full-width layouts ────────────────────────────

function SimpleCard({ item, size }: { item: TimelineItem; size: TimelineSize }) {
  const s = SIZE_MAP[size];
  const color = item.color ?? "default";
  const c = COLOR_MAP[color];
  const [expanded, setExpanded] = useState(item.defaultExpanded ?? true);
  const reducedMotion = useReducedMotion();
  const showDescription = !item.collapsible || expanded;

  return (
    <div className="flex flex-col gap-0.5">
      <div
        onClick={item.collapsible ? () => setExpanded((v) => !v) : undefined}
        className={twMerge(
          "flex items-center gap-2",
          item.collapsible && "cursor-pointer select-none"
        )}
      >
        <p className={twMerge("font-semibold text-foreground", s.title)}>
          {item.title}
        </p>
        {item.badge && (
          <span className={twMerge("rounded-full font-medium leading-none", s.badge, c.badge)}>
            {item.badge}
          </span>
        )}
        {item.collapsible && (
          <motion.span
            initial={false}
            animate={{ rotate: expanded ? 0 : -90 }}
            transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 28 }}
            className="inline-flex text-muted-foreground"
          >
            <ChevronDown size={14} />
          </motion.span>
        )}
      </div>
      {item.description && (
        <div
          aria-hidden={!showDescription}
          className={twMerge(
            "grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none",
            showDescription ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden">
            <div className={twMerge("text-muted-foreground", s.body)}>{item.description}</div>
          </div>
        </div>
      )}
      {item.date && (
        <p className={twMerge("text-muted-foreground/80 mt-0.5", s.date)}>{item.date}</p>
      )}
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function Timeline({
  items,
  layout = "left",
  orientation = "vertical",
  size = "md",
  connectorStyle = "solid",
  className,
  componentId,
}: TimelineProps) {
  const s = SIZE_MAP[size];
  const connCls = CONNECTOR_STYLE[connectorStyle];

  // ── Horizontal orientation ─────────────────────────────────────────────────
  if (orientation === "horizontal") {
    return (
      <div
        {...(componentId ? { "data-component-id": componentId } : {})}
        role="list"
        className={twMerge("flex items-start overflow-x-auto pb-2", className)}
      >
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <div key={item.id ?? i} role="listitem" className="flex flex-1 min-w-[180px] flex-col">
              <div className="flex items-center">
                <Dot item={item} size={size} />
                {!isLast && (
                  <div
                    className={twMerge(
                      "flex-1 h-0 border-t-2 border-border mx-2",
                      connCls
                    )}
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="mt-3 pr-4">
                <SimpleCard item={item} size={size} />
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // ── Alternate layout ───────────────────────────────────────────────────────
  if (layout === "alternate") {
    return (
      <div
        {...(componentId ? { "data-component-id": componentId } : {})}
        role="list"
        className={twMerge("relative isolate", className)}
      >
        {/* center line (left-aligned on mobile, centered on sm+) */}
        <div
          className={twMerge(
            "absolute inset-y-0 left-4 sm:left-1/2 -translate-x-1/2 w-0 border-l-2 border-border",
            connCls,
          )}
          aria-hidden="true"
        />

        <div className="flex flex-col gap-6 sm:gap-8">
          {items.map((item, i) => {
            const isLeft = i % 2 === 0;

            return (
              <div key={item.id ?? i} role="listitem" className="relative flex items-center">
                {/* Left side (desktop only) */}
                <div className="hidden sm:flex flex-1 pr-6 justify-end">
                  {isLeft ? null : <EventCard item={item} size={size} align="right" />}
                </div>

                {/* Center dot */}
                <div className="shrink-0 z-10 w-8 sm:w-auto flex justify-center">
                  <Dot item={item} size={size} />
                </div>

                {/* Right side (always visible on mobile, alternating on sm+) */}
                <div className="flex-1 pl-3 sm:pl-6 min-w-0">
                  <div className="sm:hidden">
                    <EventCard item={item} size={size} align="left" />
                  </div>
                  <div className="hidden sm:block">
                    {isLeft ? <EventCard item={item} size={size} align="left" /> : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Left / Right layouts ───────────────────────────────────────────────────
  const isRight = layout === "right";

  return (
    <div
      {...(componentId ? { "data-component-id": componentId } : {})}
      role="list"
      className={twMerge("relative isolate", className)}
    >
      <div className={twMerge("flex flex-col", s.gap)}>
        {items.map((item, i) => {
          const isLast = i === items.length - 1;

          return (
            <div
              key={item.id ?? i}
              role="listitem"
              className={twMerge(
                "relative flex",
                isRight ? "flex-row-reverse" : "flex-row",
                s.gap,
              )}
            >
              {/* Dot column */}
              <div className="flex flex-col items-center">
                <Dot item={item} size={size} />
                {!isLast && (
                  <div
                    className={twMerge(
                      "flex-1 w-0 border-l-2 border-border my-1 min-h-[20px]",
                      connCls,
                    )}
                    aria-hidden="true"
                  />
                )}
              </div>

              {/* Content */}
              <div className={twMerge("pb-2 flex-1", isLast && "pb-0")}>
                <SimpleCard item={item} size={size} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
