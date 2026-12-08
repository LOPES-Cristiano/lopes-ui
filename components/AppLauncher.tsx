"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { twMerge } from "tailwind-merge";
import { Search, ExternalLink, X, Star, Lock, type LucideIcon } from "lucide-react";
import { useBodyScrollLock } from "../hooks/useBodyScrollLock";
import { sanitizeSafeHref } from "../utils/sanitize";
import { useAccessControl } from "./useAccessControl";

// ── Types ─────────────────────────────────────────────────────────────────────

export type AppBadgeColor =
  | "primary"
  | "zinc"
  | "blue"
  | "indigo"
  | "emerald"
  | "amber"
  | "red"
  | "violet"
  | "pink"
  | "teal"
  | "orange";

export type AppItem = {
  id: string;
  label: string;
  description?: string;
  /** Lucide icon — takes precedence over logoUrl */
  icon?: LucideIcon;
  /** Image/logo URL — shown when no icon is provided */
  logoUrl?: string;
  /** Initials shown when neither icon nor logoUrl are available */
  initials?: string;
  href?: string;
  onClick?: () => void;
  /** Badge label (e.g. "Novo", "Beta", "3") */
  badge?: string;
  /** Badge color variant. Defaults to "primary". */
  badgeColor?: AppBadgeColor;
  /** Category for grouping */
  category?: string;
  /** Highlight with an accent color */
  color?:
    | "indigo"
    | "blue"
    | "emerald"
    | "amber"
    | "red"
    | "violet"
    | "pink"
    | "teal"
    | "orange"
    | "zinc";
  /** Mark as unavailable / maintenance */
  disabled?: boolean;
  /** Opens link in new tab (default true when href is set) */
  external?: boolean;
  /** Marks app as pinned/favorite */
  favorite?: boolean;
  componentId?: string;
  /** If false, disables the app card instead of hiding it when access is denied (default: true) */
  hideIfDenied?: boolean;
};

export type AppLauncherProps = {
  apps: AppItem[];
  /** Show a search bar above the grid (default: true when apps.length > 6) */
  searchable?: boolean;
  /** Group apps by `category` field (default: false) */
  grouped?: boolean;
  /** Number of columns: "auto" uses responsive CSS grid (default) */
  columns?: 2 | 3 | 4 | 5 | 6 | "auto";
  /** Card size */
  size?: "sm" | "md" | "lg";
  /** Show app description below the label */
  showDescription?: boolean;
  /** Title shown above the launcher */
  title?: string;
  /** Render inside a modal dialog when `modal` is true or `open` is provided */
  modal?: boolean;
  /** Controlled open state for modal mode */
  open?: boolean;
  /** Called when modal open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Alias callback when modal closes */
  onClose?: () => void;
  /** Optional callback to toggle favorite state on an app card */
  onToggleFavorite?: (appId: string, nextFavorite: boolean) => void;
  className?: string;
  componentId?: string;
  /** If true, hides the launcher when access is denied (default: true) */
  hideIfDenied?: boolean;
};

// ── Color palettes ────────────────────────────────────────────────────────────

const COLOR_BG: Record<string, string> = {
  indigo: "bg-brand-soft",
  blue: "bg-blue-50 dark:bg-blue-950/40",
  emerald: "bg-emerald-50 dark:bg-emerald-950/40",
  amber: "bg-amber-50 dark:bg-amber-950/40",
  red: "bg-red-50 dark:bg-red-950/40",
  violet: "bg-violet-50 dark:bg-violet-950/40",
  pink: "bg-pink-50 dark:bg-pink-950/40",
  teal: "bg-teal-50 dark:bg-teal-950/40",
  orange: "bg-orange-50 dark:bg-orange-950/40",
  zinc: "bg-surface-muted",
};

const COLOR_ICON: Record<string, string> = {
  indigo: "text-brand-soft-foreground",
  blue: "text-blue-600 dark:text-blue-400",
  emerald: "text-emerald-600 dark:text-emerald-400",
  amber: "text-amber-600 dark:text-amber-400",
  red: "text-red-600 dark:text-red-400",
  violet: "text-violet-600 dark:text-violet-400",
  pink: "text-pink-600 dark:text-pink-400",
  teal: "text-teal-600 dark:text-teal-400",
  orange: "text-orange-600 dark:text-orange-400",
  zinc: "text-muted-foreground",
};

