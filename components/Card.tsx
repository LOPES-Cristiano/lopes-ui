"use client";

import React from "react";
import { twMerge } from "tailwind-merge";
import type { LucideIcon } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────

export type CardVariant =
  | "default"   // white bg, light border
  | "outlined"  // transparent bg, visible border
  | "elevated"  // white bg, shadow, no border
  | "filled"    // subtle tinted bg, no border
  | "ghost";    // no bg, no border — pure container

export type CardShadow = "none" | "sm" | "md" | "lg" | "xl";

export type CardRadius = "none" | "sm" | "md" | "lg" | "xl" | "2xl";

export type CardColor =
  | "default"
  | "primary"   // indigo
  | "success"   // emerald
  | "warning"   // amber
  | "danger"    // red
  | "info"      // sky
  | "violet"
  | "pink"
  | "teal";

export type CardProps = {
  /** Visual style */
  variant?: CardVariant;
  /** Legacy tone alias for variant/style */
  tone?: "default" | "hero" | "subtle" | "elevated" | "flat" | string;
  /** Color scheme (mainly affects `filled` variant) */
  color?: CardColor;
  /** Drop shadow */
  shadow?: CardShadow;
  /** Border radius */
  radius?: CardRadius;
  /** Subtle semantic border & surface highlight based on `color` */
  accent?: boolean;
  /** Layout direction / overlay mode (daisyUI card-side / image-full inspired) */
  layout?: "vertical" | "horizontal" | "image-full";
  /** Background image URL when layout="image-full" */
  imageSrc?: string;
  imageAlt?: string;
  /** Compact padding mode (daisyUI card-compact) */
  compact?: boolean;
  /** Makes the card interactive (hover lift effect) */
  hoverable?: boolean;
  /** Subtle radial spotlight glow following the mouse cursor on hover */
  spotlight?: boolean;
  /** Custom CSS color for the spotlight radial gradient (default: brand subtle glow) */
  spotlightColor?: string;
  /** Makes the card clickable */
  onClick?: () => void;
  children?: React.ReactNode;
  className?: string;
  /** Access-control identifier */
  componentId?: string;
};

// ── Card.Header ───────────────────────────────────────────────────────────────

export type CardHeaderProps = {
  /** Main title */
  title?: React.ReactNode;
  /** Subtitle / description below the title */
  description?: React.ReactNode;
  /** Lucide icon displayed in a badge on the left */
  icon?: LucideIcon;
  /** Icon badge color */
  iconColor?: CardColor;
  /** Slot on the right side (badge, button, etc.) */
  action?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
};

// ── Card.Footer ───────────────────────────────────────────────────────────────

export type CardFooterProps = {
  /** Alignment: left (default) | center | right | between */
  align?: "left" | "center" | "right" | "between";
  /** Render a top divider */
  divider?: boolean;
  children?: React.ReactNode;
  className?: string;
};

// ── Style maps ────────────────────────────────────────────────────────────────

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default:  "bg-card text-card-foreground border border-border",
  outlined: "bg-transparent text-card-foreground border border-border-strong",
  elevated: "bg-card text-card-foreground border border-transparent shadow-[var(--shadow-card)]",
  filled:   "text-card-foreground border border-transparent",
  ghost:    "bg-transparent text-card-foreground border border-transparent",
};

const SHADOW_CLASSES: Record<CardShadow, string> = {
  none: "",
  sm:   "shadow-[var(--shadow-card)]",
  md:   "shadow-md",
  lg:   "shadow-[var(--shadow-floating)]",
  xl:   "shadow-[var(--shadow-overlay)]",
};

const RADIUS_CLASSES: Record<CardRadius, string> = {
  none: "rounded-none",
  sm:   "rounded-sm",
  md:   "rounded-[var(--radius-control)]",
  lg:   "rounded-lg",
  xl:   "rounded-[var(--radius-card)]",
  "2xl":"rounded-[var(--radius-overlay)]",
};

type ColorStyle = {
  filled: string;
  accent: string;
  iconBg: string;
  iconText: string;
};

const COLOR_STYLES: Record<CardColor, ColorStyle> = {
  default: {
    filled:   "bg-surface-muted/70",
    accent:   "border-border-strong bg-surface-muted/35",
    iconBg:   "bg-surface-muted",
    iconText: "text-muted-foreground",
  },
  primary: {
    filled:   "bg-brand-soft/70",
    accent:   "border-brand/35 bg-gradient-to-b from-brand/[0.045] via-transparent to-transparent",
    iconBg:   "bg-brand-soft",
    iconText: "text-brand-soft-foreground",
  },
  success: {
    filled:   "bg-success-soft/70",
    accent:   "border-success/35 bg-gradient-to-b from-success/[0.045] via-transparent to-transparent",
    iconBg:   "bg-success-soft",
    iconText: "text-success-soft-foreground",
  },
  warning: {
    filled:   "bg-warning-soft/70",
    accent:   "border-warning/40 bg-gradient-to-b from-warning/[0.05] via-transparent to-transparent",
    iconBg:   "bg-warning-soft",
    iconText: "text-warning-soft-foreground",
  },
  danger: {
    filled:   "bg-danger-soft/70",
    accent:   "border-danger/35 bg-gradient-to-b from-danger/[0.045] via-transparent to-transparent",
    iconBg:   "bg-danger-soft",
    iconText: "text-danger-soft-foreground",
  },
  info: {
    filled:   "bg-info-soft/70",
    accent:   "border-info/35 bg-gradient-to-b from-info/[0.045] via-transparent to-transparent",
    iconBg:   "bg-info-soft",
    iconText: "text-info-soft-foreground",
  },
  violet: {
    filled:   "bg-violet-50 dark:bg-violet-950/40",
    accent:   "border-violet-500/35 bg-gradient-to-b from-violet-500/[0.045] via-transparent to-transparent",
    iconBg:   "bg-violet-100 dark:bg-violet-900/50",
    iconText: "text-violet-600 dark:text-violet-300",
  },
  pink: {
    filled:   "bg-pink-50 dark:bg-pink-950/40",
    accent:   "border-pink-500/35 bg-gradient-to-b from-pink-500/[0.045] via-transparent to-transparent",
    iconBg:   "bg-pink-100 dark:bg-pink-900/50",
    iconText: "text-pink-600 dark:text-pink-300",
  },
  teal: {
    filled:   "bg-teal-50 dark:bg-teal-950/40",
    accent:   "border-teal-500/35 bg-gradient-to-b from-teal-500/[0.045] via-transparent to-transparent",
    iconBg:   "bg-teal-100 dark:bg-teal-900/50",
    iconText: "text-teal-600 dark:text-teal-300",
  },
};

