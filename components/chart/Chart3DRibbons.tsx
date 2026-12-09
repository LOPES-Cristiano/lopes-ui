"use client";

import React, { useMemo } from "react";
import {
  boxCorners,
  cylinder,
  fitProjection,
  iso,
  pathOf,
  segment,
  slabOf,
  type Flat,
  type Plan,
  type Point3,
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
  splitComposedSeries,
  type Chart3DRendererProps,
} from "./chart-helpers";
import { computeNiceScale } from "./math";
import { getChartPalette, isoMaterialStyles } from "./palette";

/* ── Area & Line 3D (Isometric Extruded Ribbons / Ridges) ─────────────────── */

export function AreaLine3D({
  type,
  data,
  series,
  height,
  showGrid,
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
  const vbH = Math.max(250, Math.round(height * 1.15));
  const BZ = 8;
  const maxZ = 98;
  const isArea = type === "area";

  const rawMax = useMemo(() => computeSeriesMax(data, series, false), [data, series]);

  const scale = useMemo(() => computeNiceScale(rawMax, 4), [rawMax]);
  const n = Math.max(2, data.length);
  const benchW = 280;
  const benchD = Math.max(110, series.length * 46 + 44);
  const bench: Plan = useMemo(
    () => ({ x: 0, y: 0, w: benchW, d: benchD, r: 7 }),
    [benchW, benchD],
  );

  const proj = useMemo(() => {
    const pts: Point3[] = [
      ...boxCorners(bench, -4, BZ + maxZ + 12),
      [-28, bench.d, BZ + maxZ],
      [-24, bench.d + 16, 0],
      [bench.w + 8, bench.d + 16, 0],
    ];
    return fitProjection(pts, vbW, vbH, { pad: 12, headroom: 14, azimuth, elevation });
  }, [bench, vbW, vbH, azimuth, elevation]);

  const innerX0 = 22;
  const innerX1 = benchW - 22;
  const getX = (i: number) => innerX0 + (i / (n - 1)) * (innerX1 - innerX0);
  const getZ = (v: number) => BZ + (scale.max > 0 ? Math.max(0, v / scale.max) * maxZ : 0);

  const innerY0 = 24;
  const laneStep = (benchD - 48) / Math.max(1, series.length);
  const ribbonThick = isArea ? Math.min(18, laneStep * 0.42) : Math.min(10, laneStep * 0.28);

  const activePoint = hoveredIndex !== null ? data[hoveredIndex] : null;
  const tooltipRows = useMemo(
    () => buildTooltipRows(activePoint, series, valueFormatter),
    [activePoint, series, valueFormatter],
  );

  const hoveredAnchor = useMemo(() => {
    if (hoveredIndex === null) return { xPct: 50, yPct: 6 };
    const x = innerX0 + (hoveredIndex / (n - 1)) * (innerX1 - innerX0);
    const [sx] = iso([x, benchD / 2, BZ + maxZ * 0.7], proj);
    return { xPct: (sx / vbW) * 100, yPct: 5 };
  }, [hoveredIndex, innerX0, innerX1, n, benchD, maxZ, proj, vbW]);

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
      />

      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-full overflow-visible">
        {showBench && <IsoBenchBase bench={bench} bz={BZ} proj={proj} />}

        {/* Back grid */}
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
            wallInset={10}
            xExtend={6}
          />
        )}

        {/* Series 3D Ribbons (back-to-front by Y lane) */}
        {series.map((s, sIdx) => {
          const yBack = innerY0 + laneStep * sIdx + (laneStep - ribbonThick) / 2;
          const yFront = yBack + ribbonThick;
          const mat = isoMaterialStyles(s.color);
          const palette = getChartPalette(s.color);

          const topBackPts: Flat[] = data.map((d, i) =>
            iso([getX(i), yBack, getZ(Math.max(0, Number(d[s.key]) || 0))], proj),
          );
          const topFrontPts: Flat[] = data.map((d, i) =>
            iso([getX(i), yFront, getZ(Math.max(0, Number(d[s.key]) || 0))], proj),
          );
          const baseFrontPts: Flat[] = data.map((_, i) => iso([getX(i), yFront, BZ], proj));
          const endWallPts: Flat[] = [
            topBackPts[topBackPts.length - 1]!,
            topFrontPts[topFrontPts.length - 1]!,
            baseFrontPts[baseFrontPts.length - 1]!,
            iso([getX(data.length - 1), yBack, BZ], proj),
          ];

          const frontWallD = pathOf([...topFrontPts, ...[...baseFrontPts].reverse()], true);
          const topRibbonSegments = data.slice(0, -1).map((_, i) =>
            pathOf([topBackPts[i]!, topBackPts[i + 1]!, topFrontPts[i + 1]!, topFrontPts[i]!], true),
          );

          return (
            <g key={s.key}>
              {/* Translucent vertical area wall */}
              {isArea && (
                <>
                  <path
                    d={frontWallD}
                    fill={mat.shades[2]}
                    fillOpacity={0.78}
                    stroke={mat.edge}
                    strokeWidth={0.75}
                    strokeLinejoin="round"
                  />
                  <path
                    d={pathOf(endWallPts, true)}
                    fill={mat.shades[0]}
                    fillOpacity={0.86}
                    stroke={mat.edge}
                    strokeWidth={0.75}
                    strokeLinejoin="round"
                  />
                </>
              )}

              {/* Top 3D ribbon face */}
              {topRibbonSegments.map((dSeg, i) => (
                <path
                  key={i}
                  d={dSeg}
                  fill={mat.top}
                  fillOpacity={isArea ? 0.96 : 0.92}
                  stroke={mat.edge}
                  strokeWidth={0.7}
                  strokeLinejoin="round"
                />
              ))}

              {/* Crisp illuminated top ridge stroke */}
              <path
                d={pathOf(topFrontPts)}
                fill="none"
                stroke={palette.stroke}
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Interactive data vertices */}
              {data.map((d, i) => {
                const pt = topFrontPts[i]!;
                const isHovered = hoveredIndex === i;
                return (
                  <g
                    key={i}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIndex(i)}
                    onClick={() => onDataPointClick?.(d, i)}
                  >
                    {isHovered && (
                      <>
                        <path
                          d={segment(
                            [getX(i), yFront, BZ],
                            [getX(i), yFront, getZ(Math.max(0, Number(d[s.key]) || 0))],
                            proj,
                          )}
                          stroke={palette.stroke}
                          strokeWidth={1.2}
                          strokeDasharray="2 2"
                        />
                        <circle cx={pt[0]} cy={pt[1]} r={7} fill={palette.base} fillOpacity={0.22} />
                      </>
                    )}
                    <circle
                      cx={pt[0]}
                      cy={pt[1]}
                      r={isHovered ? 4 : 2.6}
                      className="fill-surface"
                      stroke={palette.stroke}
                      strokeWidth={1.8}
                    />
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* Front X-Axis Labels */}
        <IsoFrontXLabels
          data={data}
          getX={getX}
          benchD={bench.d}
          proj={proj}
          hoveredIndex={hoveredIndex}
          setHoveredIndex={setHoveredIndex}
          onDataPointClick={onDataPointClick}
          maxChars={13}
        />
      </svg>
    </div>
  );
}

/* ── Composed 3D (Isometric Columns + Floating 3D Target Ribbon) ──────────── */

export function Composed3D({
  data,
  series,
  height,
  showGrid,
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
  const { barSeries, lineSeries } = useMemo(() => splitComposedSeries(series), [series]);

  const vbW = 560;
  const vbH = Math.max(250, Math.round(height * 1.15));
  const BZ = 8;
  const maxZ = 102;
  const n = Math.max(2, data.length);

  const rawMax = useMemo(() => computeSeriesMax(data, series, false), [data, series]);

  const scale = useMemo(() => computeNiceScale(rawMax, 4), [rawMax]);
  const benchW = Math.max(260, Math.min(400, n * 54 + 48));
  const benchD = 112;
  const bench: Plan = useMemo(() => ({ x: 0, y: 0, w: benchW, d: benchD, r: 7 }), [benchW]);

  const proj = useMemo(() => {
    const pts: Point3[] = [
      ...boxCorners(bench, -4, BZ + maxZ + 14),
      [-28, bench.d, BZ + maxZ],
      [-24, bench.d + 16, 0],
      [bench.w + 8, bench.d + 16, 0],
    ];
    return fitProjection(pts, vbW, vbH, { pad: 12, headroom: 14, azimuth, elevation });
  }, [bench, vbW, vbH, azimuth, elevation]);

  const innerX0 = 24;
  const innerX1 = benchW - 24;
  const slotX = (innerX1 - innerX0) / n;
  const getCenterX = (i: number) => innerX0 + slotX * i + slotX / 2;
  const getZ = (v: number) => BZ + (scale.max > 0 ? Math.max(0, v / scale.max) * maxZ : 0);

  const activePoint = hoveredIndex !== null ? data[hoveredIndex] : null;
  const tooltipRows = useMemo(
    () => buildTooltipRows(activePoint, series, valueFormatter),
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
        yPct={4}
      />

      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-full overflow-visible">
        {showBench && <IsoBenchBase bench={bench} bz={BZ} proj={proj} />}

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
            wallInset={10}
            xExtend={8}
          />
        )}

        {/* Back lane: 3D columns */}
        {data.map((d, i) => {
          const cx = getCenterX(i);
          const cy = 42;
          const bw = Math.min(24, slotX * 0.54);
          const isHovered = hoveredIndex === i;
          const dimmed = hoveredIndex !== null && !isHovered;

          return barSeries.map((s) => {
            const val = Math.max(0, Number(d[s.key]) || 0);
            const h = Math.max(val > 0 ? 3 : 0, getZ(val) - BZ);
            if (h <= 0.1) return null;
            const paths =
              barShape === "cylinder"
                ? cylinder(cx, cy, bw / 2, BZ, h, proj, 26, 0.7)
                : slabOf({ x: cx - bw / 2, y: cy - bw / 2, w: bw, d: bw, r: 2.2 }, BZ, h, proj, 6, 0.7);
            return (
              <ColoredIsoSolid
                key={`${i}-${s.key}`}
                paths={paths}
                color={s.color}
                highlighted={isHovered}
                dimmed={dimmed}
                liftPx={isHovered ? 4 : 0}
                ariaLabel={`${d.label} — ${s.label}: ${valueFormatter(val)}`}
                onMouseEnter={() => setHoveredIndex(i)}
                onClick={() => onDataPointClick?.(d, i)}
              />
            );
          });
        })}

        {/* Front lane: Floating 3D trend ribbon closely aligned to columns */}
        {lineSeries.map((s) => {
          const yBack = 64;
          const yFront = 74;
          const mat = isoMaterialStyles(s.color);
          const palette = getChartPalette(s.color);
          const backPts = data.map((d, i) =>
            iso([getCenterX(i), yBack, getZ(Math.max(0, Number(d[s.key]) || 0))], proj),
          );
          const frontPts = data.map((d, i) =>
            iso([getCenterX(i), yFront, getZ(Math.max(0, Number(d[s.key]) || 0))], proj),
          );

          return (
            <g key={s.key}>
              {data.slice(0, -1).map((_, i) => (
                <path
                  key={i}
                  d={pathOf([backPts[i]!, backPts[i + 1]!, frontPts[i + 1]!, frontPts[i]!], true)}
                  fill={mat.top}
                  fillOpacity={0.92}
                  stroke={mat.edge}
                  strokeWidth={0.75}
                />
              ))}
              <path
                d={pathOf(frontPts)}
                fill="none"
                stroke={palette.stroke}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {frontPts.map((pt, i) => (
                <circle
                  key={i}
                  cx={pt[0]}
                  cy={pt[1]}
                  r={hoveredIndex === i ? 4.5 : 3}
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

        <IsoFrontXLabels
          data={data}
          getX={getCenterX}
          benchD={bench.d}
          proj={proj}
          hoveredIndex={hoveredIndex}
          setHoveredIndex={setHoveredIndex}
          onDataPointClick={onDataPointClick}
          maxChars={13}
        />
      </svg>
    </div>
  );
}
