"use client";

import React, { useMemo } from "react";
import { ChartSliceLegend, type ChartSliceLegendItem } from "./ChartSliceLegend";
import { resolveItemColor, type Chart2DRendererProps } from "./chart-helpers";
import { describeArcPath, describeSectorPath } from "./math";
import { getChartPalette } from "./palette";

/* ── Donut & Pie 2D ───────────────────────────────────────────────────────── */

export function CircularChart2D({
  uid,
  data,
  valueKey,
  height,
  showLegend,
  valueFormatter,
  centerLabel,
  centerSublabel,
  hoveredIndex,
  setHoveredIndex,
  onDataPointClick,
  isPie,
}: Chart2DRendererProps & { isPie: boolean }) {
  const total = useMemo(
    () => data.reduce((acc, d) => acc + Math.max(0, Number(d[valueKey]) || 0), 0),
    [data, valueKey],
  );

  const size = Math.max(168, Math.min(height, 232));
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size / 2 - 12;
  const innerR = isPie ? 0 : outerR * 0.62;
  const padAngle = data.length > 1 ? 0.025 : 0;

  const slices = useMemo(() => {
    const result = [];
    let cursor = -Math.PI / 2;
    for (let i = 0; i < data.length; i++) {
      const d = data[i]!;
      const val = Math.max(0, Number(d[valueKey]) || 0);
      const pct = total > 0 ? val / total : 0;
      const sweep = pct * Math.PI * 2;
      const start = cursor + padAngle / 2;
      const end = Math.max(start, cursor + sweep - padAngle / 2);
      const mid = cursor + sweep / 2;
      cursor += sweep;
      const color = resolveItemColor(d, i);
      result.push({
        idx: i,
        item: d,
        label: d.label,
        val,
        pct,
        color,
        palette: getChartPalette(color),
        start,
        end,
        mid,
      });
    }
    return result;
  }, [data, valueKey, total, padAngle]);

  const legendItems: ChartSliceLegendItem[] = useMemo(
    () =>
      slices.map((s) => ({
        idx: s.idx,
        item: s.item,
        label: s.label,
        val: s.val,
        pctInt: Math.round(s.pct * 100),
        pctRatio: s.pct,
        palette: s.palette,
      })),
    [slices],
  );

  const activeSlice = hoveredIndex !== null ? slices[hoveredIndex] : null;

  return (
    <div className="flex flex-col @md:flex-row items-center justify-center gap-6 py-2 tabular-nums">
      <div
        className="relative flex items-center justify-center shrink-0"
        style={{ width: size, height: size }}
        onMouseLeave={() => setHoveredIndex(null)}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
          <defs>
            {slices.map((s, idx) => (
              <linearGradient
                key={idx}
                id={`c2d-slice-${uid}-${idx}`}
                x1="0"
                y1="0"
                x2="1"
                y2="1"
              >
                <stop offset="0%" stopColor={s.palette.fillStart} />
                <stop offset="100%" stopColor={s.palette.stroke} />
              </linearGradient>
            ))}
          </defs>

          {/* Subtle base track for donut */}
          {!isPie && (
            <circle
              cx={cx}
              cy={cy}
              r={(outerR + innerR) / 2}
              fill="none"
              strokeWidth={outerR - innerR}
              className="stroke-muted/50"
            />
          )}

          {slices.map((s, idx) => {
            const isHovered = hoveredIndex === idx;
            const dimmed = hoveredIndex !== null && !isHovered;
            const expand = isHovered ? 5 : 0;
            const dx = Math.cos(s.mid) * (isHovered ? 4 : 0);
            const dy = Math.sin(s.mid) * (isHovered ? 4 : 0);
            const dPath = describeSectorPath(
              cx,
              cy,
              outerR + expand,
              isPie ? 0 : Math.max(0, innerR - (isHovered ? 1 : 0)),
              s.start,
              s.end,
            );
            return (
              <path
                key={s.label + idx}
                d={dPath}
                fill={`url(#c2d-slice-${uid}-${idx})`}
                transform={`translate(${dx.toFixed(1)} ${dy.toFixed(1)})`}
                style={{ opacity: dimmed ? 0.42 : 1 }}
                className="cursor-pointer transition-[opacity,transform] duration-200 focus:outline-none"
                tabIndex={0}
                role="button"
                aria-label={`${s.label}: ${valueFormatter(s.val)} (${Math.round(s.pct * 100)}%)`}
                onMouseEnter={() => setHoveredIndex(idx)}
                onFocus={() => setHoveredIndex(idx)}
                onBlur={() => setHoveredIndex(null)}
                onClick={() => onDataPointClick?.(s.item, idx)}
              />
            );
          })}
        </svg>

        {!isPie && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            <span className="text-lg font-bold tracking-tight text-foreground leading-tight">
              {activeSlice
                ? valueFormatter(activeSlice.val)
                : (centerLabel ?? valueFormatter(total))}
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-muted-foreground truncate max-w-[122px]">
              {activeSlice
                ? `${activeSlice.label} · ${Math.round(activeSlice.pct * 100)}%`
                : (centerSublabel ?? "Total")}
            </span>
          </div>
        )}
      </div>

      {showLegend && (
        <ChartSliceLegend
          items={legendItems}
          hoveredIndex={hoveredIndex}
          setHoveredIndex={setHoveredIndex}
          valueFormatter={valueFormatter}
          onDataPointClick={onDataPointClick}
          showProgressBar
        />
      )}
    </div>
  );
}