// ── Sub-components (shadcn/ui + lopes-ui compatible) ──────────────────────────

export function CardTitle({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <h3 className={twMerge("text-sm font-semibold text-card-foreground leading-snug text-balance", className)}>
      {children}
    </h3>
  );
}

export function CardDescription({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={twMerge("mt-0.5 text-xs text-muted-foreground leading-relaxed text-pretty", className)}>
      {children}
    </p>
  );
}

export function CardAction({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return <div className={twMerge("shrink-0 self-start", className)}>{children}</div>;
}

export function CardHeader({
  title,
  description,
  icon: Icon,
  iconColor = "default",
  action,
  children,
  className,
}: CardHeaderProps) {
  const c = COLOR_STYLES[iconColor];
  return (
    <div className={twMerge("flex items-start justify-between gap-4 px-5 pt-5", className)}>
      <div className="flex items-start gap-3 min-w-0 flex-1">
        {Icon && (
          <span className={twMerge(
            "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)]",
            c.iconBg, c.iconText
          )}>
            <Icon size={17} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          {title && (
            <p className="text-sm font-semibold text-card-foreground leading-snug truncate">{title}</p>
          )}
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed text-pretty">{description}</p>
          )}
          {children}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardBody({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={twMerge("px-5 py-4", className)}>
      {children}
    </div>
  );
}

export const CardContent = CardBody;

export function CardFooter({
  children,
  align = "left",
  divider = false,
  className,
}: CardFooterProps) {
  const alignClass = {
    left:    "justify-start",
    center:  "justify-center",
    right:   "justify-end",
    between: "justify-between",
  }[align];

  return (
    <div className={twMerge(
      "flex items-center flex-wrap gap-2 px-5 pb-5",
      alignClass,
      divider && "border-t border-border pt-4",
      className,
    )}>
      {children}
    </div>
  );
}

export function CardImage({
  src,
  alt = "",
  height = "h-44",
}: {
  src: string;
  alt?: string;
  height?: string;
}) {
  return (
    <img
      src={src}
      alt={alt}
      className={twMerge("w-full object-cover", height)}
    />
  );
}

// ── Main Card ─────────────────────────────────────────────────────────────────

export default function Card({
  variant = "default",
  tone,
  color = "default",
  shadow = "none",
  radius = "xl",
  accent = false,
  layout = "vertical",
  imageSrc,
  imageAlt = "",
  compact = false,
  hoverable = false,
  spotlight = false,
  spotlightColor,
  onClick,
  children,
  className,
  componentId,
}: CardProps) {
  const c = COLOR_STYLES[color];
  const isClickable = hoverable || !!onClick;
  const isHero = tone === "hero";
  const resolvedVariant = isHero ? "elevated" : variant;
  const isImageFull = layout === "image-full";
  const isHorizontal = layout === "horizontal";

  const classes = twMerge(
    "@container group/card relative overflow-hidden transition-[background-color,border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] text-left",
    isHorizontal ? "flex flex-col sm:flex-row" : "flex flex-col",
    VARIANT_CLASSES[resolvedVariant],
    resolvedVariant === "filled" ? c.filled : "",
    accent && !isImageFull ? c.accent : "",
    isHero ? "shadow-[var(--shadow-floating)] bg-gradient-to-br from-card to-surface-muted/70 border border-border" : SHADOW_CLASSES[shadow],
    RADIUS_CLASSES[radius],
    compact && "[&>div]:px-3.5 [&>div]:py-2.5",
    isImageFull && "text-white border-transparent",
    isClickable && "cursor-pointer hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 hover:shadow-[var(--shadow-floating)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/35 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    className,
  );

  const handleMouseMove = spotlight
    ? (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
        e.currentTarget.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
      }
    : undefined;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    // Ignore key events bubbling from interactive children (buttons, inputs, links)
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      {...(componentId ? { "data-component-id": componentId } : {})}
      className={classes}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? handleKeyDown : undefined}
    >
      {spotlight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 motion-reduce:hidden"
          style={{
            background: `radial-gradient(280px circle at var(--spot-x, -200px) var(--spot-y, -200px), ${
              spotlightColor ?? "color-mix(in srgb, var(--brand, #4f46e5) 13%, transparent)"
            }, transparent 75%)`,
          }}
        />
      )}
      {isImageFull && imageSrc && (
        <>
          <img
            src={imageSrc}
            alt={imageAlt}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/25" />
        </>
      )}
      {isImageFull ? (
        <div className="relative z-10 flex flex-1 flex-col justify-end">{children}</div>
      ) : (
        children
      )}
    </div>
  );
}
