"use client";

import React, { useMemo } from "react";
import { cn } from "../../utils/cn";
import {
  boxCorners,
  depthOf,
  fitProjection,
  iso,
  slabOf,
  type Flat,
  type Plan,
  type Point3,
  type SolidPaths,
} from "../isometric/iso-kit";
import { ChartTooltip } from "./ChartTooltip";
import { ColoredIsoSolid, IsoBenchBase } from "./Chart3DPrimitives";
import {
  buildTooltipRows,
  computeSeriesMax,
  truncateLabel,
  type Chart3DRendererProps,
} from "./chart-helpers";
import { computeNiceScale } from "./math";
import type { ChartColor } from "./types";

export function HorizontalBar3D({
  data,
  series,
  height,
  stacked,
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
  const vbH = Math.max(250, Math.round(height * 1.12));
  const BZ = 8;
  const n = Math.max(1, data.length);

  const rawMax = useMemo(
    () => computeSeriesMax(data, series, stacked),
    [data, series, stacked],
  );

  const scale = useMemo(() => computeNiceScale(rawMax, 4), [rawMax]);
  const benchW = 240;
  const benchD = Math.max(130, Math.min(220, n * 34 + 34));
  const bench: Plan = useMemo(
    () => ({ x: 0, y: 0, w: benchW, d: benchD, r: 7 }),
    [benchW, benchD],
  );

  const proj = useMemo(() => {
    const pts: Point3[] = [
      ...boxCorners(bench, -6, BZ + 26),
      [-34, bench.d / 2, BZ],
      [bench.w + 26, bench.d / 2, BZ],
    ];
    return fitProjection(pts, vbW, vbH, { pad: 16, headroom: 12, azimuth, elevation });
  }, [bench, vbW, vbH, azimuth, elevation]);

  const innerX0 = 18;
  const maxBarLen = benchW - 38;
  const innerY0 = 18;
  const slotY = (benchD - 36) / n;

  const solids = useMemo(() => {
    const list: Array<{
      id: string;
      dataIdx: number;
      color: ChartColor;
      paths: SolidPaths;
      depth: number;
      endPt: Flat;
      val: number;
    }> = [];

    data.forEach((d, i) => {
      const cy = innerY0 + slotY * i + slotY / 2;
      const barD = Math.min(18, slotY * 0.58);
      let accX = innerX0;

      series.forEach((s) => {
        const val = Math.max(0, Number(d[s.key]) || 0);
        const len = scale.max > 0 ? Math.max(val > 0 ? 8 : 0, (val / scale.max) * maxBarLen) : 0;
        if (len <= 0.1) return;
        const x0 = stacked ? accX : innerX0;
        const paths = slabOf(
          { x: x0, y: cy - barD / 2, w: len, d: barD, r: 2.2 },
          BZ,
          12,
          proj,
          6,
          0.6,
        );
        list.push({
          id: `${i}-${s.key}`,
          dataIdx: i,
          color: (series.length === 1 ? (d.color as ChartColor) : undefined) ?? s.color,
          paths,
          depth: depthOf([x0 + len / 2, cy, BZ + 6], proj),
          endPt: iso([x0 + len + 8, cy, BZ + 7], proj),
          val,
        });
        if (stacked) accX += len + 1.5;
      });
    });

    return list.sort((a, b) => a.depth - b.depth);
  }, [data, series, stacked, scale.max, innerX0, maxBarLen, innerY0, slotY, proj]);

  const activePoint = hoveredIndex !== null ? data[hoveredIndex] : null;
  const tooltipRows = useMemo(
    () => buildTooltipRows(activePoint, series, valueFormatter, true),
    [activePoint, series, valueFormatter],
  );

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
        xPct={50}
        yPct={5}
      />

      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-full overflow-visible">
        {showBench && <IsoBenchBase bench={bench} bz={BZ} proj={proj} />}

        {solids.map((s) => {
          const isHovered = hoveredIndex === s.dataIdx;
          const dimmed = hoveredIndex !== null && !isHovered;
          return (
            <g key={s.id}>
              <ColoredIsoSolid
                paths={s.paths}
                color={s.color}
                highlighted={isHovered}
                dimmed={dimmed}
                liftPx={isHovered ? 3.5 : 0}
                ariaLabel={`${data[s.dataIdx]?.label}: ${valueFormatter(s.val)}`}
                onMouseEnter={() => setHoveredIndex(s.dataIdx)}
                onClick={() => onDataPointClick?.(data[s.dataIdx]!, s.dataIdx)}
              />
              {series.length === 1 && (
                <text
                  x={s.endPt[0]}
                  y={s.endPt[1]}
                  textAnchor="start"
                  dominantBaseline="central"
                  className="fill-foreground/85 font-mono text-[10px] font-semibold pointer-events-none"
                >
                  {axisFormatter(s.val)}
                </text>
              )}
            </g>
          );
        })}

        {data.map((d, i) => {
          const cy = innerY0 + slotY * i + slotY / 2;
          const [lx, ly] = iso([-10, cy, BZ + 4], proj);
          return (
            <text
              key={d.label + i}
              x={lx}
              y={ly}
              textAnchor="end"
              dominantBaseline="central"
              className={cn(
                "text-[10.5px] cursor-pointer",
                hoveredIndex === i ? "fill-foreground font-semibold" : "fill-muted-foreground font-medium",
              )}
              onMouseEnter={() => setHoveredIndex(i)}
              onClick={() => onDataPointClick?.(d, i)}
            >
              {truncateLabel(d.label, 14, 12)}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
