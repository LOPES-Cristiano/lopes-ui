"use client";

import React, { useId, useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, MoreHorizontal } from "lucide-react";
import { cn } from "../utils/cn";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./primitives/select";

export type PaginationProps = {
  /** 1-based current page */
  page: number;
  /** Total number of pages (optional if totalItems and pageSize are provided) */
  totalPages?: number;
  /** Total number of records */
  totalItems?: number;
  /** Number of items per page */
  pageSize?: number;
  /** Available page size options (e.g. [10, 25, 50, 100]) */
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  /** Number of sibling page buttons around the active page */
  siblingCount?: number;
  /** Show First / Last jump buttons */
  showEdges?: boolean;
  /** Show "Mostrando X-Y de Z" summary text */
  showSummary?: boolean;
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
};

function buildPageRange(current: number, total: number, siblings: number): (number | "ellipsis")[] {
  const totalNumbers = siblings * 2 + 5;
  if (total <= totalNumbers) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const leftSibling = Math.max(current - siblings, 1);
  const rightSibling = Math.min(current + siblings, total);

  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < total - 1;

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftCount = 3 + 2 * siblings;
    const leftRange = Array.from({ length: leftCount }, (_, i) => i + 1);
    return [...leftRange, "ellipsis", total];
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const rightCount = 3 + 2 * siblings;
    const rightRange = Array.from({ length: rightCount }, (_, i) => total - rightCount + i + 1);
    return [1, "ellipsis", ...rightRange];
  }

  const middleRange = Array.from(
    { length: rightSibling - leftSibling + 1 },
    (_, i) => leftSibling + i,
  );
  return [1, "ellipsis", ...middleRange, "ellipsis", total];
}

export default function Pagination({
  page,
  totalPages: totalPagesProp,
  totalItems,
  pageSize = 10,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
  siblingCount = 1,
  showEdges = true,
  showSummary = true,
  size = "sm",
  disabled = false,
  className,
}: PaginationProps) {
  const pillLayoutId = `pagination-pill-${useId()}`;
  const reducedMotion = useReducedMotion();

  const totalPages = useMemo(() => {
    if (totalPagesProp !== undefined) return Math.max(1, totalPagesProp);
    if (totalItems !== undefined && pageSize > 0) {
      return Math.max(1, Math.ceil(totalItems / pageSize));
    }
    return 1;
  }, [totalPagesProp, totalItems, pageSize]);

  const safePage = Math.max(1, Math.min(totalPages, page));
  const pages = useMemo(
    () => buildPageRange(safePage, totalPages, siblingCount),
    [safePage, totalPages, siblingCount],
  );

  const btnSizeCls = size === "sm" ? "h-8 min-w-8 px-2 text-xs" : "h-9 min-w-9 px-2.5 text-sm";

  const startItem = totalItems && totalItems > 0 ? (safePage - 1) * pageSize + 1 : 0;
  const endItem = totalItems ? Math.min(safePage * pageSize, totalItems) : 0;

  return (
    <nav
      role="navigation"
      aria-label="Paginação"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2.5 sm:gap-3 w-full sm:w-auto">
        {showSummary && totalItems !== undefined && (
          <span className="tabular-nums">
            Mostrando <strong className="font-semibold text-foreground">{startItem}</strong>–
            <strong className="font-semibold text-foreground">{endItem}</strong> de{" "}
            <strong className="font-semibold text-foreground">{totalItems}</strong>
          </span>
        )}

        {onPageSizeChange && pageSizeOptions && pageSizeOptions.length > 0 && (
          <div className="inline-flex items-center gap-1.5">
            <span>Por página:</span>
            <Select
              value={String(pageSize)}
              disabled={disabled}
              onValueChange={(val) => onPageSizeChange(Number(val))}
            >
              <SelectTrigger
                aria-label="Itens por página"
                className="h-8 w-[72px] rounded-[var(--radius-control)] border border-border bg-surface px-2.5 text-xs font-medium text-foreground shadow-[var(--shadow-control)]"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="min-w-[72px] rounded-[var(--radius-overlay)] border border-border bg-popover text-xs shadow-[var(--shadow-floating)]">
                {pageSizeOptions.map((opt) => (
                  <SelectItem key={opt} value={String(opt)} className="text-xs">
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className="inline-flex items-center justify-center sm:justify-end gap-1 w-full sm:w-auto overflow-x-auto no-scrollbar">
        {showEdges && (
          <button
            type="button"
            aria-label="Primeira página"
            disabled={disabled || safePage <= 1}
            onClick={() => onPageChange(1)}
            className={cn(
              "inline-flex items-center justify-center rounded-[var(--radius-control)] border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer",
              btnSizeCls,
            )}
          >
            <ChevronsLeft size={14} />
          </button>
        )}

        <button
          type="button"
          aria-label="Página anterior"
          disabled={disabled || safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className={cn(
            "inline-flex items-center justify-center rounded-[var(--radius-control)] border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer",
            btnSizeCls,
          )}
        >
          <ChevronLeft size={14} />
        </button>

        {/* Compact mobile indicator (< 640px) */}
        <span className="sm:hidden inline-flex items-center justify-center px-2.5 text-xs font-semibold text-foreground tabular-nums">
          {safePage} <span className="mx-1 text-muted-foreground font-normal">/</span> {totalPages}
        </span>

        {pages.map((item, idx) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className={cn("hidden sm:inline-flex items-center justify-center text-muted-foreground", btnSizeCls)}
            >
              <MoreHorizontal size={14} />
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-current={item === safePage ? "page" : undefined}
              disabled={disabled}
              onClick={() => onPageChange(item)}
              className={cn(
                "relative hidden sm:inline-flex items-center justify-center rounded-[var(--radius-control)] font-medium tabular-nums transition-[color,background-color,border-color,transform] duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer",
                btnSizeCls,
                item === safePage
                  ? "text-primary-foreground"
                  : "border border-border bg-surface text-foreground hover:bg-surface-hover",
              )}
            >
              {item === safePage && (
                <motion.span
                  layoutId={reducedMotion ? undefined : pillLayoutId}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 460, damping: 32, mass: 0.7 }
                  }
                  className="absolute inset-0 rounded-[var(--radius-control)] bg-primary shadow-[var(--shadow-control)]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{item}</span>
            </button>
          ),
        )}

        <button
          type="button"
          aria-label="Próxima página"
          disabled={disabled || safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          className={cn(
            "inline-flex items-center justify-center rounded-[var(--radius-control)] border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer",
            btnSizeCls,
          )}
        >
          <ChevronRight size={14} />
        </button>

        {showEdges && (
          <button
            type="button"
            aria-label="Última página"
            disabled={disabled || safePage >= totalPages}
            onClick={() => onPageChange(totalPages)}
            className={cn(
              "inline-flex items-center justify-center rounded-[var(--radius-control)] border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer",
              btnSizeCls,
            )}
          >
            <ChevronsRight size={14} />
          </button>
        )}
      </div>
    </nav>
  );
}
