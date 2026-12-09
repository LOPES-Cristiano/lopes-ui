"use client";

import React, { useMemo } from "react";
import { cn } from "../../utils/cn";
import { computeSeriesMax, type Chart2DRendererProps } from "./chart-helpers";
import { computeNiceScale } from "./math";
import { getChartPalette } from "./palette";
import type { ChartColor } from "./types";

export function HorizontalBar2D({
  data,
  series,
  height,
  stacked,
  showValues,
  valueFormatter,
  hoveredIndex,
  setHoveredIndex,
  onDataPointClick,
}: Chart2DRendererProps) {
  const maxVal = useMemo(
    () => computeNiceScale(computeSeriesMax(data, series, stacked), 4).max,
    [data, series, stacked],
  );

  const totalAll = useMemo(() => {
    if (series.length !== 1) return 0;
    const key = series[0]!.key;
    return data.reduce((acc, d) => acc + Math.max(0, Number(d[key]) || 0), 0);
  }, [data, series]);

  return (
    <div
      className="flex flex-col justify-center gap-3 py-1 tabular-nums"
      style={{ minHeight: height }}
      onMouseLeave={() => setHoveredIndex(null)}
    >
      {data.map((item, i) => {
        const isHovered = hoveredIndex === i;
        const dimmed = hoveredIndex !== null && !isHovered;
        const rowSum = series.reduce((acc, s) => acc + Math.max(0, Number(item[s.key]) || 0), 0);
        const sharePct = totalAll > 0 ? Math.round((rowSum / totalAll) * 100) : null;

        return (
          <div
            key={item.label + i}
            role="button"
            tabIndex={0}
            onMouseEnter={() => setHoveredIndex(i)}
            onFocus={() => setHoveredIndex(i)}
            onBlur={() => setHoveredIndex(null)}
            onClick={() => onDataPointClick?.(item, i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onDataPointClick?.(item, i);
              }
            }}
            className={cn(
              "group rounded-lg px-2 py-1.5 -mx-2 transition-[background-color,opacity] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
              isHovered && "bg-muted/60",
              dimmed && "opacity-50",
            )}
          >
            <div className="flex items-baseline justify-between gap-3 mb-1.5">
              <span className="text-xs font-medium text-foreground truncate">{item.label}</span>
              <span className="inline-flex items-baseline gap-2 shrink-0 font-mono text-xs font-semibold text-foreground">
                <span>{valueFormatter(rowSum)}</span>
                {sharePct !== null && (
                  <span className="text-[10.5px] font-normal text-muted-foreground w-8 text-right">
                    {sharePct}%
                  </span>
                )}
              </span>
            </div>

            {stacked || series.length === 1 ? (
              <div className="h-3 w-full rounded-full bg-muted/80 overflow-hidden flex gap-0.5">
                {series.map((s) => {
                  const val = Math.max(0, Number(item[s.key]) || 0);
                  const pct = maxVal > 0 ? (val / maxVal) * 100 : 0;
                  const palette = getChartPalette((item.color as ChartColor) ?? s.color);
                  return (
                    <div
                      key={s.key}
                      style={{
                        width: `${Math.max(val > 0 ? 1.5 : 0, pct)}%`,
                        background: `linear-gradient(90deg, ${palette.stroke}, ${palette.fillStart})`,
                      }}
                      className="h-full first:rounded-l-full last:rounded-r-full transition-[width] duration-300"
                    />
                  );
                })}
              </div>
            ) : (
              <div className="space-y-1">
                {series.map((s) => {
                  const val = Math.max(0, Number(item[s.key]) || 0);
                  const pct = maxVal > 0 ? (val / maxVal) * 100 : 0;
                  const palette = getChartPalette(s.color);
                  return (
                    <div key={s.key} className="flex items-center gap-2">
                      <div className="h-2 flex-1 rounded-full bg-muted/75 overflow-hidden">
                        <div
                          style={{
                            width: `${Math.max(val > 0 ? 1.5 : 0, pct)}%`,
                            background: `linear-gradient(90deg, ${palette.stroke}, ${palette.fillStart})`,
                          }}
                          className="h-full rounded-full transition-[width] duration-300"
                        />
                      </div>
                      {showValues && (
                        <span className="font-mono text-[10px] text-muted-foreground w-14 text-right shrink-0">
                          {valueFormatter(val)}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
