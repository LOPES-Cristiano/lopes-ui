"use client";

import React from "react";
import type { Chart3DRendererProps } from "./chart-helpers";
import { Bar3D } from "./Chart3DBar";
import { Circular3D, Radial3D } from "./Chart3DCircular";
import { HorizontalBar3D } from "./Chart3DHorizontalBar";
import { AreaLine3D, Composed3D } from "./Chart3DRibbons";
import { Funnel3D, Radar3D } from "./Chart3DSpecialized";

export type { Chart3DRendererProps } from "./chart-helpers";

export function Chart3DRenderer(props: Chart3DRendererProps) {
  switch (props.type) {
    case "horizontal-bar":
      return <HorizontalBar3D {...props} />;
    case "area":
    case "line":
      return <AreaLine3D {...props} />;
    case "composed":
      return <Composed3D {...props} />;
    case "donut":
    case "pie":
      return <Circular3D {...props} isPie={props.type === "pie"} />;
    case "radial":
      return <Radial3D {...props} />;
    case "funnel":
      return <Funnel3D {...props} />;
    case "radar":
      return <Radar3D {...props} />;
    case "bar":
    default:
      return <Bar3D {...props} />;
  }
}
