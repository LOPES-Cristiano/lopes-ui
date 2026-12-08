"use client";

import React from "react";
import {
  AlignCenterHorizontal,
  AlignEndHorizontal,
  AlignStartHorizontal,
  Copy,
  Group,
  Trash2,
  Ungroup,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { deepClone, type AlignMode } from "../canvas-actions";
import type { UICanvasConfig } from "../types";
import type { InteractionSession } from "./constants";

export interface MultiSelectOverlayProps {
  config: UICanvasConfig;
  selectedIds: string[];
  selectionBounds: { minX: number; minY: number; width: number; height: number } | null;
  clientToCanvas: (clientX: number, clientY: number) => { x: number; y: number };
  sessionRef: React.MutableRefObject<InteractionSession | null>;
  handleAlign: (mode: AlignMode, forceArtboard?: boolean) => void;
  handleAutoArrange: (direction: "row" | "column", gap: number, equalizeSize?: boolean) => void;
  handleGroup: () => void;
  handleUngroup: () => void;
  handleDuplicateSelected: () => void;
  handleDeleteSelected: () => void;
}

export default function MultiSelectOverlay({
  config,
  selectedIds,
  selectionBounds,
  clientToCanvas,
  sessionRef,
  handleAlign,
  handleAutoArrange,
  handleGroup,
  handleUngroup,
  handleDuplicateSelected,
  handleDeleteSelected,
}: MultiSelectOverlayProps) {
  return (
    <>
    {selectedIds.length >= 2 && selectionBounds && (
      <div
        style={{
          left: selectionBounds.minX,
          top: selectionBounds.minY,
          width: selectionBounds.width,
          height: selectionBounds.height,
        }}
        className="absolute z-[950] border-2 border-dashed border-sky-500 bg-sky-500/[0.03] pointer-events-none"
      >
        {/* Floating Dark Quick-Action Toolbar Above Group */}
        <div
          onMouseDown={(e) => e.stopPropagation()}
          className="dark pointer-events-auto absolute -top-10 left-0 flex items-center gap-1 rounded-[var(--radius-card)] bg-surface text-foreground px-2.5 py-1 shadow-[var(--shadow-floating)] border border-border whitespace-nowrap"
        >
          <span className="text-[10px] font-mono font-bold text-sky-400 pr-1">
            {selectedIds.length} itens · {selectionBounds.width}×{selectionBounds.height}
          </span>
          <button
            type="button"
            title="Alinhar Topo"
            onClick={() => handleAlign("top")}
            className="h-6 w-6 rounded-[var(--radius-control)] hover:bg-surface-hover flex items-center justify-center transition-colors duration-150 cursor-pointer"
          >
            <AlignStartHorizontal size={12} />
          </button>
          <button
            type="button"
            title="Centralizar Vertical"
            onClick={() => handleAlign("middle")}
            className="h-6 w-6 rounded-[var(--radius-control)] hover:bg-surface-hover flex items-center justify-center transition-colors duration-150 cursor-pointer"
          >
            <AlignCenterHorizontal size={12} />
          </button>
          <button
            type="button"
            title="Alinhar Base"
            onClick={() => handleAlign("bottom")}
            className="h-6 w-6 rounded-[var(--radius-control)] hover:bg-surface-hover flex items-center justify-center transition-colors duration-150 cursor-pointer"
          >
            <AlignEndHorizontal size={12} />
          </button>
          <button
            type="button"
            title="Auto-Organizar em Linha (Gap 16px)"
            onClick={() => handleAutoArrange("row", 16, false)}
            className="h-6 px-1.5 rounded-[var(--radius-control)] hover:bg-surface-hover text-[10px] font-semibold text-brand-soft-foreground transition-colors duration-150 cursor-pointer"
          >
            Auto-Linha
          </button>
          <div className="h-3.5 w-px bg-border mx-0.5" />
          <button
            type="button"
            title="Agrupar (Ctrl+G)"
            onClick={handleGroup}
            className="h-6 w-6 rounded-[var(--radius-control)] hover:bg-surface-hover flex items-center justify-center transition-colors duration-150 cursor-pointer"
          >
            <Group size={12} />
          </button>
          <button
            type="button"
            title="Desagrupar (Ctrl+Shift+G)"
            onClick={handleUngroup}
            className="h-6 w-6 rounded-[var(--radius-control)] hover:bg-surface-hover flex items-center justify-center transition-colors duration-150 cursor-pointer"
          >
            <Ungroup size={12} />
          </button>
          <button
            type="button"
            title="Duplicar Lote"
            onClick={handleDuplicateSelected}
            className="h-6 w-6 rounded-[var(--radius-control)] hover:bg-surface-hover flex items-center justify-center transition-colors duration-150 cursor-pointer"
          >
            <Copy size={12} />
          </button>
          <button
            type="button"
            title="Excluir Lote"
            onClick={handleDeleteSelected}
            className="h-6 w-6 rounded-[var(--radius-control)] hover:bg-danger-soft text-danger flex items-center justify-center transition-colors duration-150 cursor-pointer"
          >
            <Trash2 size={12} />
          </button>
        </div>

        {/* 4-Corner Proportional Group Resize Handles */}
        {(["nw", "ne", "sw", "se"] as const).map((corner) => {
          const posCls =
            corner === "nw"
              ? "-left-1.5 -top-1.5 cursor-nwse-resize"
              : corner === "ne"
                ? "-right-1.5 -top-1.5 cursor-nesw-resize"
                : corner === "sw"
                  ? "-left-1.5 -bottom-1.5 cursor-nesw-resize"
                  : "-right-1.5 -bottom-1.5 cursor-nwse-resize";
          return (
            <div
              key={corner}
              onMouseDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                const pt = clientToCanvas(e.clientX, e.clientY);
                sessionRef.current = {
                  kind: "group_resize",
                  resizeDir: corner,
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  startCanvasX: pt.x,
                  startCanvasY: pt.y,
                  targetIds: selectedIds,
                  initialElements: deepClone(config.elements),
                  initialBounds: {
                    minX: selectionBounds.minX,
                    minY: selectionBounds.minY,
                    width: selectionBounds.width,
                    height: selectionBounds.height,
                  },
                  hasMoved: false,
                };
              }}
              className={cn(
                "pointer-events-auto absolute h-3.5 w-3.5 rounded-full border-2 border-sky-600 bg-surface shadow-[var(--shadow-control)]",
                posCls,
              )}
            />
          );
        })}
      </div>
    )}
    </>
  );
}
