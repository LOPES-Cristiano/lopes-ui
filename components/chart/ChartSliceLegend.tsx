"use client";

import React from "react";
import { cn } from "../../utils/cn";
import type { ChartPaletteEntry } from "./palette";
import type { ChartDataPoint } from "./types";

export interface ChartSliceLegendItem {
  idx: number;
  item: ChartDataPoint;
  label: string;
  val: number;
  /** Percentage in 0..100 integer range */
  pctInt: number;
  /** Fraction in 0..1 range (used for progress bar width) */
  pctRatio: number;
  palette: ChartPaletteEntry;
}

export interface ChartSliceLegendProps {
  items: ChartSliceLegendItem[];
  hoveredIndex: number | null;
  setHoveredIndex: (idx: number | null) => void;
  valueFormatter: (v: number) => string;
  onDataPointClick?: (point: ChartDataPoint, index: number) => void;
  showProgressBar?: boolean;
  gapClass?: string;
}

export function ChartSliceLegend({
  items,
  hoveredIndex,
  setHoveredIndex,
  valueFormatter,
  onDataPointClick,
  showProgressBar = false,
  gapClass = "gap-1.5",
}: ChartSliceLegendProps) {
  return (
    <div className={cn("flex flex-col w-full min-w-0 @md:flex-1 @md:max-w-sm", gapClass)}>
      {items.map((s) => {
        const isHovered = hoveredIndex === s.idx;
        const formatted = valueFormatter(s.val);
        const showPct = formatted.trim() !== `${s.pctInt}%`;

        if (showProgressBar) {
          return (
            <button
              key={s.label + s.idx}
              type="button"
              onMouseEnter={() => setHoveredIndex(s.idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              onFocus={() => setHoveredIndex(s.idx)}
              onBlur={() => setHoveredIndex(null)}
              onClick={() => onDataPointClick?.(s.item, s.idx)}
              className={cn(
                "flex flex-col gap-1 rounded-lg px-2.5 py-1.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                isHovered ? "bg-muted" : "hover:bg-muted/50",
              )}
            >
              <div className="flex items-center justify-between gap-3 text-xs w-full">
                <span className="inline-flex items-center gap-2 min-w-0">
                  <span
                    aria-hidden="true"
                    className={cn("size-2.5 rounded-full shrink-0", s.palette.bgClass)}
                  />
                  <span className="font-medium text-foreground truncate">{s.label}</span>
                </span>
                <span className="inline-flex items-center gap-2 shrink-0 font-mono">
                  <span className="font-semibold text-foreground">{formatted}</span>
                  {showPct && (
                    <span className="text-[11px] text-muted-foreground w-9 text-right">
                      {s.pctInt}%
                    </span>
                  )}
                </span>
              </div>
              <div className="h-1 w-full rounded-full bg-muted/80 overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-300"
                  style={{
                    width: `${Math.max(2, s.pctRatio * 100)}%`,
                    backgroundColor: s.palette.base,
                  }}
                />
              </div>
            </button>
          );
        }

        return (
          <button
            key={s.label + s.idx}
            type="button"
            onMouseEnter={() => setHoveredIndex(s.idx)}
            onMouseLeave={() => setHoveredIndex(null)}
            onFocus={() => setHoveredIndex(s.idx)}
            onBlur={() => setHoveredIndex(null)}
            onClick={() => onDataPointClick?.(s.item, s.idx)}
            className={cn(
              "flex items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
              isHovered ? "bg-muted" : "hover:bg-muted/50",
            )}
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <span
                aria-hidden="true"
                className={cn("size-2.5 rounded-full shrink-0", s.palette.bgClass)}
              />
              <span className="font-medium text-foreground truncate">{s.label}</span>
            </span>
            <span className="inline-flex items-center gap-2 shrink-0 font-mono">
              <span className="font-semibold text-foreground">{formatted}</span>
              {showPct && (
                <span className="text-[11px] text-muted-foreground w-9 text-right">
                  {s.pctInt}%
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
