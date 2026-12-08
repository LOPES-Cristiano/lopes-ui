"use client";

import React from "react";
import { Hand, MousePointer2 } from "lucide-react";
import type { UICanvasConfig, UIComponentType } from "../types";
import { getFriendlyTypeName } from "./constants";

export interface StudioStatusBarProps {
  isEasyMode: boolean;
  isDrawMode: boolean;
  drawToolType: UIComponentType | null;
  isPanMode: boolean;
  mousePos: { x: number; y: number } | null;
  config: UICanvasConfig;
  effectiveHeight: number;
  selectionBounds: { minX: number; minY: number; width: number; height: number } | null;
  zoom: number;
}

export default function StudioStatusBar({
  isEasyMode,
  isDrawMode,
  drawToolType,
  isPanMode,
  mousePos,
  config,
  effectiveHeight,
  selectionBounds,
  zoom,
}: StudioStatusBarProps) {
  return (
    <>
    {isEasyMode ? (
      <footer className="h-7 shrink-0 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 select-none">
        <span className="truncate">
          {isDrawMode && drawToolType
            ? `Modo Desenho: clique e arraste na tela para criar ${getFriendlyTypeName(drawToolType)}.`
            : "Dica: clique 2 vezes em um bloco para mudar o texto, ou puxe as bolinhas azuis para mudar o tamanho."}
        </span>
        <span className="shrink-0 text-emerald-600 dark:text-emerald-400 font-medium pl-3">
          ● Salvo automaticamente
        </span>
      </footer>
    ) : (
      <footer className="h-7 shrink-0 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 select-none">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 font-medium text-zinc-700 dark:text-zinc-300">
            {isPanMode ? <Hand size={11} /> : <MousePointer2 size={11} />}
            <span>{isPanMode ? "Panorâmica" : "Seleção 2D"}</span>
          </span>
          <span className="font-mono">
            X: <strong>{mousePos?.x ?? "—"}</strong> · Y:{" "}
            <strong>{mousePos?.y ?? "—"}</strong> px
          </span>
          <span className="hidden md:inline font-mono">
            Prancheta: {config.width}×{effectiveHeight}px
          </span>
          {selectionBounds && (
            <span className="hidden lg:inline font-mono text-indigo-600 dark:text-indigo-400">
              Seleção: {selectionBounds.width}×{selectionBounds.height}px
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-emerald-600 dark:text-emerald-400 font-medium">
            ● Salvo automaticamente
          </span>
          <span className="font-mono">Snap {config.snapGrid}px</span>
          <span className="font-mono font-semibold text-zinc-700 dark:text-zinc-200">
            {Math.round(zoom * 100)}%
          </span>
        </div>
      </footer>
    )}
    </>
  );
}
