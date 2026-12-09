"use client";

import React, { useMemo } from "react";
import { cn } from "../../utils/cn";
import {
  boxCorners,
  cylinder,
  depthOf,
  fitProjection,
  iso,
  lineOnTop,
  pathOf,
  slabOf,
  type Flat,
  type Plan,
  type Point3,
  type SolidPaths,
} from "../isometric/iso-kit";
import { ChartTooltip } from "./ChartTooltip";
import {
  ColoredIsoSolid,
  IsoBackWallGrid,
  IsoBenchBase,
  IsoFrontXLabels,
} from "./Chart3DPrimitives";
import {
  buildTooltipRows,
  computeSeriesMax,
  type Chart3DRendererProps,
} from "./chart-helpers";
import { computeNiceScale } from "./math";
import type { ChartColor } from "./types";

export function Bar3D({
  data,
  series,
  height,
  showGrid,
  showValues,
  stacked,
  barShape,
  showBench,
  azimuth,
  elevation,
  valueFormatter,
  axisFormatter,
  hoveredIndex,
  setHoveredIndex,
  onDataPointClick,
}: Chart3DRendererProps) {
  const vbW = 560;
  const vbH = Math.max(240, height);
  const BZ = 8;
  const maxZ = 108;

  const rawMax = useMemo(
    () => computeSeriesMax(data, series, stacked),
    [data, series, stacked],
  );

  const scale = useMemo(() => computeNiceScale(rawMax, 4), [rawMax]);
  const n = Math.max(1, data.length);
  const seriesCount = Math.max(1, series.length);

  const benchW = Math.max(260, Math.min(390, n <= 7 ? n * 58 + 44 : n * 26 + 44));
  const benchD = stacked ? 104 : Math.max(108, Math.min(180, seriesCount * 42 + 44));
  const bench: Plan = useMemo(
    () => ({ x: 0, y: 0, w: benchW, d: benchD, r: 7 }),
    [benchW, benchD],
  );

  const proj = useMemo(() => {
    const pts: Point3[] = [
      ...boxCorners(bench, -4, BZ + maxZ + 14),
      [-26, bench.d, BZ + maxZ],
      [-20, bench.d + 14, 0],
      [bench.w + 6, bench.d + 14, 0],
    ];
    return fitProjection(pts, vbW, vbH, {
      pad: 6,
      headroom: 8,
      azimuth,
      elevation,
    });
  }, [bench, vbW, vbH, azimuth, elevation]);

  const innerX0 = 22;
  const innerX1 = bench.w - 22;
  const innerY0 = 20;
  const innerY1 = bench.d - 20;
  const slotX = (innerX1 - innerX0) / n;
  const laneY = (innerY1 - innerY0) / (stacked ? 1 : seriesCount);

  // Build depth-sorted 3D column solids
  const solids = useMemo(() => {
    const list: Array<{
      id: string;
      dataIdx: number;
      seriesIdx: number;
      color: ChartColor;
      val: number;
      paths: SolidPaths;
      topCenter: Flat;
      depth: number;
      label: string;
      seriesLabel: string;
    }> = [];

    data.forEach((d, i) => {
      const cx = innerX0 + slotX * i + slotX / 2;
      if (stacked) {
        let accZ = BZ;
        const bw = Math.min(26, slotX * 0.58);
        const bd = Math.min(26, (innerY1 - innerY0) * 0.56);
        const cy = (innerY0 + innerY1) / 2;

        series.forEach((s, sIdx) => {
          const val = Math.max(0, Number(d[s.key]) || 0);
          const h = scale.max > 0 ? Math.max(val > 0 ? 3 : 0, (val / scale.max) * maxZ) : 0;
          if (h <= 0.1) return;
          const paths =
            barShape === "cylinder"
              ? cylinder(cx, cy, Math.min(bw, bd) / 2, accZ, h, proj, 28, 0.7)
              : slabOf({ x: cx - bw / 2, y: cy - bd / 2, w: bw, d: bd, r: 2.2 }, accZ, h, proj, 6, 0.7);
          const topCenter = iso([cx, cy, accZ + h], proj);
          list.push({
            id: `${i}-${s.key}`,
            dataIdx: i,
            seriesIdx: sIdx,
            color: (d.color as ChartColor) ?? s.color,
            val,
            paths,
            topCenter,
            depth: depthOf([cx, cy, accZ + h / 2], proj) + sIdx * 0.01,
            label: d.label,
            seriesLabel: s.label,
          });
          accZ += h + 0.6;
        });
      } else {
        const bw = Math.min(24, slotX * 0.58);
        const bd = Math.min(24, laneY * 0.62);

        series.forEach((s, sIdx) => {
          const val = Math.max(0, Number(d[s.key]) || 0);
          const h = scale.max > 0 ? Math.max(val > 0 ? 3 : 0, (val / scale.max) * maxZ) : 0;
          const cy = innerY0 + laneY * sIdx + laneY / 2;
          if (h <= 0.1) return;
          const paths =
            barShape === "cylinder"
              ? cylinder(cx, cy, Math.min(bw, bd) / 2, BZ, h, proj, 28, 0.7)
              : slabOf({ x: cx - bw / 2, y: cy - bd / 2, w: bw, d: bd, r: 2.2 }, BZ, h, proj, 6, 0.7);
          const topCenter = iso([cx, cy, BZ + h], proj);
          list.push({
            id: `${i}-${s.key}`,
            dataIdx: i,
            seriesIdx: sIdx,
            color: (series.length === 1 ? (d.color as ChartColor) : undefined) ?? s.color,
            val,
            paths,
            topCenter,
            depth: depthOf([cx, cy, BZ + h / 2], proj),
            label: d.label,
            seriesLabel: s.label,
          });
        });
      }
    });

    return list.sort((a, b) => a.depth - b.depth);
  }, [data, series, stacked, barShape, scale.max, innerX0, slotX, innerY0, innerY1, laneY, proj]);

  const activePoint = hoveredIndex !== null ? data[hoveredIndex] : null;
  const tooltipRows = useMemo(
    () => buildTooltipRows(activePoint, series, valueFormatter, true),
    [activePoint, series, valueFormatter],
  );

  const hoveredAnchor = useMemo(() => {
    if (hoveredIndex === null) return { xPct: 50, yPct: 8 };
    const cx = innerX0 + slotX * hoveredIndex + slotX / 2;
    const [sx, sy] = iso([cx, bench.d / 2, BZ + maxZ * 0.65], proj);
    return {
      xPct: (sx / vbW) * 100,
      yPct: Math.max(4, Math.min(55, (sy / vbH) * 100 - 14)),
    };
  }, [hoveredIndex, innerX0, slotX, bench.d, proj, vbW, vbH]);

  return (
    <div
      className="isx lopes-chart-3d relative w-full select-none tabular-nums"
      style={{ height: Math.max(240, height + 24) }}
      onMouseLeave={() => setHoveredIndex(null)}
    >
      <ChartTooltip
        visible={hoveredIndex !== null && Boolean(activePoint)}
        title={activePoint?.label ?? ""}
        rows={tooltipRows}
        xPct={hoveredAnchor.xPct}
        yPct={hoveredAnchor.yPct}
        totalLabel={stacked && series.length > 1 ? "Total" : undefined}
        totalValue={
          stacked && series.length > 1 && activePoint
            ? valueFormatter(
                series.reduce((acc, s) => acc + (Number(activePoint[s.key]) || 0), 0),
              )
            : undefined
        }
      />

      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-full overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        {showBench && <IsoBenchBase bench={bench} bz={BZ} proj={proj} />}

        {/* 3D Back-Wall Grid & Y Ticks */}
        {showGrid && (
          <IsoBackWallGrid
            scale={scale}
            bz={BZ}
            maxZ={maxZ}
            innerX0={innerX0}
            innerX1={innerX1}
            benchD={bench.d}
            proj={proj}
            axisFormatter={axisFormatter}
            wallInset={8}
            xExtend={8}
          >
            {/* Floor slot guides */}
            {data.map((_, i) => {
              const cx = innerX0 + slotX * i + slotX / 2;
              return (
                <path
                  key={i}
                  d={lineOnTop([cx, 12], [cx, bench.d - 12], BZ, proj)}
                  className="stroke-border/45"
                  strokeWidth={0.75}
                  fill="none"
                />
              );
            })}
          </IsoBackWallGrid>
        )}

        {/* Interactive floor slot pads (allows hovering even 0-value days cleanly) */}
        {data.map((d, i) => {
          const x0 = innerX0 + slotX * i;
          const x1 = x0 + slotX;
          const isHovered = hoveredIndex === i;
          const padPoly = pathOf(
            [
              iso([x0 + 1, 12, BZ], proj),
              iso([x1 - 1, 12, BZ], proj),
              iso([x1 - 1, bench.d - 12, BZ], proj),
              iso([x0 + 1, bench.d - 12, BZ], proj),
            ],
            true,
          );
          return (
            <path
              key={`slot-${i}`}
              d={padPoly}
              className={cn(
                "cursor-pointer transition-colors duration-150",
                isHovered ? "fill-brand/12" : "fill-transparent",
              )}
              onMouseEnter={() => setHoveredIndex(i)}
              onClick={() => onDataPointClick?.(d, i)}
            />
          );
        })}

        {/* Depth-Sorted 3D Solids */}
        {solids.map((s) => {
          const isHovered = hoveredIndex === s.dataIdx;
          const dimmed = hoveredIndex !== null && !isHovered;
          return (
            <ColoredIsoSolid
              key={s.id}
              paths={s.paths}
              color={s.color}
              highlighted={isHovered}
              dimmed={dimmed}
              liftPx={isHovered ? 4 : 0}
              ariaLabel={`${s.label} — ${s.seriesLabel}: ${valueFormatter(s.val)}`}
              onMouseEnter={() => setHoveredIndex(s.dataIdx)}
              onClick={() => onDataPointClick?.(data[s.dataIdx]!, s.dataIdx)}
            />
          );
        })}

        {/* Value Labels Layer (always on top of 3D solids) */}
        {showValues &&
          solids.map((s) => {
            if (stacked && s.seriesIdx !== series.length - 1) return null;
            const isHovered = hoveredIndex === s.dataIdx;
            return (
              <text
                key={`val-${s.id}`}
                x={s.topCenter[0]}
                y={s.topCenter[1] - (isHovered ? 13 : 9)}
                textAnchor="middle"
                style={{ paintOrder: "stroke" }}
                stroke="var(--surface, #ffffff)"
                strokeWidth={3.5}
                strokeLinejoin="round"
                className="fill-foreground font-mono text-[9px] font-semibold pointer-events-none"
              >
                {axisFormatter(
                  stacked
                    ? series.reduce((a, sr) => a + (Number(data[s.dataIdx]?.[sr.key]) || 0), 0)
                    : s.val,
                )}
              </text>
            );
          })}

        {/* Front X-Axis Labels */}
        <IsoFrontXLabels
          data={data}
          getX={(i) => innerX0 + slotX * i + slotX / 2}
          benchD={bench.d}
          proj={proj}
          hoveredIndex={hoveredIndex}
          setHoveredIndex={setHoveredIndex}
          onDataPointClick={onDataPointClick}
          maxChars={14}
          strokeOnHover
          minEndGapRatio={0.65}
        />
      </svg>
    </div>
  );
}
