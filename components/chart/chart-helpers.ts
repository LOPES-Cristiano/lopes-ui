"use client";

import type React from "react";
import { useEffect, useState } from "react";
import type { ChartTooltipRow } from "./ChartTooltip";
import { DEFAULT_CHART_COLORS } from "./palette";
import type {
  ChartBarShape,
  ChartColor,
  ChartCurve,
  ChartDataPoint,
  ChartType,
  ResolvedChartSeries,
} from "./types";

export interface Chart2DRendererProps {
  uid: string;
  type: ChartType;
  data: ChartDataPoint[];
  series: ResolvedChartSeries[];
  valueKey: string;
  height: number;
  showGrid: boolean;
  showLegend: boolean;
  showValues: boolean;
  stacked: boolean;
  curve: ChartCurve;
  maxReference: number;
  valueFormatter: (v: number) => string;
  axisFormatter: (v: number) => string;
  centerLabel?: string;
  centerSublabel?: string;
  hoveredIndex: number | null;
  setHoveredIndex: (idx: number | null) => void;
  onDataPointClick?: (point: ChartDataPoint, index: number) => void;
}

export interface Chart3DRendererProps {
  uid: string;
  type: ChartType;
  data: ChartDataPoint[];
  series: ResolvedChartSeries[];
  valueKey: string;
  height: number;
  showGrid: boolean;
  showLegend: boolean;
  showValues: boolean;
  stacked: boolean;
  barShape: ChartBarShape;
  showBench: boolean;
  azimuth: number;
  elevation: number;
  maxReference: number;
  valueFormatter: (v: number) => string;
  axisFormatter: (v: number) => string;
  centerLabel?: string;
  centerSublabel?: string;
  hoveredIndex: number | null;
  setHoveredIndex: (idx: number | null) => void;
  onDataPointClick?: (point: ChartDataPoint, index: number) => void;
}

export function useContainerWidth(
  ref: React.RefObject<HTMLDivElement | null>,
  fallback = 560,
): number {
  const [width, setWidth] = useState(fallback);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const next = Math.round(el.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);

  return width;
}

export function computeSeriesMax(
  data: ChartDataPoint[],
  series: ResolvedChartSeries[],
  stacked = false,
): number {
  let max = 0;
  for (const d of data) {
    if (stacked) {
      const sum = series.reduce((acc, s) => acc + Math.max(0, Number(d[s.key]) || 0), 0);
      if (sum > max) max = sum;
    } else {
      for (const s of series) {
        const v = Math.max(0, Number(d[s.key]) || 0);
        if (v > max) max = v;
      }
    }
  }
  return max;
}

export function buildTooltipRows(
  activePoint: ChartDataPoint | null | undefined,
  series: ResolvedChartSeries[],
  valueFormatter: (v: number) => string,
  useSinglePointColor = false,
): ChartTooltipRow[] {
  if (!activePoint) return [];
  return series.map((s) => ({
    key: s.key,
    label: s.label,
    value: valueFormatter(Number(activePoint[s.key]) || 0),
    color:
      (useSinglePointColor && series.length === 1
        ? (activePoint.color as ChartColor)
        : undefined) ?? s.color,
  }));
}

export function resolveItemColor(item: ChartDataPoint, index: number): ChartColor {
  return (item.color as ChartColor) || DEFAULT_CHART_COLORS[index % DEFAULT_CHART_COLORS.length]!;
}

export function truncateLabel(label: string, maxLen: number, sliceLen = maxLen - 2): string {
  return label.length > maxLen ? `${label.slice(0, sliceLen)}…` : label;
}

export function splitComposedSeries(series: ResolvedChartSeries[]): {
  barSeries: ResolvedChartSeries[];
  lineSeries: ResolvedChartSeries[];
} {
  const barSeries = series.filter(
    (s, idx) => (s.renderAs ?? (idx === 0 ? "bar" : "line")) === "bar",
  );
  const lineSeries = series.filter(
    (s, idx) => (s.renderAs ?? (idx === 0 ? "bar" : "line")) !== "bar",
  );
  return { barSeries, lineSeries };
}
