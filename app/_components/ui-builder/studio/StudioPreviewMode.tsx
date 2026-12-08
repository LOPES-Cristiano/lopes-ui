"use client";

import React from "react";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import { cn } from "@/utils/cn";
import ElementRenderer from "../ElementRenderer";
import type { UICanvasConfig } from "../types";
import { ZOOM_STEPS } from "./constants";

export interface StudioPreviewModeProps {
  config: UICanvasConfig;
  effectiveHeight: number;
  zoom: number;
  artboardBgCls: string;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
}

export default function StudioPreviewMode({
  config,
  effectiveHeight,
  zoom,
  artboardBgCls,
  setZoom,
}: StudioPreviewModeProps) {
  return (
    <div className="flex-1 min-h-0 flex flex-col bg-surface-muted overflow-hidden">
      {/* Preview Sub-Toolbar */}
      <div className="min-h-10 py-1.5 sm:py-0 shrink-0 border-b border-border bg-surface px-3 sm:px-4 flex flex-wrap items-center justify-between gap-2 select-none">
        <div className="flex items-center gap-2 text-xs">
          <Badge
            label="Preview Interativo Ao Vivo"
            tone="success"
            size="xs"
            dot
            pulse
          />
          <span className="hidden sm:inline text-muted-foreground">
            Todos os campos, abas, filtros, tabelas ordenáveis, modais e drawers respondem em tempo real.
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.25, Number((z - 0.1).toFixed(2))))}
            className="h-7 w-7 rounded-[var(--radius-control)] border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
          >
            <ZoomOut size={13} />
          </button>
          {ZOOM_STEPS.filter((s) => s >= 0.5 && s <= 1.5).map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => setZoom(step)}
              className={cn(
                "hidden md:inline-flex h-7 items-center rounded-[var(--radius-control)] px-2 font-mono text-[11px] transition-colors duration-150 cursor-pointer",
                Math.abs(zoom - step) < 0.03
                  ? "bg-brand text-brand-foreground font-bold"
                  : "border border-border text-muted-foreground hover:text-foreground hover:bg-surface-hover",
              )}
            >
              {Math.round(step * 100)}%
            </button>
          ))}
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.1).toFixed(2))))}
            className="h-7 w-7 rounded-[var(--radius-control)] border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
          >
            <ZoomIn size={13} />
          </button>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<RotateCcw size={12} />}
            onClick={() => setZoom(1)}
          >
            100%
          </Button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto p-3 sm:p-6 flex justify-center">
        <div
          style={{
            width: config.width * zoom,
            height: effectiveHeight * zoom,
          }}
          className="relative shrink-0"
        >
          <div
            style={{
              width: config.width,
              height: effectiveHeight,
              transform: `scale(${zoom})`,
              transformOrigin: "top left",
            }}
            className={cn(
              "relative rounded-[var(--radius-overlay)] shadow-[var(--shadow-overlay)] ring-1 ring-border overflow-hidden",
              artboardBgCls,
            )}
          >
            {config.elements.map((el, zIdx) => {
              if (el.hidden) return null;
              return (
                <div
                  key={el.id}
                  style={{
                    left: el.x,
                    top: el.y,
                    width: el.width,
                    height: el.height,
                    zIndex: 10 + zIdx,
                  }}
                  className="absolute"
                >
                  <ElementRenderer element={el} interactive />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
