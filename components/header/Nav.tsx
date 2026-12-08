"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, type LucideIcon } from "lucide-react";
import { filterNavItems } from "../../utils/filterNavItems";

export type NavItem = {
  label: string;
  href?: string;
  /** Identifier for access control (emitted as data-component-id) */
  componentId?: string;
  /** Ícone lucide-react exibido antes do label */
  icon?: LucideIcon;
  /** Badge numérico ou texto exibido após o label (ex: "Novo", 3) */
  badge?: string | number;
  /** Texto descritivo exibido abaixo do label no dropdown */
  description?: string;
  /** Item desabilitado — não clicável */
  disabled?: boolean;
  /** Separador visual antes deste item */
  divider?: boolean;
  children?: NavItem[];
};

// ─── helpers ──────────────────────────────────────────────────────────────────

function NavBadge({ value }: { value: string | number }) {
  return (
    <span className="ml-1.5 inline-flex items-center rounded-full bg-header-nav-badge px-1.5 py-px text-[10px] font-semibold text-header-nav-badge-foreground leading-none">
      {value}
    </span>
  );
}

function L2Item({
  item,
  onNavigate,
}: {
  item: NavItem;
  onNavigate?: (href: string) => void;
}) {
  const router = useRouter();
  const Icon = item.icon;
  const hasChildren = !!item.children?.length;

  const inner = (
    <span className="flex items-center gap-2.5 w-full">
      {Icon && (
        <span className="shrink-0 text-header-nav-dropdown-muted group-hover/item:text-header-nav-dropdown-foreground transition-colors">
          <Icon size={15} strokeWidth={1.75} />
        </span>
      )}
      <span className="flex flex-col flex-1 min-w-0 text-left">
          <span className="app-chrome-text text-header-nav-dropdown-foreground leading-snug flex items-center gap-1">
          {item.label}
          {item.badge !== undefined && <NavBadge value={item.badge} />}
        </span>
        {item.description && (
          <span className="app-chrome-muted-text text-header-nav-dropdown-muted leading-snug mt-0.5 truncate">{item.description}</span>
        )}
      </span>
      {hasChildren && <ChevronRight size={12} className="shrink-0 text-header-nav-dropdown-muted ml-auto" />}
    </span>
  );

  const baseClass = [
    "group/item relative flex items-center w-full px-3 py-2 rounded-[var(--radius-control)] transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-header-ring",
    item.disabled
      ? "cursor-not-allowed opacity-40 pointer-events-none"
      : "cursor-pointer hover:bg-header-nav-dropdown-hover",
  ].join(" ");

  if (hasChildren) {
    return (
      <div className="relative group/l2">
        <button
          data-component-id={`erp.nav.item-${item.label}`}
          type="button"
          className={baseClass}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " " || e.key === "ArrowRight") && item.children?.length) {
              e.preventDefault();
              (e.currentTarget.parentElement?.querySelector("[role='menuitem']") as HTMLElement | null)?.focus();
            }
          }}
          disabled={item.disabled}
          role="menuitem"
          tabIndex={0}
          >
          {inner}
        </button>

        {/* Level 3 */}
        <div
          className="absolute left-full top-0 -ml-1 hidden group-hover/l2:block bg-header-nav-dropdown rounded-[var(--radius-overlay)] shadow-[var(--shadow-floating)] ring-1 ring-header-nav-dropdown-border z-30 min-w-[11rem] p-1"
          role="menu"
        >
          {item.children!.map((g, gi) => (
            <React.Fragment key={`${g.href ?? "#"}-${gi}`}>
              {g.divider && <div className="my-1 border-t border-header-nav-dropdown-border" role="separator" />}
              <L2Item item={g} onNavigate={onNavigate} />
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }

  return (
    <a
      href={item.disabled ? undefined : (item.href ?? "#")}
      role="menuitem"
      tabIndex={item.disabled ? -1 : 0}
      className={baseClass}
      onClick={(e) => {
        if (item.disabled) {
          e.preventDefault();
          return;
        }
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
          return;
        }
        if (item.href) {
          e.preventDefault();
          if (onNavigate) onNavigate(item.href);
          else router.push(item.href);
        }
      }}
      >
      {inner}
    </a>
  );
}

// ─── Nav ──────────────────────────────────────────────────────────────────────

export default function Nav({
  items,
  onNavigate,
  dropdown = false,
  canAccess,
}: {
  items: NavItem[];
  onNavigate?: (href: string) => void;
  dropdown?: boolean;
  /** Optional access check — items whose `componentId` returns false are hidden. */
  canAccess?: (componentId: string) => boolean;
}) {
  const router = useRouter();
  const visibleItems = canAccess ? filterNavItems(items, canAccess) : items;
  return (
    <nav className="hidden md:flex md:items-center md:gap-1">
      {visibleItems.map((n, idx) => {
        const key = `${n.href ?? "#"}-${n.label}-${idx}`;
        const Icon = n.icon;

        if (dropdown && n.children && n.children.length) {
          return (
            <div key={key} className="relative group/l1">
              <button
                data-component-id={`erp.nav.group-${n.label}`}
                type="button"
                className={[
                  "app-chrome-text inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-header-ring",
                  n.disabled
                    ? "cursor-not-allowed opacity-40"
                    : "text-header-nav-foreground hover:text-header-nav-hover-foreground hover:bg-header-nav-hover cursor-pointer",
                ].join(" ")}
                aria-haspopup="menu"
                disabled={n.disabled}
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " " || e.key === "ArrowDown") && n.children?.length) {
                    e.preventDefault();
                    (e.currentTarget.parentElement?.querySelector("[role='menuitem']") as HTMLElement | null)?.focus();
                  }
                }}
                >
                {Icon && <Icon size={14} strokeWidth={1.75} className="text-header-muted-foreground" />}
                {n.label}
                {n.badge !== undefined && <NavBadge value={n.badge} />}
                <ChevronDown
                  size={12}
                  className="text-header-muted-foreground transition-transform duration-150 group-hover/l1:rotate-180"
                />
              </button>

              {/* Level 2 dropdown */}
              <div
                className="absolute left-0 top-full pt-1 hidden group-hover/l1:block z-20"
                role="menu"
                aria-label={`${n.label} submenu`}
              >
                <div className="bg-header-nav-dropdown rounded-[var(--radius-overlay)] shadow-[var(--shadow-floating)] ring-1 ring-header-nav-dropdown-border min-w-[12rem] p-1">
                  {n.children.map((c, ci) => (
                    <React.Fragment key={`${c.href ?? "#"}-${ci}`}>
                      {c.divider && <div className="my-1 border-t border-header-nav-dropdown-border" role="separator" />}
                      <L2Item item={c} onNavigate={onNavigate} />
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          );
        }

        return (
          <a
            key={key}
            href={n.disabled ? undefined : (n.href ?? "#")}
            onClick={(e) => {
              if (n.disabled) {
                e.preventDefault();
                return;
              }
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                return;
              }
              if (n.href) {
                e.preventDefault();
                if (onNavigate) onNavigate(n.href);
                else router.push(n.href);
              }
            }}
            className={[
              "app-chrome-text inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-header-ring",
              n.disabled
                ? "cursor-not-allowed opacity-40"
                : "text-header-nav-foreground hover:text-header-nav-hover-foreground hover:bg-header-nav-hover",
            ].join(" ")}
            >
            {Icon && <Icon size={14} strokeWidth={1.75} className="text-header-muted-foreground" />}
            {n.label}
            {n.badge !== undefined && <NavBadge value={n.badge} />}
          </a>
        );
      })}
    </nav>
  );
}