const BADGE_COLOR: Record<AppBadgeColor, string> = {
  primary: "bg-primary text-primary-foreground",
  zinc: "bg-secondary text-secondary-foreground",
  blue: "bg-blue-600 text-white",
  indigo: "bg-brand text-brand-foreground",
  emerald: "bg-emerald-600 text-white",
  amber: "bg-amber-500 text-white",
  red: "bg-red-600 text-white",
  violet: "bg-violet-600 text-white",
  pink: "bg-pink-600 text-white",
  teal: "bg-teal-600 text-white",
  orange: "bg-orange-600 text-white",
};

const SIZE_ICON: Record<string, string> = {
  sm: "h-9 w-9 rounded-xl text-xs",
  md: "h-12 w-12 rounded-2xl text-sm",
  lg: "h-16 w-16 rounded-3xl text-base",
};

const SIZE_ICON_PX: Record<string, number> = { sm: 18, md: 22, lg: 28 };

const SIZE_LABEL: Record<string, string> = {
  sm: "text-[11px] font-medium",
  md: "text-xs font-semibold",
  lg: "text-sm font-semibold",
};

const SIZE_DESC: Record<string, string> = {
  sm: "text-[10px]",
  md: "text-[11px]",
  lg: "text-xs",
};

const SIZE_PAD: Record<string, string> = {
  sm: "gap-1.5 p-3",
  md: "gap-2 p-4",
  lg: "gap-3 p-5",
};

