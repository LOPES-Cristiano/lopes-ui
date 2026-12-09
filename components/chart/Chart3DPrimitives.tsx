"use client";

import React, { useMemo } from "react";
import { cn } from "../../utils/cn";
import {
  insetPlan,
  iso,
  planOutline,
  segment,
  slabOf,
  topTicks,
  type Plan,
  type Plane,
  type Projection,
  type SolidPaths,
} from "../isometric/iso-kit";
import { truncateLabel } from "./chart-helpers";
import type { NiceScale } from "./math";
import { isoMaterialStyles } from "./palette";
import type { ChartColor, ChartDataPoint } from "./types";

/* ── Shared Isometric Solid Renderer ──────────────────────────────────────── */

export function ColoredIsoSolid({
  paths,
  color,
  opacity = 1,
  highlighted = false,
  dimmed = false,
  liftPx = 0,
  className,
  onMouseEnter,
  onMouseLeave,
  onClick,
  ariaLabel,
}: {
  paths: SolidPaths;
  color: ChartColor;
  opacity?: number;
  highlighted?: boolean;
  dimmed?: boolean;
  liftPx?: number;
  className?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onClick?: () => void;
  ariaLabel?: string;
}) {
  const mat = isoMaterialStyles(color);
  return (
    <g
      className={cn(
        "lopes-iso-solid transition-[opacity,transform,filter] duration-200",
        onClick && "cursor-pointer",
        highlighted && "brightness-110",
        className,
      )}
      style={{
        opacity: dimmed ? opacity * 0.42 : opacity,
        transform: liftPx !== 0 ? `translateY(${-liftPx}px)` : undefined,
      }}
      role={ariaLabel ? "button" : undefined}
      tabIndex={ariaLabel ? 0 : undefined}
      aria-label={ariaLabel}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onFocus={onMouseEnter}
      onBlur={onMouseLeave}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <path d={paths.fill} fill={mat.paper} stroke="none" />
      {paths.shades.map((d, i) =>
        d ? <path key={i} d={d} fill={mat.shades[i]} stroke="none" /> : null,
      )}
      <path d={paths.top} fill={mat.top} stroke="none" />
      {paths.crease && (
        <path
          d={paths.crease}
          fill="none"
          stroke={mat.crease}
          strokeWidth={0.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {paths.bevel && (
        <path
          d={paths.bevel}
          fill="none"
          stroke={mat.crease}
          strokeWidth={0.65}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <path
        d={paths.outline}
        fill="none"
        stroke={mat.edge}
        strokeWidth={highlighted ? 1.15 : 0.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

/* ── Isometric Bench Base ─────────────────────────────────────────────────── */

export function IsoBenchBase({
  bench,
  bz,
  proj,
}: {
  bench: Plan;
  bz: number;
  proj: Projection;
}) {
  const art = useMemo(() => {
    const halo = slabOf(bench, -4, 4, proj, 6).fill;
    const slab = slabOf(bench, 0, bz, proj, 8, 0.9);
    const groove = planOutline(insetPlan(bench, 4), bz, proj, 8);
    const ticks = topTicks(
      bench.x + 16,
      bench.x + bench.w - 16,
      12,
      4,
      bench.y + bench.d - 7,
      bz,
      [2, 4],
      proj,
      "x",
    );
    return { halo, slab, groove, ticks };
  }, [bench, bz, proj]);

  return (
    <g className="lopes-iso-bench pointer-events-none" aria-hidden="true">
      <path className="isx-halo" d={art.halo} />
      <g data-c="base">
        <path className="isx-fill" d={art.slab.fill} />
        {art.slab.shades.map((d, i) =>
          d ? <path key={i} className={`isx-s${i}`} d={d} /> : null,
        )}
        <path className="isx-top" d={art.slab.top} />
        <path className="isx-ln isx-crease" d={art.slab.crease} />
        {art.slab.bevel && <path className="isx-ln isx-bevel" d={art.slab.bevel} />}
        <path className="isx-ln isx-edge" d={art.slab.outline} />
      </g>
      <path className="isx-ln isx-faint" d={art.groove} />
      <path className="isx-ln isx-faint" d={art.ticks.minor} />
      <path className="isx-ln isx-mid" d={art.ticks.major} />
    </g>
  );
}

/* ── Shared 3D Back-Wall Grid & Y Ticks ───────────────────────────────────── */

export function IsoBackWallGrid({
  scale,
  bz,
  maxZ,
  innerX0,
  innerX1,
  benchD,
  proj,
  axisFormatter,
  wallInset = 10,
  xExtend = 8,
  children,
}: {
  scale: NiceScale;
  bz: number;
  maxZ: number;
  innerX0: number;
  innerX1: number;
  benchD: number;
  proj: Projection;
  axisFormatter: (v: number) => string;
  wallInset?: number;
  xExtend?: number;
  children?: React.ReactNode;
}) {
  return (
    <g className="pointer-events-none" aria-hidden="true">
      {scale.ticks.map((tick) => {
        const z = bz + (tick / scale.max) * maxZ;
        const backX = segment([innerX0 - xExtend, wallInset, z], [innerX1 + xExtend, wallInset, z], proj);
        const backY = segment([wallInset, wallInset, z], [wallInset, benchD - 6, z], proj);
        const [lx, ly] = iso([0, benchD, z], proj);
        return (
          <g key={tick}>
            <path
              d={backX}
              className="stroke-border/75"
              strokeWidth={0.85}
              strokeDasharray={tick === 0 ? undefined : "3 3"}
              fill="none"
            />
            <path
              d={backY}
              className="stroke-border/55"
              strokeWidth={0.85}
              strokeDasharray={tick === 0 ? undefined : "3 3"}
              fill="none"
            />
            <text
              x={lx - 12}
              y={ly}
              textAnchor="end"
              dominantBaseline="central"
              className="fill-muted-foreground font-mono text-[10px]"
            >
              {axisFormatter(tick)}
            </text>
          </g>
        );
      })}
      {children}
    </g>
  );
}

/* ── Shared 3D Front X-Axis Labels ────────────────────────────────────────── */

export function IsoFrontXLabels({
  data,
  getX,
  benchD,
  proj,
  hoveredIndex,
  setHoveredIndex,
  onDataPointClick,
  maxChars = 13,
  strokeOnHover = false,
  minEndGapRatio = 0.5,
}: {
  data: ChartDataPoint[];
  getX: (i: number) => number;
  benchD: number;
  proj: Projection;
  hoveredIndex: number | null;
  setHoveredIndex: (idx: number | null) => void;
  onDataPointClick?: (point: ChartDataPoint, index: number) => void;
  maxChars?: number;
  strokeOnHover?: boolean;
  minEndGapRatio?: number;
}) {
  const step = data.length <= 7 ? 1 : Math.ceil(data.length / 5);
  const minEndGap =
    minEndGapRatio >= 0.65
      ? Math.max(2, Math.ceil(step * minEndGapRatio))
      : Math.max(1, Math.floor(step * minEndGapRatio));

  return (
    <>
      {data.map((d, i) => {
        const isEdge = i === 0 || i === data.length - 1;
        const isStep = i % step === 0 && data.length - 1 - i >= minEndGap;
        const isHovered = hoveredIndex === i;
        const visible = data.length <= 7 || isEdge || isStep || isHovered;
        if (!visible) return null;
        const [lx, ly] = iso([getX(i), benchD + 10, 0], proj);
        return (
          <text
            key={d.label + i}
            x={lx - 4}
            y={ly + 4}
            textAnchor="end"
            dominantBaseline="central"
            style={strokeOnHover && isHovered ? { paintOrder: "stroke" } : undefined}
            stroke={strokeOnHover && isHovered ? "var(--surface, #ffffff)" : undefined}
            strokeWidth={strokeOnHover && isHovered ? 3.5 : undefined}
            className={cn(
              "text-[10.5px] cursor-pointer transition-colors",
              isHovered ? "fill-foreground font-semibold" : "fill-muted-foreground font-medium",
            )}
            onMouseEnter={() => setHoveredIndex(i)}
            onClick={() => onDataPointClick?.(d, i)}
          >
            {truncateLabel(d.label, maxChars, maxChars - 2)}
          </text>
        );
      })}
    </>
  );
}

/* ── 3D Annular / Pie Wedge Geometry Helper ───────────────────────────────── */

export function buildWedgeRing(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number,
  arcSteps = 22,
): Plane[] {
  const sweep = endAngle - startAngle;
  const steps = Math.max(4, Math.round((sweep / (Math.PI * 2)) * arcSteps * 2));
  const ring: Plane[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = startAngle + (i / steps) * sweep;
    ring.push([cx + outerR * Math.cos(a), cy + outerR * Math.sin(a)]);
  }
  if (innerR > 1) {
    for (let i = steps; i >= 0; i--) {
      const a = startAngle + (i / steps) * sweep;
      ring.push([cx + innerR * Math.cos(a), cy + innerR * Math.sin(a)]);
    }
  } else {
    ring.push([cx, cy]);
  }
  return ring;
}
