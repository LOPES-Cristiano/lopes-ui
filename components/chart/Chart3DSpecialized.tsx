"use client";

import React, { useMemo } from "react";
import { cn } from "../../utils/cn";
import {
  boxCorners,
  extrude,
  fitProjection,
  iso,
  lineOnTop,
  pathOf,
  slabOf,
  type Plan,
  type Plane,
} from "../isometric/iso-kit";
import { ChartTooltip } from "./ChartTooltip";
import { ColoredIsoSolid, IsoBenchBase } from "./Chart3DPrimitives";
import {
  buildTooltipRows,
  computeSeriesMax,
  resolveItemColor,
  type Chart3DRendererProps,
} from "./chart-helpers";
import { computeNiceScale } from "./math";
import { getChartPalette } from "./palette";

/* ── Funnel 3D (Isometric Stacked Architectural Pyramid Tiers) ────────────── */

export function Funnel3D({
  data,
  valueKey,
  height,
  showBench,
  azimuth,
  elevation,
  valueFormatter,
  hoveredIndex,
  setHoveredIndex,
  onDataPointClick,
}: Chart3DRendererProps) {
  const vbW = 540;
  const vbH = Math.max(250, Math.round(height * 1.15));
  const BZ = 6;
  const n = Math.max(1, data.length);
  const maxVal = Math.max(1, ...data.map((d) => Math.max(0, Number(d[valueKey]) || 0)));
  const firstVal = Math.max(1, Number(data[0]?.[valueKey]) || maxVal);
  const tierH = 15;
  const tierGap = 4;
  const totalH = n * (tierH + tierGap);
  const bench: Plan = useMemo(() => ({ x: -90, y: -90, w: 180, d: 180, r: 10 }), []);

  const proj = useMemo(() => {
    const pts = boxCorners(bench, -4, BZ + totalH + 14);
    return fitProjection(pts, 270, vbH, { pad: 12, headroom: 8, azimuth, elevation });
  }, [bench, totalH, vbH, azimuth, elevation]);

  // Funnel convention: stage 0 (widest) at TOP, final converted stage at BOTTOM, rendered bottom-to-top for painter's order!
  const tiers = useMemo(() => {
    return data
      .map((d, idx) => {
        const val = Math.max(0, Number(d[valueKey]) || 0);
        const ratio = Math.max(0.28, val / maxVal);
        const side = 136 * Math.sqrt(ratio);
        const z = BZ + (n - 1 - idx) * (tierH + tierGap);
        const color = resolveItemColor(d, idx);
        const paths = slabOf({ x: -side / 2, y: -side / 2, w: side, d: side, r: 5 }, z, tierH, proj, 6, 0.8);
        const anchorRight = iso([side / 2, 0, z + tierH * 0.55], proj);
        const labelY = 26 + idx * ((vbH - 52) / Math.max(1, n - 1));
        return {
          idx,
          item: d,
          val,
          pct: Math.round((val / firstVal) * 100),
          color,
          paths,
          z,
          anchorRight,
          labelY,
        };
      })
      .sort((a, b) => a.z - b.z);
  }, [data, valueKey, maxVal, firstVal, n, proj, vbH]);

  return (
    <div
      className="isx lopes-chart-3d relative w-full select-none tabular-nums"
      style={{ height: Math.max(240, height + 24) }}
      onMouseLeave={() => setHoveredIndex(null)}
    >
      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-full overflow-visible">
        {showBench && <IsoBenchBase bench={bench} bz={BZ} proj={proj} />}

        {tiers.map((t) => {
          const isHovered = hoveredIndex === t.idx;
          const dimmed = hoveredIndex !== null && !isHovered;
          const palette = getChartPalette(t.color);
          return (
            <g key={t.item.label + t.idx}>
              <ColoredIsoSolid
                paths={t.paths}
                color={t.color}
                highlighted={isHovered}
                dimmed={dimmed}
                liftPx={isHovered ? 4 : 0}
                ariaLabel={`${t.item.label}: ${valueFormatter(t.val)} (${t.pct}%)`}
                onMouseEnter={() => setHoveredIndex(t.idx)}
                onClick={() => onDataPointClick?.(t.item, t.idx)}
              />
              {/* Clean leader line & right-column callout */}
              <g
                className="cursor-pointer transition-opacity duration-150"
                style={{ opacity: dimmed ? 0.45 : 1 }}
                onMouseEnter={() => setHoveredIndex(t.idx)}
                onClick={() => onDataPointClick?.(t.item, t.idx)}
              >
                <path
                  d={`M ${t.anchorRight[0].toFixed(1)} ${t.anchorRight[1].toFixed(1)} L 274 ${t.labelY.toFixed(1)} L 288 ${t.labelY.toFixed(1)}`}
                  fill="none"
                  className={isHovered ? "stroke-foreground/60" : "stroke-border"}
                  strokeWidth={isHovered ? 1.25 : 0.9}
                  strokeDasharray="2 2"
                />
                <circle cx={288} cy={t.labelY} r={2.8} fill={palette.base} />
                <text
                  x={297}
                  y={t.labelY}
                  textAnchor="start"
                  dominantBaseline="central"
                  className={cn(
                    "text-[11px]",
                    isHovered ? "fill-foreground font-semibold" : "fill-muted-foreground font-medium",
                  )}
                >
                  {t.item.label} ·{" "}
                  <tspan className="font-mono font-bold fill-foreground">
                    {valueFormatter(t.val)}
                  </tspan>{" "}
                  <tspan className="font-mono text-[10px]">({t.pct}%)</tspan>
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ── Radar 3D (Isometric Tilted Web + Extruded 3D Prism) ──────────────────── */

export function Radar3D({
  data,
  series,
  height,
  showBench,
  azimuth,
  elevation,
  valueFormatter,
  hoveredIndex,
  setHoveredIndex,
  onDataPointClick,
}: Chart3DRendererProps) {
  const vbW = 460;
  const vbH = Math.max(240, Math.round(height * 1.1));
  const BZ = 6;
  const radius = 74;
  const count = Math.max(3, data.length);
  const bench: Plan = useMemo(() => ({ x: -92, y: -92, w: 184, d: 184, r: 14 }), []);

  const maxVal = useMemo(
    () => computeNiceScale(computeSeriesMax(data, series, false), 4).max,
    [data, series],
  );

  const proj = useMemo(() => {
    const pts = boxCorners(bench, -6, BZ + 36);
    return fitProjection(pts, vbW, vbH, {
      pad: 18,
      headroom: 8,
      azimuth,
      elevation: Math.max(32, elevation + 8),
    });
  }, [bench, vbW, vbH, azimuth, elevation]);

  const planePt = (i: number, ratio: number): Plane => {
    const a = -Math.PI / 2 + (i / count) * Math.PI * 2;
    return [Math.cos(a) * radius * ratio, Math.sin(a) * radius * ratio];
  };

  const activePoint = hoveredIndex !== null ? data[hoveredIndex] : null;
  const tooltipRows = useMemo(
    () => buildTooltipRows(activePoint, series, valueFormatter),
    [activePoint, series, valueFormatter],
  );

  return (
    <div
      className="isx lopes-chart-3d relative w-full select-none tabular-nums"
      style={{ height: Math.max(240, height + 20) }}
      onMouseLeave={() => setHoveredIndex(null)}
    >
      <ChartTooltip
        visible={hoveredIndex !== null && Boolean(activePoint)}
        title={activePoint?.label ?? ""}
        rows={tooltipRows}
        xPct={50}
        yPct={4}
      />

      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-full overflow-visible">
        {showBench && <IsoBenchBase bench={bench} bz={BZ} proj={proj} />}

        {/* Isometric web rings */}
        {[0.33, 0.66, 1].map((lvl) => {
          const pts = Array.from({ length: count }, (_, i) => {
            const [px, py] = planePt(i, lvl);
            return iso([px, py, BZ], proj);
          });
          return (
            <path
              key={lvl}
              d={pathOf(pts, true)}
              fill="none"
              className="stroke-border/80"
              strokeWidth={0.9}
              strokeDasharray={lvl < 1 ? "2 3" : undefined}
            />
          );
        })}

        {/* Spokes & labels */}
        {data.map((d, i) => {
          const [ex, ey] = planePt(i, 1);
          const [lx, ly] = planePt(i, 1.32);
          const [sx, sy] = iso([lx, ly, BZ + 4], proj);
          return (
            <g key={d.label + i}>
              <path
                d={lineOnTop([0, 0], [ex, ey], BZ, proj)}
                className="stroke-border/65"
                strokeWidth={0.85}
                fill="none"
              />
              <text
                x={sx}
                y={sy}
                textAnchor="middle"
                dominantBaseline="central"
                className={cn(
                  "text-[10.5px] cursor-pointer",
                  hoveredIndex === i ? "fill-foreground font-semibold" : "fill-muted-foreground font-medium",
                )}
                onMouseEnter={() => setHoveredIndex(i)}
                onClick={() => onDataPointClick?.(d, i)}
              >
                {d.label}
              </text>
            </g>
          );
        })}

        {/* Extruded 3D prisms per series */}
        {series.map((s, sIdx) => {
          const ring: Plane[] = data.map((d, i) => {
            const val = Math.max(0, Number(d[s.key]) || 0);
            return planePt(i, maxVal > 0 ? Math.max(0.08, val / maxVal) : 0.08);
          });
          const zBase = BZ + sIdx * 10;
          const solid = extrude(ring, zBase, 11, proj, { convex: false });
          return (
            <ColoredIsoSolid
              key={s.key}
              paths={solid}
              color={s.color}
              opacity={series.length > 1 ? 0.78 : 0.9}
            />
          );
        })}
      </svg>
    </div>
  );
}
