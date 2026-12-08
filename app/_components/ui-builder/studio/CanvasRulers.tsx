"use client";

import React from "react";
import { cn } from "@/utils/cn";
import type { UICanvasConfig } from "../types";
import { CANVAS_PAD, RULER_SIZE, type InteractionSession } from "./constants";

export interface RulerTick {
  pos: number;
  major: boolean;
  medium: boolean;
}

export interface CanvasXRulerProps {
  config: UICanvasConfig;
  zoom: number;
  xRulerTicks: RulerTick[];
  selectionBounds: { minX: number; minY: number; width: number; height: number } | null;
  mousePos: { x: number; y: number } | null;
  clientToCanvas: (clientX: number, clientY: number) => { x: number; y: number };
  setConfig: React.Dispatch<React.SetStateAction<UICanvasConfig>>;
  sessionRef: React.MutableRefObject<InteractionSession | null>;
}

export function CanvasXRuler({
  config,
  zoom,
  xRulerTicks,
  selectionBounds,
  mousePos,
  clientToCanvas,
  setConfig,
  sessionRef,
}: CanvasXRulerProps) {
  return (
    <div className="sticky top-0 z-30 flex h-6 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xs border-b border-zinc-200 dark:border-zinc-800 select-none">
      <div
        style={{ width: RULER_SIZE, height: RULER_SIZE }}
        className="sticky left-0 z-40 shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center font-mono text-[9px] font-bold text-zinc-500"
      >
        px
      </div>
      <div
        title="Arraste da régua superior para criar uma linha-guia horizontal ciano"
        onMouseDown={(e) => {
          if (e.button !== 0) return;
          e.stopPropagation();
          const pt = clientToCanvas(e.clientX, e.clientY);
          const newIdx = config.guides.y.length;
          setConfig((prev) => ({
            ...prev,
            guides: { ...prev.guides, y: [...prev.guides.y, Math.max(0, pt.y)] },
          }));
          sessionRef.current = {
            kind: "guide",
            guideAxis: "y",
            guideIndex: newIdx,
            startClientX: e.clientX,
            startClientY: e.clientY,
            startCanvasX: pt.x,
            startCanvasY: pt.y,
            initialElements: config.elements,
            hasMoved: true,
          };
        }}
        style={{ width: (config.width + CANVAS_PAD * 2) * zoom }}
        className="relative h-full shrink-0 overflow-hidden cursor-row-resize"
      >
        {/* Selection Projection Band on X Ruler */}
        {selectionBounds && (
          <div
            style={{
              left: (CANVAS_PAD + selectionBounds.minX) * zoom,
              width: Math.max(2, selectionBounds.width * zoom),
            }}
            className="absolute inset-y-0 bg-sky-500/20 border-x border-sky-500 pointer-events-none"
          />
        )}
        {/* Tick Marks */}
        {xRulerTicks.map((t) => {
          const leftPx = (CANVAS_PAD + t.pos) * zoom;
          return (
            <div
              key={t.pos}
              style={{ left: leftPx }}
              className="absolute bottom-0 pointer-events-none"
            >
              <div
                className={cn(
                  "w-px bg-zinc-300 dark:bg-zinc-700",
                  t.major ? "h-3.5 bg-zinc-400 dark:bg-zinc-500" : t.medium ? "h-2" : "h-1",
                )}
              />
              {t.major && zoom >= 0.45 && (
                <span className="absolute -top-2.5 left-1 font-mono text-[9px] text-zinc-400">
                  {t.pos}
                </span>
              )}
            </div>
          );
        })}
        {/* Live Cursor Hairline on X Ruler */}
        {mousePos && (
          <div
            style={{ left: (CANVAS_PAD + mousePos.x) * zoom }}
            className="absolute inset-y-0 w-px bg-rose-500 pointer-events-none"
          />
        )}
      </div>
    </div>
  );
}

export interface CanvasYRulerProps {
  config: UICanvasConfig;
  effectiveHeight: number;
  zoom: number;
  yRulerTicks: RulerTick[];
  selectionBounds: { minX: number; minY: number; width: number; height: number } | null;
  mousePos: { x: number; y: number } | null;
  clientToCanvas: (clientX: number, clientY: number) => { x: number; y: number };
  setConfig: React.Dispatch<React.SetStateAction<UICanvasConfig>>;
  sessionRef: React.MutableRefObject<InteractionSession | null>;
}

export function CanvasYRuler({
  config,
  effectiveHeight,
  zoom,
  yRulerTicks,
  selectionBounds,
  mousePos,
  clientToCanvas,
  setConfig,
  sessionRef,
}: CanvasYRulerProps) {
  return (
    <div
      title="Arraste da régua lateral para criar uma linha-guia vertical ciano"
      onMouseDown={(e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        const pt = clientToCanvas(e.clientX, e.clientY);
        const newIdx = config.guides.x.length;
        setConfig((prev) => ({
          ...prev,
          guides: { ...prev.guides, x: [...prev.guides.x, Math.max(0, pt.x)] },
        }));
        sessionRef.current = {
          kind: "guide",
          guideAxis: "x",
          guideIndex: newIdx,
          startClientX: e.clientX,
          startClientY: e.clientY,
          startCanvasX: pt.x,
          startCanvasY: pt.y,
          initialElements: config.elements,
          hasMoved: true,
        };
      }}
      style={{
        width: RULER_SIZE,
        height: (effectiveHeight + CANVAS_PAD * 2) * zoom,
      }}
      className="sticky left-0 z-20 shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xs overflow-hidden select-none cursor-col-resize"
    >
      {/* Selection Projection Band on Y Ruler */}
      {selectionBounds && (
        <div
          style={{
            top: (CANVAS_PAD + selectionBounds.minY) * zoom,
            height: Math.max(2, selectionBounds.height * zoom),
          }}
          className="absolute inset-x-0 bg-sky-500/20 border-y border-sky-500 pointer-events-none"
        />
      )}
      {yRulerTicks.map((t) => {
        const topPx = (CANVAS_PAD + t.pos) * zoom;
        return (
          <div
            key={t.pos}
            style={{ top: topPx }}
            className="absolute right-0 pointer-events-none"
          >
            <div
              className={cn(
                "h-px bg-zinc-300 dark:bg-zinc-700",
                t.major ? "w-3.5 bg-zinc-400 dark:bg-zinc-500" : t.medium ? "w-2" : "w-1",
              )}
            />
            {t.major && zoom >= 0.45 && (
              <span className="absolute right-1.5 -top-3 font-mono text-[8px] text-zinc-400">
                {t.pos}
              </span>
            )}
          </div>
        );
      })}
      {/* Live Cursor Hairline on Y Ruler */}
      {mousePos && (
        <div
          style={{ top: (CANVAS_PAD + mousePos.y) * zoom }}
          className="absolute inset-x-0 h-px bg-rose-500 pointer-events-none"
        />
      )}
    </div>
  );
}