function normalizeLauncherSearch(value?: string): string {
  if (!value) return "";
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// ── Single app card (sibling interactive elements — zero nested buttons!) ────

function AppCard({
  app,
  size = "md",
  showDescription = false,
  onToggleFavorite,
}: {
  app: AppItem;
  size?: "sm" | "md" | "lg";
  showDescription?: boolean;
  onToggleFavorite?: (appId: string, nextFavorite: boolean) => void;
}) {
  const color = app.color ?? "zinc";
  const Icon = app.icon;
  const iconSz = SIZE_ICON_PX[size];
  const safeHref = sanitizeSafeHref(app.href);

  const iconBg = twMerge(
    "relative flex items-center justify-center shrink-0 font-bold transition-transform duration-200 group-hover/card:scale-105",
    SIZE_ICON[size],
    COLOR_BG[color],
    COLOR_ICON[color],
  );

  const visual = (
    <div className={iconBg}>
      {Icon ? (
        <Icon size={iconSz} strokeWidth={1.75} />
      ) : app.logoUrl ? (
        <img
          src={app.logoUrl}
          alt={app.label}
          width={iconSz}
          height={iconSz}
          className="object-contain"
        />
      ) : (
        <span>{app.initials ?? app.label.slice(0, 2).toUpperCase()}</span>
      )}
    </div>
  );

  const cardSurfaceCls = twMerge(
    "relative flex w-full flex-col items-center text-center",
    SIZE_PAD[size],
    "rounded-[var(--radius-card)] border border-border",
    "bg-surface text-surface-foreground",
    "transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
    app.disabled
      ? "opacity-55 cursor-not-allowed"
      : "cursor-pointer hover:border-border-strong hover:bg-surface-hover hover:shadow-[var(--shadow-card)] hover:-translate-y-0.5 active:translate-y-0 active:shadow-none",
  );

  const bodyContent = (
    <>
      {visual}
      <div className="w-full mt-0.5 min-w-0">
        <p className={twMerge(SIZE_LABEL[size], "truncate text-surface-foreground leading-snug")}>
          {app.label}
        </p>
        {showDescription && app.description && (
          <p
            className={twMerge(
              SIZE_DESC[size],
              "text-muted-foreground truncate mt-0.5 leading-snug",
            )}
          >
            {app.description}
          </p>
        )}
      </div>
      {app.disabled ? (
        <Lock
          size={11}
          aria-hidden="true"
          className="absolute bottom-2 right-2 text-muted-foreground"
        />
      ) : safeHref && app.external !== false ? (
        <ExternalLink
          size={10}
          aria-hidden="true"
          className="absolute bottom-2 right-2 text-muted-foreground opacity-0 group-hover/card:opacity-100 transition-opacity"
        />
      ) : null}
    </>
  );

  return (
    <div className="group/card relative">
      {safeHref && !app.disabled ? (
        <a
          data-component-id={app.componentId || undefined}
          href={safeHref}
          target={app.external !== false ? "_blank" : undefined}
          rel="noopener noreferrer"
          className={cardSurfaceCls}
          onClick={() => app.onClick?.()}
        >
          {bodyContent}
        </a>
      ) : app.onClick ? (
        <button
          data-component-id={app.componentId || undefined}
          type="button"
          disabled={app.disabled}
          onClick={app.disabled ? undefined : app.onClick}
          className={cardSurfaceCls}
        >
          {bodyContent}
        </button>
      ) : (
        <div
          data-component-id={app.componentId || undefined}
          aria-disabled={app.disabled || undefined}
          className={cardSurfaceCls}
        >
          {bodyContent}
        </div>
      )}

      {/* Sibling favorite toggle / indicator (never nested inside <a> or <button>) */}
      {(onToggleFavorite || app.favorite) && !app.disabled && (
        <button
          type="button"
          aria-label={app.favorite ? "Remover dos favoritos" : "Fixar nos favoritos"}
          aria-pressed={Boolean(app.favorite)}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFavorite?.(app.id, !app.favorite);
          }}
          className={twMerge(
            "absolute top-2 left-2 z-10 inline-flex h-6 w-6 items-center justify-center rounded-full transition-[color,background-color,border-color,box-shadow,opacity] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
            app.favorite
              ? "text-amber-500 opacity-100"
              : "text-muted-foreground opacity-0 group-hover/card:opacity-80 focus-visible:opacity-100 hover:text-amber-500",
            onToggleFavorite ? "cursor-pointer hover:bg-muted/80" : "pointer-events-none",
          )}
        >
          <Star size={13} className={app.favorite ? "fill-amber-400 text-amber-500" : undefined} />
        </button>
      )}

      {/* Badge */}
      {app.badge && (
        <span
          className={twMerge(
            "pointer-events-none absolute -top-1.5 -right-1.5 z-10 inline-flex items-center justify-center min-w-5 h-5 rounded-full px-1.5 text-[10px] font-bold tabular-nums ring-2 ring-surface",
            BADGE_COLOR[app.badgeColor ?? "primary"],
          )}
        >
          {app.badge}
        </span>
      )}
    </div>
  );
}

// ── Grid ──────────────────────────────────────────────────────────────────────

const COLS_CLS: Record<string | number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 md:grid-cols-5",
  6: "grid-cols-2 sm:grid-cols-3 md:grid-cols-6",
  auto: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6",
};

