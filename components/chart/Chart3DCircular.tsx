"use client";

import React, { useMemo } from "react";
import {
  boxCorners,
  depthOf,
  extrude,
  fitProjection,
  type Plan,
} from "../isometric/iso-kit";
import { ChartSliceLegend, type ChartSliceLegendItem } from "./ChartSliceLegend";
import { buildWedgeRing, ColoredIsoSolid, IsoBenchBase } from "./Chart3DPrimitives";
import { resolveItemColor, type Chart3DRendererProps } from "./chart-helpers";
import { getChartPalette } from "./palette";

/* ── Donut & Pie 3D (True 3D Extruded Annular/Pie Wedges with Explode) ────── */

export function Circular3D({
  data,
  valueKey,
  height,
  showLegend,
  showBench,
  azimuth,
  elevation,
  valueFormatter,
  centerLabel,
  centerSublabel,
  hoveredIndex,
  setHoveredIndex,
  onDataPointClick,
  isPie,
}: Chart3DRendererProps & { isPie: boolean }) {
  const total = useMemo(
    () => data.reduce((acc, d) => acc + Math.max(0, Number(d[valueKey]) || 0), 0),
    [data, valueKey],
  );

  const vbW = 340;
  const vbH = 240;
  const BZ = 6;
  const outerR = 76;
  const innerR = isPie ? 0 : 42;
  const thickness = 24;
  const bench: Plan = useMemo(() => ({ x: -94, y: -94, w: 188, d: 188, r: 14 }), []);

  const proj = useMemo(() => {
    const pts = boxCorners(bench, -6, BZ + thickness + 16);
    return fitProjection(pts, vbW, vbH, {
      pad: 14,
      headroom: 8,
      azimuth,
      elevation: Math.max(30, elevation + 6),
    });
  }, [bench, azimuth, elevation]);

  const padAngle = data.length > 1 ? 0.032 : 0;

  const slices = useMemo(() => {
    const result = [];
    let cursor = -Math.PI / 2;
    for (let i = 0; i < data.length; i++) {
      const d = data[i]!;
      const val = Math.max(0, Number(d[valueKey]) || 0);
      const pct = total > 0 ? val / total : 0;
      const sweep = pct * Math.PI * 2;
      const start = cursor + padAngle / 2;
      const end = Math.max(start + 0.01, cursor + sweep - padAngle / 2);
      const mid = cursor + sweep / 2;
      cursor += sweep;
      const color = resolveItemColor(d, i);
      const isHovered = hoveredIndex === i;
      const explode = isHovered ? 8 : 0;
      const zOffset = isHovered ? 6 : 0;
      const ox = Math.cos(mid) * explode;
      const oy = Math.sin(mid) * explode;
      const ring = buildWedgeRing(ox, oy, outerR, innerR, start, end, 24);
      const paths = extrude(ring, BZ + zOffset, thickness, proj, { convex: false });
      const midR = (outerR + innerR) / 2;
      const depth = depthOf([ox + Math.cos(mid) * midR, oy + Math.sin(mid) * midR, BZ + zOffset], proj);

      result.push({
        idx: i,
        item: d,
        label: d.label,
        val,
        pct,
        color,
        palette: getChartPalette(color),
        paths,
        depth,
      });
    }
    return result;
  }, [data, valueKey, total, padAngle, hoveredIndex, innerR, proj]);

  const sortedSlices = useMemo(() => [...slices].sort((a, b) => a.depth - b.depth), [slices]);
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
    <div className="flex flex-col @md:flex-row items-center justify-center gap-5 py-1 tabular-nums">
      <div
        className="isx lopes-chart-3d relative flex flex-col items-center justify-center shrink-0 w-full max-w-[320px]"
        style={{ height: Math.max(210, Math.min(height + 16, 260)) }}
        onMouseLeave={() => setHoveredIndex(null)}
      >
        <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-full overflow-visible">
          {showBench && <IsoBenchBase bench={bench} bz={BZ} proj={proj} />}

          {sortedSlices.map((s) => {
            const isHovered = hoveredIndex === s.idx;
            const dimmed = hoveredIndex !== null && !isHovered;
            return (
              <ColoredIsoSolid
                key={s.label + s.idx}
                paths={s.paths}
                color={s.color}
                highlighted={isHovered}
                dimmed={dimmed}
                ariaLabel={`${s.label}: ${valueFormatter(s.val)} (${Math.round(s.pct * 100)}%)`}
                onMouseEnter={() => setHoveredIndex(s.idx)}
                onClick={() => onDataPointClick?.(s.item, s.idx)}
              />
            );
          })}
        </svg>

        {/* Crisp readout pill below/over 3D circular chart */}
        <div className="pointer-events-none -mt-3 rounded-full border border-border/80 bg-surface/95 backdrop-blur-sm px-3.5 py-1 shadow-xs text-center">
          <span className="font-mono text-xs font-bold text-foreground">
            {activeSlice
              ? valueFormatter(activeSlice.val)
              : (centerLabel ?? valueFormatter(total))}
          </span>
          <span className="mx-1.5 text-border">·</span>
          <span className="text-[11px] font-medium text-muted-foreground">
            {activeSlice
              ? `${activeSlice.label} (${Math.round(activeSlice.pct * 100)}%)`
              : (centerSublabel ?? "Total")}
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
          showProgressBar
        />
      )}
    </div>
  );
}

