"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Copy,
  Edit3,
  Lock,
  Palette,
  Trash2,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { PAINT_BG_SWATCHES } from "./easy-mode-config";
import type { UICanvasElement } from "./types";

export interface ElementQuickBarProps {
  element: UICanvasElement;
  friendlyLabel: string;
  canEditInline: boolean;
  onStartInlineEdit: () => void;
  onChangeBackground: (bg: string | undefined) => void;
  onBringToFront: () => void;
  onSendToBack: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export default function ElementQuickBar({
  element,
  friendlyLabel,
  canEditInline,
  onStartInlineEdit,
  onChangeBackground,
  onBringToFront,
  onSendToBack,
  onDuplicate,
  onDelete,
}: ElementQuickBarProps) {
  const [colorsOpen, setColorsOpen] = useState(false);

  useEffect(() => {
    if (!colorsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setColorsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [colorsOpen]);

  const currentBg = element.style?.background || "";

  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className="absolute -top-11 left-0 z-50 flex items-center gap-0.5 rounded-xl bg-zinc-900/95 dark:bg-zinc-800/95 text-white px-2 py-1 shadow-xl border border-zinc-700/80 whitespace-nowrap select-none backdrop-blur-xs"
    >
      <span className="inline-flex items-center gap-1 pr-1.5 text-[11px] font-semibold text-zinc-200 max-w-[140px] truncate">
        {element.locked && <Lock size={10} className="text-amber-400 shrink-0" />}
        <span className="truncate">{friendlyLabel}</span>
      </span>

      {!element.locked && (
        <>
          <div className="h-4 w-px bg-zinc-700 mx-0.5" />

          {canEditInline && (
            <button
              type="button"
              onClick={onStartInlineEdit}
              title="Editar texto (ou clique 2 vezes no bloco)"
              className="h-7 px-2 rounded-lg hover:bg-zinc-700/80 active:scale-95 text-[11px] font-semibold text-indigo-300 inline-flex items-center gap-1 cursor-pointer transition-all"
            >
              <Edit3 size={12} />
              <span>Editar texto</span>
            </button>
          )}

          {/* Quick Paint Color Swatch Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setColorsOpen((v) => !v)}
              title="Mudar cor de fundo"
              aria-label="Mudar cor de fundo"
              aria-expanded={colorsOpen}
              className={cn(
                "h-7 w-7 rounded-lg flex items-center justify-center cursor-pointer transition-all active:scale-95",
                colorsOpen ? "bg-indigo-600 text-white" : "hover:bg-zinc-700/80 text-zinc-200",
              )}
            >
              <Palette size={13} />
            </button>

            {colorsOpen && (
              <div
                onMouseDown={(e) => e.stopPropagation()}
                className="absolute top-9 left-0 z-50 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-2 shadow-2xl flex items-center gap-1.5"
              >
                {PAINT_BG_SWATCHES.map((sw) => {
                  const isActive = currentBg === sw.value;
                  return (
                    <button
                      key={sw.label}
                      type="button"
                      title={sw.label}
                      aria-label={`Cor de fundo: ${sw.label}`}
                      onClick={() => {
                        onChangeBackground(sw.value || undefined);
                        setColorsOpen(false);
                      }}
                      className={cn(
                        "h-6 w-6 rounded-full border transition-transform hover:scale-110 cursor-pointer",
                        sw.previewCls,
                        isActive
                          ? "ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-offset-zinc-900 border-indigo-500"
                          : "border-zinc-300 dark:border-zinc-600",
                      )}
                    />
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onBringToFront}
            title="Trazer para a frente"
            aria-label="Trazer para a frente"
            className="h-7 w-7 rounded-lg hover:bg-zinc-700/80 active:scale-95 text-zinc-200 flex items-center justify-center cursor-pointer transition-all"
          >
            <ArrowUpToLine size={13} />
          </button>

          <button
            type="button"
            onClick={onSendToBack}
            title="Enviar para trás"
            aria-label="Enviar para trás"
            className="h-7 w-7 rounded-lg hover:bg-zinc-700/80 active:scale-95 text-zinc-200 flex items-center justify-center cursor-pointer transition-all"
          >
            <ArrowDownToLine size={13} />
          </button>

          <button
            type="button"
            onClick={onDuplicate}
            title="Duplicar bloco"
            aria-label="Duplicar bloco"
            className="h-7 w-7 rounded-lg hover:bg-zinc-700/80 active:scale-95 text-zinc-200 flex items-center justify-center cursor-pointer transition-all"
          >
            <Copy size={13} />
          </button>

          <button
            type="button"
            onClick={onDelete}
            title="Apagar bloco"
            aria-label="Apagar bloco"
            className="h-7 w-7 rounded-lg hover:bg-rose-600/90 active:scale-95 text-rose-400 hover:text-white flex items-center justify-center cursor-pointer transition-all"
          >
            <Trash2 size={13} />
          </button>
        </>
      )}
    </div>
  );
}
