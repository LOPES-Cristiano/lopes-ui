"use client";

import React from "react";
import type { Chart2DRendererProps } from "./chart-helpers";
import { CartesianChart2D } from "./Chart2DCartesian";
import { CircularChart2D, RadialChart2D } from "./Chart2DCircular";
import { HorizontalBar2D } from "./Chart2DHorizontalBar";
import { FunnelChart2D, RadarChart2D } from "./Chart2DSpecialized";

export type { Chart2DRendererProps } from "./chart-helpers";

export function Chart2DRenderer(props: Chart2DRendererProps) {
  switch (props.type) {
    case "horizontal-bar":
      return <HorizontalBar2D {...props} />;
    case "donut":
    case "pie":
      return <CircularChart2D {...props} isPie={props.type === "pie"} />;
    case "radial":
      return <RadialChart2D {...props} />;
    case "radar":
      return <RadarChart2D {...props} />;
    case "funnel":
      return <FunnelChart2D {...props} />;
    case "bar":
    case "area":
    case "line":
    case "composed":
    default:
      return <CartesianChart2D {...props} />;
  }
}
