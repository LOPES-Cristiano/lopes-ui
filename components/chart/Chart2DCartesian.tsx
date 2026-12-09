"use client";

import React, { useMemo, useRef } from "react";
import { cn } from "../../utils/cn";
import { ChartTooltip } from "./ChartTooltip";
import {
  buildTooltipRows,
  computeSeriesMax,
  splitComposedSeries,
  truncateLabel,
  useContainerWidth,
  type Chart2DRendererProps,
} from "./chart-helpers";
import { buildAreaPath, buildCurvePath, computeNiceScale, type Point2D } from "./math";
import { getChartPalette } from "./palette";

export function CartesianChart2D({
  uid,
  type,
  data,
  series,
  height,
  showGrid,
  showValues,
  stacked,
  curve,
  valueFormatter,
  axisFormatter,
  hoveredIndex,
  setHoveredIndex,
  onDataPointClick,
}: Chart2DRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const width = useContainerWidth(containerRef, 560);

  const rawMax = useMemo(
    () => computeSeriesMax(data, series, stacked && type === "bar"),
    [data, series, stacked, type],
  );

  const scale = useMemo(() => computeNiceScale(rawMax, 4), [rawMax]);

  const maxAxisLabelChars = useMemo(
    () => Math.max(...scale.ticks.map((t) => axisFormatter(t).length), 3),
    [scale.ticks, axisFormatter],
  );

  const padLeft = showGrid ? Math.max(46, Math.min(82, maxAxisLabelChars * 6.8 + 14)) : 12;
  const padRight = 16;
  const padTop = showValues ? 22 : 12;
  const padBottom = 30;
  const plotW = Math.max(120, width - padLeft - padRight);
  const plotH = Math.max(90, height - padTop - padBottom);

  const count = Math.max(1, data.length);
  const isBarLike = type === "bar" || type === "composed";
  const slotW = plotW / count;

  const getCenterX = (i: number) =>
    isBarLike
      ? padLeft + slotW * i + slotW / 2
      : count === 1
        ? padLeft + plotW / 2
        : padLeft + (i / (count - 1)) * plotW;

  const getY = (val: number) => {
    const ratio = scale.max > 0 ? Math.max(0, Math.min(1, val / scale.max)) : 0;
    return padTop + plotH - ratio * plotH;
  };

  // Thin X labels automatically based on available horizontal room
  const maxVisibleLabels = Math.max(2, Math.floor(plotW / 58));
  const labelStep = Math.max(1, Math.ceil(data.length / maxVisibleLabels));

  const { barSeries, lineAreaSeries } = useMemo(() => {
    if (type === "bar") return { barSeries: series, lineAreaSeries: [] };
    if (type === "area" || type === "line") return { barSeries: [], lineAreaSeries: series };
    if (type === "composed") {
      const split = splitComposedSeries(series);
      return { barSeries: split.barSeries, lineAreaSeries: split.lineSeries };
    }
    return { barSeries: [], lineAreaSeries: [] };
  }, [series, type]);

  const activePoint = hoveredIndex !== null ? data[hoveredIndex] : null;
  const tooltipRows = useMemo(
    () => buildTooltipRows(activePoint, series, valueFormatter),
    [activePoint, series, valueFormatter],
  );

  const stackedTotal = useMemo(() => {
    if (!activePoint || !stacked || series.length < 2) return undefined;
    const sum = series.reduce((acc, s) => acc + (Number(activePoint[s.key]) || 0), 0);
    return valueFormatter(sum);
  }, [activePoint, stacked, series, valueFormatter]);

  const hoveredXPct =
    hoveredIndex !== null ? (getCenterX(hoveredIndex) / Math.max(1, width)) * 100 : 50;

  return (
    <div
      ref={containerRef}
      className="relative w-full select-none tabular-nums"
      style={{ height }}
      onMouseLeave={() => setHoveredIndex(null)}
    >
      <ChartTooltip
        visible={hoveredIndex !== null && Boolean(activePoint)}
        title={activePoint?.label ?? ""}
        rows={tooltipRows}
        xPct={hoveredXPct}
        yPct={4}
        totalLabel={stackedTotal ? "Total" : undefined}
        totalValue={stackedTotal}
      />

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="block w-full h-full overflow-visible"
        role="group"
        aria-label="Área do gráfico"
      >
        <defs>
          {series.map((s) => {
            const p = getChartPalette(s.color);
            return (
              <React.Fragment key={s.key}>
                <linearGradient id={`c2d-bar-${uid}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={p.fillStart} stopOpacity={1} />
                  <stop offset="100%" stopColor={p.stroke} stopOpacity={0.82} />
                </linearGradient>
                <linearGradient id={`c2d-area-${uid}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={p.fillStart} stopOpacity={0.3} />
                  <stop offset="65%" stopColor={p.fillStart} stopOpacity={0.08} />
                  <stop offset="100%" stopColor={p.fillStart} stopOpacity={0.0} />
                </linearGradient>
              </React.Fragment>
            );
          })}
        </defs>

        {/* Horizontal gridlines & Y ticks */}
        {showGrid &&
          scale.ticks.map((tick) => {
            const y = Math.round(getY(tick)) + 0.5;
            const isZero = tick === 0;
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  x2={padLeft + plotW}
                  y1={y}
                  y2={y}
                  className={isZero ? "stroke-border" : "stroke-border/65"}
                  strokeDasharray={isZero ? undefined : "3 4"}
                  strokeWidth={1}
                />
                <text
                  x={padLeft - 10}
                  y={y}
                  textAnchor="end"
                  dominantBaseline="central"
                  className="fill-muted-foreground font-mono text-[10.5px]"
                >
                  {axisFormatter(tick)}
                </text>
              </g>
            );
          })}

        {/* Hover column spotlight */}
        {hoveredIndex !== null && data[hoveredIndex] && (
          isBarLike ? (
            <rect
              x={padLeft + slotW * hoveredIndex + 3}
              y={padTop}
              width={Math.max(4, slotW - 6)}
              height={plotH}
              rx={8}
              className="fill-muted/55 transition-opacity duration-150"
            />
          ) : (
            <line
              x1={getCenterX(hoveredIndex)}
              x2={getCenterX(hoveredIndex)}
              y1={padTop}
              y2={padTop + plotH}
              className="stroke-muted-foreground/45"
              strokeWidth={1.25}
              strokeDasharray="3 3"
            />
          )
        )}

        {/* Bars layer (for bar & composed) */}
        {barSeries.length > 0 &&
          data.map((d, i) => {
            const isHovered = hoveredIndex === i;
            const dimmed = hoveredIndex !== null && !isHovered;
            const groupMaxW = Math.min(slotW * 0.72, stacked ? 44 : 56);
            const cx = getCenterX(i);

            if (stacked && type === "bar") {
              let accVal = 0;
              const totalVal = barSeries.reduce((a, s) => a + Math.max(0, Number(d[s.key]) || 0), 0);
              const barW = Math.max(8, groupMaxW);
              const x = cx - barW / 2;
              return (
                <g
                  key={i}
                  style={{ opacity: dimmed ? 0.45 : 1 }}
                  className="transition-opacity duration-150"
                >
                  {barSeries.map((s, sIdx) => {
                    const val = Math.max(0, Number(d[s.key]) || 0);
                    const yBottom = getY(accVal);
                    accVal += val;
                    const yTop = getY(accVal);
                    const segH = Math.max(0, yBottom - yTop);
                    if (segH < 0.5) return null;
                    const isTopSegment = sIdx === barSeries.length - 1;
                    return (
                      <rect
                        key={s.key}
                        x={x}
                        y={yTop}
                        width={barW}
                        height={Math.max(1, segH - (sIdx > 0 ? 1 : 0))}
                        rx={isTopSegment ? 5 : 1.5}
                        fill={`url(#c2d-bar-${uid}-${s.key})`}
                        className="transition-[y,height,opacity] duration-300"
                      />
                    );
                  })}
                  {showValues && totalVal > 0 && (
                    <text
                      x={cx}
                      y={getY(totalVal) - 6}
                      textAnchor="middle"
                      className="fill-foreground/85 font-mono text-[10px] font-semibold"
                    >
                      {axisFormatter(totalVal)}
                    </text>
                  )}
                </g>
              );
            }

            const gap = barSeries.length > 1 ? 4 : 0;
            const singleW = Math.max(
              6,
              Math.min(34, (groupMaxW - gap * (barSeries.length - 1)) / barSeries.length),
            );
            const totalW = singleW * barSeries.length + gap * (barSeries.length - 1);
            const startX = cx - totalW / 2;

            return (
              <g
                key={i}
                style={{ opacity: dimmed ? 0.45 : 1 }}
                className="transition-opacity duration-150"
              >
                {barSeries.map((s, sIdx) => {
                  const val = Math.max(0, Number(d[s.key]) || 0);
                  const yTop = getY(val);
                  const barH = Math.max(val > 0 ? 3 : 0, padTop + plotH - yTop);
                  const bx = startX + sIdx * (singleW + gap);
                  return (
                    <g key={s.key}>
                      <rect
                        x={bx}
                        y={padTop + plotH - barH}
                        width={singleW}
                        height={barH}
                        rx={Math.min(6, singleW / 2)}
                        fill={`url(#c2d-bar-${uid}-${s.key})`}
                        className="transition-[y,height,opacity] duration-300"
                      />
                      {/* Specular top highlight */}
                      {barH > 8 && (
                        <line
                          x1={bx + 2}
                          x2={bx + singleW - 2}
                          y1={padTop + plotH - barH + 1}
                          y2={padTop + plotH - barH + 1}
                          stroke="white"
                          strokeOpacity={0.35}
                          strokeWidth={1}
                          strokeLinecap="round"
                        />
                      )}
                      {showValues && val > 0 && (
                        <text
                          x={bx + singleW / 2}
                          y={padTop + plotH - barH - 6}
                          textAnchor="middle"
                          className="fill-foreground/85 font-mono text-[10px] font-semibold"
                        >
                          {axisFormatter(val)}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}

        {/* Area / Line layer */}
        {lineAreaSeries.map((s) => {
          const p = getChartPalette(s.color);
          const pts: Point2D[] = data.map((d, i) => ({
            x: getCenterX(i),
            y: getY(Math.max(0, Number(d[s.key]) || 0)),
          }));
          if (pts.length === 0) return null;

          const renderMode = s.renderAs ?? (type === "area" ? "area" : "line");
          const linePath = buildCurvePath(pts, curve);
          const areaPath =
            renderMode === "area" ? buildAreaPath(pts, padTop + plotH, curve) : "";

          return (
            <g key={s.key}>
              {renderMode === "area" && (
                <path d={areaPath} fill={`url(#c2d-area-${uid}-${s.key})`} />
              )}
              <path
                d={linePath}
                fill="none"
                stroke={p.stroke}
                strokeWidth={2.25}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={s.dashed ? "5 4" : undefined}
              />
              {pts.map((pt, i) => {
                const isHovered = hoveredIndex === i;
                const showDot = isHovered || data.length <= 12;
                if (!showDot) return null;
                return (
                  <g key={i}>
                    {isHovered && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={8}
                        fill={p.stroke}
                        fillOpacity={0.18}
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 4.5 : 3}
                      className="fill-surface"
                      stroke={p.stroke}
                      strokeWidth={isHovered ? 2.5 : 2}
                    />
                    {showValues && (isHovered || data.length <= 8) && (
                      <text
                        x={pt.x}
                        y={pt.y - 10}
                        textAnchor="middle"
                        className="fill-foreground/85 font-mono text-[10px] font-semibold"
                      >
                        {axisFormatter(Number(data[i]?.[s.key]) || 0)}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* X-axis labels aligned precisely to each slot/point */}
        {data.map((d, i) => {
          const isVisible =
            data.length <= maxVisibleLabels ||
            i === 0 ||
            i === data.length - 1 ||
            i % labelStep === 0;
          if (!isVisible) return null;
          const isHovered = hoveredIndex === i;
          return (
            <text
              key={d.label + i}
              x={getCenterX(i)}
              y={height - 8}
              textAnchor="middle"
              className={cn(
                "text-[11px] transition-colors",
                isHovered ? "fill-foreground font-semibold" : "fill-muted-foreground font-medium",
              )}
            >
              {truncateLabel(d.label, 14, 12)}
            </text>
          );
        })}

        {/* Transparent interactive hit columns (mouse + keyboard) */}
        {data.map((d, i) => {
          const x = isBarLike
            ? padLeft + slotW * i
            : i === 0
              ? padLeft
              : (getCenterX(i - 1) + getCenterX(i)) / 2;
          const nextX = isBarLike
            ? padLeft + slotW * (i + 1)
            : i === count - 1
              ? padLeft + plotW
              : (getCenterX(i) + getCenterX(i + 1)) / 2;
          return (
            <rect
              key={`hit-${i}`}
              x={x}
              y={padTop}
              width={Math.max(8, nextX - x)}
              height={plotH + padBottom}
              fill="transparent"
              className="cursor-pointer focus:outline-none"
              tabIndex={0}
              role="button"
              aria-label={`${d.label}: ${series
                .map((s) => `${s.label} ${valueFormatter(Number(d[s.key]) || 0)}`)
                .join(", ")}`}
              onMouseEnter={() => setHoveredIndex(i)}
              onFocus={() => setHoveredIndex(i)}
              onBlur={() => setHoveredIndex(null)}
              onClick={() => {
                setHoveredIndex(hoveredIndex === i ? null : i);
                onDataPointClick?.(d, i);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onDataPointClick?.(d, i);
                }
              }}
            />
          );
        })}
      </svg>
    </div>
  );
}