/* ── Radial 3D (Concentric Isometric 3D Arc Rings) ────────────────────────── */

export function Radial3D({
  data,
  valueKey,
  height,
  showLegend,
  showBench,
  azimuth,
  elevation,
  maxReference,
  valueFormatter,
  centerLabel,
  centerSublabel,
  hoveredIndex,
  setHoveredIndex,
  onDataPointClick,
}: Chart3DRendererProps) {
  const items = useMemo(() => data.slice(0, 5), [data]);
  const vbW = 340;
  const vbH = 240;
  const BZ = 6;
  const bench: Plan = useMemo(() => ({ x: -94, y: -94, w: 188, d: 188, r: 14 }), []);

  const proj = useMemo(() => {
    const pts = boxCorners(bench, -6, BZ + 26);
    return fitProjection(pts, vbW, vbH, {
      pad: 14,
      headroom: 8,
      azimuth,
      elevation: Math.max(30, elevation + 6),
    });
  }, [bench, azimuth, elevation]);

  const ringWidth = 10;
  const ringGap = 14;

  const rings = useMemo(() => {
    return items.map((d, idx) => {
      const outerR = 78 - idx * ringGap;
      const innerR = Math.max(16, outerR - ringWidth);
      const val = Math.max(0, Number(d[valueKey]) || 0);
      const pct = Math.max(0.02, Math.min(0.98, val / Math.max(1, maxReference)));
      const color = resolveItemColor(d, idx);
      const start = -Math.PI / 2;
      const end = start + pct * Math.PI * 2;
      const trackRing = buildWedgeRing(0, 0, outerR, innerR, 0, Math.PI * 1.98, 28);
      const valueRing = buildWedgeRing(0, 0, outerR, innerR, start, end, 28);
      return {
        idx,
        item: d,
        val,
        pct,
        color,
        palette: getChartPalette(color),
        track: extrude(trackRing, BZ, 4, proj, { convex: false }),
        solid: extrude(valueRing, BZ + 4, 10 + (hoveredIndex === idx ? 4 : 0), proj, { convex: false }),
      };
    });
  }, [items, valueKey, maxReference, proj, hoveredIndex]);

  const legendItems: ChartSliceLegendItem[] = useMemo(
    () =>
      rings.map((r) => ({
        idx: r.idx,
        item: r.item,
        label: r.item.label,
        val: r.val,
        pctInt: Math.round(r.pct * 100),
        pctRatio: r.pct,
        palette: r.palette,
      })),
    [rings],
  );

  const avg = useMemo(() => {
    if (items.length === 0) return 0;
    return Math.round(items.reduce((a, d) => a + (Number(d[valueKey]) || 0), 0) / items.length);
  }, [items, valueKey]);
  const active = hoveredIndex !== null ? rings[hoveredIndex] : null;

  return (
    <div className="flex flex-col @md:flex-row items-center justify-center gap-5 py-1 tabular-nums">
      <div
        className="isx lopes-chart-3d relative flex flex-col items-center justify-center shrink-0 w-full max-w-[320px]"
        style={{ height: Math.max(210, Math.min(height + 16, 260)) }}
        onMouseLeave={() => setHoveredIndex(null)}
      >
        <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-full overflow-visible">
          {showBench && <IsoBenchBase bench={bench} bz={BZ} proj={proj} />}

          {rings.map((r) => (
            <g key={`track-${r.idx}`} data-c="mid" opacity={0.45} className="pointer-events-none">
              <path className="isx-fill" d={r.track.fill} />
              <path className="isx-top" d={r.track.top} />
            </g>
          ))}

          {rings.map((r) => {
            const isHovered = hoveredIndex === r.idx;
            const dimmed = hoveredIndex !== null && !isHovered;
            return (
              <ColoredIsoSolid
                key={`val-${r.idx}`}
                paths={r.solid}
                color={r.color}
                highlighted={isHovered}
                dimmed={dimmed}
                ariaLabel={`${r.item.label}: ${valueFormatter(r.val)}`}
                onMouseEnter={() => setHoveredIndex(r.idx)}
                onClick={() => onDataPointClick?.(r.item, r.idx)}
              />
            );
          })}
        </svg>

        <div className="pointer-events-none -mt-3 rounded-full border border-border/80 bg-surface/95 backdrop-blur-sm px-3.5 py-1 shadow-xs text-center">
          <span className="font-mono text-xs font-bold text-foreground">
            {active ? valueFormatter(active.val) : (centerLabel ?? valueFormatter(avg))}
          </span>
          <span className="mx-1.5 text-border">·</span>
          <span className="text-[11px] font-medium text-muted-foreground">
            {active ? active.item.label : (centerSublabel ?? "Média")}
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
        />
      )}
    </div>
  );
}
