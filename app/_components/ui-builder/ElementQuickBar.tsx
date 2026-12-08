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
      className="dark absolute -top-11 left-0 z-50 flex items-center gap-0.5 rounded-[var(--radius-card)] bg-surface/95 text-foreground px-2 py-1 shadow-[var(--shadow-floating)] border border-border whitespace-nowrap select-none backdrop-blur-xs"
    >
      <span className="inline-flex items-center gap-1 pr-1.5 text-[11px] font-semibold text-foreground max-w-[140px] truncate">
        {element.locked && <Lock size={10} className="text-warning shrink-0" />}
        <span className="truncate">{friendlyLabel}</span>
      </span>

      {!element.locked && (
        <>
          <div className="h-4 w-px bg-border mx-0.5" />

          {canEditInline && (
            <button
              type="button"
              onClick={onStartInlineEdit}
              title="Editar texto (ou clique 2 vezes no bloco)"
              className="h-7 px-2 rounded-[var(--radius-control)] hover:bg-surface-hover active:scale-95 text-[11px] font-semibold text-brand-soft-foreground inline-flex items-center gap-1 cursor-pointer transition-[background-color,color,transform] duration-150"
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
                "h-7 w-7 rounded-[var(--radius-control)] flex items-center justify-center cursor-pointer transition-[background-color,color,transform] duration-150 active:scale-95",
                colorsOpen ? "bg-brand text-brand-foreground" : "hover:bg-surface-hover text-foreground",
              )}
            >
              <Palette size={13} />
            </button>

            {colorsOpen && (
              <div
                onMouseDown={(e) => e.stopPropagation()}
                className="absolute top-9 left-0 z-50 rounded-[var(--radius-card)] border border-border bg-surface p-2 shadow-[var(--shadow-overlay)] flex items-center gap-1.5"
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
                          ? "ring-2 ring-brand ring-offset-2 ring-offset-surface border-brand"
                          : "border-border-strong",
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
            className="h-7 w-7 rounded-[var(--radius-control)] hover:bg-surface-hover active:scale-95 text-foreground flex items-center justify-center cursor-pointer transition-[background-color,color,transform] duration-150"
          >
            <ArrowUpToLine size={13} />
          </button>

          <button
            type="button"
            onClick={onSendToBack}
            title="Enviar para trás"
            aria-label="Enviar para trás"
            className="h-7 w-7 rounded-[var(--radius-control)] hover:bg-surface-hover active:scale-95 text-foreground flex items-center justify-center cursor-pointer transition-[background-color,color,transform] duration-150"
          >
            <ArrowDownToLine size={13} />
          </button>

          <button
            type="button"
            onClick={onDuplicate}
            title="Duplicar bloco"
            aria-label="Duplicar bloco"
            className="h-7 w-7 rounded-[var(--radius-control)] hover:bg-surface-hover active:scale-95 text-foreground flex items-center justify-center cursor-pointer transition-[background-color,color,transform] duration-150"
          >
            <Copy size={13} />
          </button>

          <button
            type="button"
            onClick={onDelete}
            title="Apagar bloco"
            aria-label="Apagar bloco"
            className="h-7 w-7 rounded-[var(--radius-control)] hover:bg-danger-soft active:scale-95 text-danger flex items-center justify-center cursor-pointer transition-[background-color,color,transform] duration-150"
          >
            <Trash2 size={13} />
          </button>
        </>
      )}
    </div>
  );
}
