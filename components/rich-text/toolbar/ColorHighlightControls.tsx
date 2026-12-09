"use client";

import React, { useCallback, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { Highlighter, Palette } from "lucide-react";
import { HIGHLIGHT_COLORS, TEXT_COLORS } from "../constants";
import { RichTextControl } from "../Controls";
import { useOutsideClick } from "./useOutsideClick";

export function ColorHighlightControls({ editor }: { editor: Editor }) {
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [highlightPickerOpen, setHighlightPickerOpen] = useState(false);
  const colorRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);

  const closeColor = useCallback(() => setColorPickerOpen(false), []);
  const closeHighlight = useCallback(() => setHighlightPickerOpen(false), []);

  useOutsideClick(colorRef, colorPickerOpen, closeColor);
  useOutsideClick(highlightRef, highlightPickerOpen, closeHighlight);

  return (
    <>
      <div className="relative" ref={colorRef}>
        <RichTextControl
          icon={Palette}
          label="Cor do texto"
          onClick={() => {
            setColorPickerOpen((p) => !p);
            setHighlightPickerOpen(false);
          }}
        />
        {colorPickerOpen && (
          <div
            className="absolute left-0 top-full mt-1 z-50 rounded-[var(--radius-card)] border border-border bg-surface p-2.5 shadow-[var(--shadow-floating)] animate-in fade-in duration-100"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="mb-2 grid grid-cols-5 gap-1.5">
              {TEXT_COLORS.map((c) => (
                <button
                  key={c.color}
                  type="button"
                  aria-label={c.label}
                  onClick={() => {
                    editor.chain().focus().setColor(c.color).run();
                    setColorPickerOpen(false);
                  }}
                  className="h-6 w-6 rounded-full border border-border hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-transform cursor-pointer"
                  style={{ backgroundColor: c.color }}
                />
              ))}
            </div>
            <label className="mb-2 flex items-center justify-between gap-2 text-[10px] text-muted-foreground cursor-pointer">
              Personalizada
              <input
                type="color"
                defaultValue="#09090b"
                className="h-5 w-8 cursor-pointer border-0 bg-transparent p-0"
                onChange={(e) => editor.chain().focus().setColor(e.target.value).run()}
              />
            </label>
            <button
              type="button"
              onClick={() => {
                editor.chain().focus().unsetColor().run();
                setColorPickerOpen(false);
              }}
              className="w-full rounded border border-border px-2 py-0.5 text-center text-[10px] text-muted-foreground hover:text-foreground transition cursor-pointer"
            >
              Restaurar padrão
            </button>
          </div>
        )}
      </div>

      <div className="relative" ref={highlightRef}>
        <RichTextControl
          icon={Highlighter}
          label="Marca-texto"
          active={editor.isActive("highlight")}
          onClick={() => {
            setHighlightPickerOpen((p) => !p);
            setColorPickerOpen(false);
          }}
        />
        {highlightPickerOpen && (
          <div
            className="absolute left-0 top-full mt-1 z-50 rounded-[var(--radius-card)] border border-border bg-surface p-2.5 shadow-[var(--shadow-floating)] animate-in fade-in duration-100"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="mb-2 grid grid-cols-4 gap-1.5">
              {HIGHLIGHT_COLORS.map((c) => (
                <button
                  key={c.color}
                  type="button"
                  aria-label={c.label}
                  onClick={() => {
                    editor.chain().focus().setHighlight({ color: c.color }).run();
                    setHighlightPickerOpen(false);
                  }}
                  className="h-6 w-6 rounded-full border border-border hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-transform cursor-pointer"
                  style={{ backgroundColor: c.color }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                editor.chain().focus().unsetHighlight().run();
                setHighlightPickerOpen(false);
              }}
              className="w-full rounded border border-border px-2 py-0.5 text-center text-[10px] text-muted-foreground hover:text-foreground transition cursor-pointer"
            >
              Remover destaque
            </button>
          </div>
        )}
      </div>
    </>
  );
}
