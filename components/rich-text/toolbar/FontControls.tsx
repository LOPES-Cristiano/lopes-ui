"use client";

import React, { useCallback, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { twMerge } from "tailwind-merge";
import { AArrowDown, AArrowUp, Check, ChevronDown, Type } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../primitives/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../primitives/select";
import { DEFAULT_FONT_SIZE, FONT_OPTIONS, FONT_SIZES } from "../constants";
import { RichTextControl } from "../Controls";
import { applyEditorFontSize, clearEditorFontSize } from "../extensions";
import { useOutsideClick } from "./useOutsideClick";

export function FontControls({ editor }: { editor: Editor }) {
  const [fontFamilyOpen, setFontFamilyOpen] = useState(false);
  const fontFamilyRef = useRef<HTMLDivElement>(null);

  const closeFontFamily = useCallback(() => setFontFamilyOpen(false), []);
  useOutsideClick(fontFamilyRef, fontFamilyOpen, closeFontFamily);

  const currentFontFamily = editor.getAttributes("textStyle")?.fontFamily ?? "";
  const currentFontLabel =
    FONT_OPTIONS.find((f) => f.value === currentFontFamily)?.label ?? "Fonte";
  const rawFontSize = editor.getAttributes("textStyle")?.fontSize;
  const currentFontSize: number = rawFontSize ? parseInt(rawFontSize, 10) : DEFAULT_FONT_SIZE;

  const decreaseFontSize = useCallback(() => {
    const idx = FONT_SIZES.indexOf(currentFontSize);
    const prev =
      idx > 0
        ? FONT_SIZES[idx - 1]
        : (FONT_SIZES.findLast((s) => s < currentFontSize) ?? FONT_SIZES[0]);
    applyEditorFontSize(editor, prev);
  }, [editor, currentFontSize]);

  const increaseFontSize = useCallback(() => {
    const idx = FONT_SIZES.indexOf(currentFontSize);
    const next =
      idx < FONT_SIZES.length - 1
        ? FONT_SIZES[idx + 1]
        : (FONT_SIZES.find((s) => s > currentFontSize) ?? FONT_SIZES[FONT_SIZES.length - 1]);
    applyEditorFontSize(editor, next);
  }, [editor, currentFontSize]);

  return (
    <>
      <div className="relative" ref={fontFamilyRef}>
        <Tooltip open={!fontFamilyOpen ? undefined : false} disableHoverableContent>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Família da fonte"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setFontFamilyOpen((p) => !p)}
              className={twMerge(
                "inline-flex items-center gap-1.5 h-7 px-2 rounded-[var(--radius-control)] text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                "text-muted-foreground hover:bg-surface-hover hover:text-foreground",
                fontFamilyOpen && "bg-surface-hover text-foreground"
              )}
            >
              <Type size={12} strokeWidth={2} />
              <span
                className="max-w-[68px] truncate"
                style={{ fontFamily: currentFontFamily || undefined }}
              >
                {currentFontLabel}
              </span>
              <ChevronDown size={10} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">Família da fonte</TooltipContent>
        </Tooltip>
        {fontFamilyOpen && (
          <div className="absolute left-0 top-full mt-1 z-50 w-48 overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface py-1 shadow-[var(--shadow-floating)] animate-in fade-in duration-100">
            {FONT_OPTIONS.map((f) => (
              <button
                key={f.value}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  if (!f.value) editor.chain().focus().unsetFontFamily().run();
                  else editor.chain().focus().setFontFamily(f.value).run();
                  setFontFamilyOpen(false);
                }}
                className="flex w-full items-center justify-between px-3 py-1.5 text-left text-xs text-foreground hover:bg-surface-hover transition-colors cursor-pointer"
                style={{ fontFamily: f.value || undefined }}
              >
                <span>{f.label}</span>
                {currentFontFamily === f.value && (
                  <Check size={12} className="text-primary shrink-0" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-0.5">
        <RichTextControl icon={AArrowDown} label="Diminuir fonte" onClick={decreaseFontSize} />
        <Select
          value={String(currentFontSize)}
          disabled={!editor.isEditable}
          onValueChange={(val) => {
            const sz = Number(val);
            if (sz === DEFAULT_FONT_SIZE) {
              clearEditorFontSize(editor);
            } else {
              applyEditorFontSize(editor, sz);
            }
          }}
        >
          <SelectTrigger
            aria-label="Tamanho da fonte"
            onMouseDown={(e) => e.stopPropagation()}
            className="h-7 w-[64px] gap-1 rounded-[var(--radius-control)] border-border bg-transparent px-2 py-0 text-xs text-foreground shadow-none"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="min-w-[64px]">
            {FONT_SIZES.map((s) => (
              <SelectItem key={s} value={String(s)} className="py-1 text-xs">
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <RichTextControl icon={AArrowUp} label="Aumentar fonte" onClick={increaseFontSize} />
      </div>
    </>
  );
}