function AppGrid({
  apps,
  columns = "auto",
  size,
  showDescription,
  onToggleFavorite,
}: {
  apps: AppItem[];
  columns?: AppLauncherProps["columns"];
  size?: AppLauncherProps["size"];
  showDescription?: boolean;
  onToggleFavorite?: AppLauncherProps["onToggleFavorite"];
}) {
  return (
    <div className={twMerge("grid gap-3", COLS_CLS[columns ?? "auto"])}>
      {apps.map((app) => (
        <AppCard
          key={app.id}
          app={app}
          size={size}
          showDescription={showDescription}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export function AppLauncher({
  apps,
  searchable,
  grouped = false,
  columns = "auto",
  size = "md",
  showDescription = false,
  title,
  modal = false,
  open,
  onOpenChange,
  onClose,
  onToggleFavorite,
  className,
  componentId,
  hideIfDenied = true,
}: AppLauncherProps) {
  const [query, setQuery] = useState("");
  const { canAccess } = useAccessControl();
  const hasRootPermission = !componentId || canAccess(componentId);

  const permittedApps = useMemo(() => {
    return apps
      .filter((app) => {
        const allowed = !app.componentId || canAccess(app.componentId);
        if (!allowed && app.hideIfDenied !== false) return false;
        return true;
      })
      .map((app) => {
        const allowed = !app.componentId || canAccess(app.componentId);
        return {
          ...app,
          disabled: Boolean(app.disabled || !allowed),
        };
      });
  }, [apps, canAccess]);

  const showSearch = searchable ?? permittedApps.length > 6;

  const isModalMode = Boolean(modal || open !== undefined);
  const isModalOpen = isModalMode && Boolean(open);

  useBodyScrollLock(isModalOpen);

  const handleClose = useCallback(() => {
    onOpenChange?.(false);
    onClose?.();
  }, [onOpenChange, onClose]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        handleClose();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [isModalOpen, handleClose]);

  const filtered = useMemo(() => {
    const q = normalizeLauncherSearch(query);
    if (!q) return permittedApps;
    const tokens = q.split(/\s+/).filter(Boolean);
    return permittedApps.filter((a) => {
      const hay = normalizeLauncherSearch(
        [a.label, a.description, a.category].filter(Boolean).join(" "),
      );
      return tokens.every((tok) => hay.includes(tok));
    });
  }, [permittedApps, query]);

  const groupMap = useMemo(() => {
    if (!grouped) return null;
    const map = new Map<string, AppItem[]>();
    for (const app of filtered) {
      const cat = app.category ?? "Outros";
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(app);
    }
    return map;
  }, [filtered, grouped]);

  if (!hasRootPermission && hideIfDenied) return null;

  const launcherContent = (
    <div
      data-component-id={!isModalMode ? componentId || undefined : undefined}
      className={twMerge(
        "flex flex-col gap-5",
        !hasRootPermission && "opacity-50 pointer-events-none",
        className,
      )}
    >
      {/* Header */}
      {(title || showSearch || isModalMode) && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {title && (
            <h2 className="text-base font-semibold text-surface-foreground shrink-0">{title}</h2>
          )}
          {showSearch && (
            <div className="relative flex-1 max-w-xs">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
              />
              <input
                data-component-id="erp.app-launcher.search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar aplicativo..."
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                className="w-full rounded-[var(--radius-control)] border border-input-border bg-input pl-8 pr-3 py-2 text-sm text-input-foreground placeholder-input-placeholder focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors"
              />
            </div>
          )}
          {isModalMode && (
            <button
              data-component-id="erp.app-launcher.close"
              type="button"
              aria-label="Fechar"
              onClick={handleClose}
              className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-surface-hover hover:text-surface-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </div>
      )}

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center gap-2">
          <Search size={28} className="text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            {query ? (
              <>
                Nenhum aplicativo encontrado para <strong>&ldquo;{query}&rdquo;</strong>
              </>
            ) : (
              "Nenhum aplicativo disponível."
            )}
          </p>
        </div>
      )}

      {/* Grouped */}
      {groupMap
        ? Array.from(groupMap.entries()).map(([cat, items]) => (
            <div key={cat} className="flex flex-col gap-3">
              <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                {cat}
              </p>
              <AppGrid
                apps={items}
                columns={columns}
                size={size}
                showDescription={showDescription}
                onToggleFavorite={onToggleFavorite}
              />
            </div>
          ))
        : filtered.length > 0 && (
            <AppGrid
              apps={filtered}
              columns={columns}
              size={size}
              showDescription={showDescription}
              onToggleFavorite={onToggleFavorite}
            />
          )}
    </div>
  );

  if (isModalMode) {
    if (!isModalOpen || typeof document === "undefined") return null;
    return createPortal(
      <div
        data-floating-open="true"
        className="fixed inset-0 z-[7500] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        <div
          data-component-id={componentId || undefined}
          role="dialog"
          aria-modal="true"
          aria-label={title || "Aplicativos"}
          className="w-full max-w-3xl max-h-[88dvh] overflow-y-auto overscroll-contain rounded-[var(--radius-overlay)] border border-border bg-surface p-4 sm:p-6 text-surface-foreground shadow-[var(--shadow-overlay)]"
        >
          {launcherContent}
        </div>
      </div>,
      document.body,
    );
  }

  return launcherContent;
}

export default AppLauncher;
