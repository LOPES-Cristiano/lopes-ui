"use client";

import React, { useMemo, useRef } from "react";
import { cn } from "../../utils/cn";
import { ChartTooltip } from "./ChartTooltip";
import {
  buildTooltipRows,
  computeSeriesMax,
  resolveItemColor,
  useContainerWidth,
  type Chart2DRendererProps,
} from "./chart-helpers";
import { computeNiceScale, type Point2D } from "./math";
import { getChartPalette } from "./palette";

/* ── Radar / Spider 2D ────────────────────────────────────────────────────── */

export function RadarChart2D({
  data,
  series,
  height,
  valueFormatter,
  hoveredIndex,
  setHoveredIndex,
  onDataPointClick,
}: Chart2DRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const width = useContainerWidth(containerRef, 420);
  const size = Math.min(width, Math.max(220, height));
  const cx = width / 2;
  const cy = size / 2;
  const radius = size / 2 - 36;
  const count = Math.max(3, data.length);

  const maxVal = useMemo(
    () => computeNiceScale(computeSeriesMax(data, series, false), 4).max,
    [data, series],
  );

  const pointAt = (axisIdx: number, ratio: number): Point2D => {
    const angle = -Math.PI / 2 + (axisIdx / count) * Math.PI * 2;
    return {
      x: cx + Math.cos(angle) * radius * ratio,
      y: cy + Math.sin(angle) * radius * ratio,
    };
  };

  const activePoint = hoveredIndex !== null ? data[hoveredIndex] : null;
  const tooltipRows = useMemo(
    () => buildTooltipRows(activePoint, series, valueFormatter),
    [activePoint, series, valueFormatter],
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full select-none tabular-nums"
      style={{ height: size }}
      onMouseLeave={() => setHoveredIndex(null)}
    >
      <ChartTooltip
        visible={hoveredIndex !== null && Boolean(activePoint)}
        title={activePoint?.label ?? ""}
        rows={tooltipRows}
        xPct={50}
        yPct={4}
      />
      <svg width={width} height={size} viewBox={`0 0 ${width} ${size}`} className="overflow-visible">
        {/* Concentric polygon web */}
        {[0.25, 0.5, 0.75, 1].map((level) => {
          const pts = Array.from({ length: count }, (_, i) => pointAt(i, level));
          const d =
            pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") +
            " Z";
          return (
            <path
              key={level}
              d={d}
              fill="none"
              className="stroke-border/80"
              strokeWidth={1}
              strokeDasharray={level < 1 ? "2 3" : undefined}
            />
          );
        })}

        {/* Spokes & axis labels */}
        {data.map((d, i) => {
          const edge = pointAt(i, 1);
          const lbl = pointAt(i, 1.18);
          const anchor =
            Math.abs(lbl.x - cx) < 10 ? "middle" : lbl.x > cx ? "start" : "end";
          return (
            <g key={d.label + i}>
              <line
                x1={cx}
                y1={cy}
                x2={edge.x}
                y2={edge.y}
                className="stroke-border/70"
                strokeWidth={1}
              />
              <text
                x={lbl.x}
                y={lbl.y}
                textAnchor={anchor}
                dominantBaseline="central"
                className={cn(
                  "text-[11px] font-medium cursor-pointer transition-colors",
                  hoveredIndex === i ? "fill-foreground font-semibold" : "fill-muted-foreground",
                )}
                onMouseEnter={() => setHoveredIndex(i)}
                onClick={() => onDataPointClick?.(d, i)}
              >
                {d.label}
              </text>
            </g>
          );
        })}

        {/* Series polygons */}
        {series.map((s) => {
          const palette = getChartPalette(s.color);
          const pts = data.map((d, i) => {
            const val = Math.max(0, Number(d[s.key]) || 0);
            return pointAt(i, maxVal > 0 ? val / maxVal : 0);
          });
          const path =
            pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") +
            " Z";
          return (
            <g key={s.key}>
              <path
                d={path}
                fill={palette.base}
                fillOpacity={0.18}
                stroke={palette.stroke}
                strokeWidth={2}
                strokeLinejoin="round"
              />
              {pts.map((pt, i) => (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIndex === i ? 5 : 3.2}
                  className="fill-surface cursor-pointer"
                  stroke={palette.stroke}
                  strokeWidth={2}
                  onMouseEnter={() => setHoveredIndex(i)}
                  onClick={() => onDataPointClick?.(data[i]!, i)}
                />
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ── Funnel 2D ────────────────────────────────────────────────────────────── */

export function FunnelChart2D({
  data,
  valueKey,
  height,
  valueFormatter,
  hoveredIndex,
  setHoveredIndex,
  onDataPointClick,
}: Chart2DRendererProps) {
  const maxVal = useMemo(
    () => Math.max(1, ...data.map((d) => Math.max(0, Number(d[valueKey]) || 0))),
    [data, valueKey],
  );
  const firstVal = Math.max(1, Number(data[0]?.[valueKey]) || maxVal);

  return (
    <div
      className="flex flex-col justify-center gap-2 py-1 tabular-nums"
      style={{ minHeight: height }}
      onMouseLeave={() => setHoveredIndex(null)}
    >
      {data.map((item, i) => {
        const val = Math.max(0, Number(item[valueKey]) || 0);
        const pctOfFirst = Math.round((val / firstVal) * 100);
        const widthPct = Math.max(22, (val / maxVal) * 100);
        const prevVal = i > 0 ? Math.max(1, Number(data[i - 1]?.[valueKey]) || 1) : null;
        const stepConv = prevVal !== null ? Math.round((val / prevVal) * 100) : null;
        const palette = getChartPalette(resolveItemColor(item, i));
        const isHovered = hoveredIndex === i;
        const dimmed = hoveredIndex !== null && !isHovered;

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
            style={{ opacity: dimmed ? 0.5 : 1 }}
            className="grid grid-cols-[minmax(96px,140px)_1fr_auto] items-center gap-3 cursor-pointer transition-opacity duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 rounded-lg"
          >
            <div className="text-right min-w-0">
              <div className="text-xs font-medium text-foreground truncate">{item.label}</div>
              {stepConv !== null && (
                <div className="text-[10px] font-mono text-muted-foreground">
                  {stepConv}% etapa ant.
                </div>
              )}
            </div>

            <div className="flex justify-center">
              <div
                style={{
                  width: `${widthPct}%`,
                  background: `linear-gradient(90deg, ${palette.stroke}, ${palette.fillStart})`,
                }}
                className={cn(
                  "h-9 rounded-lg flex items-center justify-center px-3 text-white font-mono text-xs font-semibold shadow-xs transition-[transform,filter] duration-150",
                  isHovered && "scale-[1.02] brightness-110",
                )}
              >
                <span className="truncate drop-shadow-xs">{valueFormatter(val)}</span>
              </div>
            </div>

            <span className="font-mono text-xs font-semibold text-muted-foreground w-10 text-right">
              {pctOfFirst}%
            </span>
          </div>
        );
      })}
    </div>
  );
}