/* ── Radial / Concentric Gauge 2D ─────────────────────────────────────────── */

export function RadialChart2D({
  data,
  valueKey,
  height,
  showLegend,
  maxReference,
  valueFormatter,
  centerLabel,
  centerSublabel,
  hoveredIndex,
  setHoveredIndex,
  onDataPointClick,
}: Chart2DRendererProps) {
  const size = Math.max(176, Math.min(height, 240));
  const cx = size / 2;
  const cy = size / 2;
  const count = Math.max(1, Math.min(data.length, 5));
  const items = useMemo(() => data.slice(0, 5), [data]);
  const strokeW = count <= 2 ? 14 : count === 3 ? 11 : 9;
  const ringGap = strokeW + 6;
  const startAngle = -Math.PI / 2;

  const avg = useMemo(() => {
    if (items.length === 0) return 0;
    const sum = items.reduce((a, d) => a + (Number(d[valueKey]) || 0), 0);
    return Math.round(sum / items.length);
  }, [items, valueKey]);

  const legendItems: ChartSliceLegendItem[] = useMemo(
    () =>
      items.map((d, idx) => {
        const val = Math.max(0, Number(d[valueKey]) || 0);
        const pctRatio = Math.max(0, Math.min(1, val / Math.max(1, maxReference)));
        return {
          idx,
          item: d,
          label: d.label,
          val,
          pctInt: Math.min(100, Math.round((val / Math.max(1, maxReference)) * 100)),
          pctRatio,
          palette: getChartPalette(resolveItemColor(d, idx)),
        };
      }),
    [items, valueKey, maxReference],
  );

  const active = hoveredIndex !== null ? items[hoveredIndex] : null;

  return (
    <div className="flex flex-col @md:flex-row items-center justify-center gap-6 py-2 tabular-nums">
      <div
        className="relative flex items-center justify-center shrink-0"
        style={{ width: size, height: size }}
        onMouseLeave={() => setHoveredIndex(null)}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
          {items.map((d, idx) => {
            const r = size / 2 - 12 - idx * ringGap;
            if (r < 22) return null;
            const val = Math.max(0, Number(d[valueKey]) || 0);
            const pct = Math.max(0, Math.min(1, val / Math.max(1, maxReference)));
            const palette = getChartPalette(resolveItemColor(d, idx));
            const isHovered = hoveredIndex === idx;
            const dimmed = hoveredIndex !== null && !isHovered;

            return (
              <g
                key={d.label + idx}
                style={{ opacity: dimmed ? 0.38 : 1 }}
                className="transition-opacity duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredIndex(idx)}
                onClick={() => onDataPointClick?.(d, idx)}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill="none"
                  strokeWidth={strokeW}
                  className="stroke-muted/65"
                />
                <path
                  d={describeArcPath(cx, cy, r, startAngle, startAngle + pct * Math.PI * 2)}
                  fill="none"
                  stroke={palette.base}
                  strokeWidth={isHovered ? strokeW + 2 : strokeW}
                  strokeLinecap="round"
                  className="transition-[stroke-width] duration-150"
                />
              </g>
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-lg font-bold tracking-tight text-foreground leading-tight">
            {active
              ? valueFormatter(Number(active[valueKey]) || 0)
              : (centerLabel ?? valueFormatter(avg))}
          </span>
          <span className="mt-0.5 text-[11px] font-medium text-muted-foreground truncate max-w-[100px]">
            {active ? active.label : (centerSublabel ?? "Média")}
          </span>
        </div>
      </div>

      {showLegend && (
        <ChartSliceLegend
          items={legendItems}
          hoveredIndex={hoveredIndex}
          setHoveredIndex={setHoveredIndex}
          valueFormatter={valueFormatter}
          onDataPointClick={onDataPointClick}
          gapClass="gap-2"
        />
      )}
    </div>
  );
}
