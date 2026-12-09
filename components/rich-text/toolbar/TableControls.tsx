"use client";

import React, { useCallback, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { twMerge } from "tailwind-merge";
import {
  Columns,
  Merge,
  PanelTop,
  Rows,
  Split,
  Table as TableIcon,
  Trash2,
  X,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../primitives/tooltip";
import { RichTextControl } from "../Controls";
import { useOutsideClick } from "./useOutsideClick";

export function TableControls({ editor }: { editor: Editor }) {
  const [tablePickerOpen, setTablePickerOpen] = useState(false);
  const [hoverTableDim, setHoverTableDim] = useState<{ r: number; c: number }>({ r: 3, c: 3 });
  const pickerRef = useRef<HTMLDivElement>(null);

  const closePicker = useCallback(() => setTablePickerOpen(false), []);
  useOutsideClick(pickerRef, tablePickerOpen, closePicker);

  return (
    <>
      <div className="relative" ref={pickerRef}>
        <RichTextControl
          icon={TableIcon}
          label="Inserir Tabela"
          onClick={() => setTablePickerOpen((p) => !p)}
          active={editor.isActive("table") || tablePickerOpen}
        />
        {tablePickerOpen && (
          <div className="absolute left-0 top-full mt-1.5 z-50 rounded-[var(--radius-card)] border border-border bg-surface p-2.5 shadow-[var(--shadow-floating)] animate-in fade-in duration-100">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-foreground">
              <span>Tabela</span>
              <span className="font-mono text-muted-foreground">
                {hoverTableDim.r} × {hoverTableDim.c}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1">
              {Array.from({ length: 6 }).map((_, rIdx) =>
                Array.from({ length: 6 }).map((__, cIdx) => {
                  const r = rIdx + 1;
                  const c = cIdx + 1;
                  const highlighted = r <= hoverTableDim.r && c <= hoverTableDim.c;
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      aria-label={`Inserir tabela ${r} por ${c}`}
                      onMouseEnter={() => setHoverTableDim({ r, c })}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        editor
                          .chain()
                          .focus()
                          .insertTable({ rows: r, cols: c, withHeaderRow: true })
                          .run();
                        setTablePickerOpen(false);
                      }}
                      className={twMerge(
                        "h-4 w-4 rounded-xs border transition-colors cursor-pointer",
                        highlighted
                          ? "border-primary bg-primary/25"
                          : "border-border bg-surface-muted/50 hover:border-border-strong"
                      )}
                    />
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {editor.isActive("table") && (
        <div className="flex items-center gap-0.5 rounded-[var(--radius-control)] border border-primary/25 bg-primary/8 p-0.5">
          <RichTextControl
            icon={Rows}
            label="Adicionar linha abaixo"
            onClick={() => editor.chain().focus().addRowAfter().run()}
          />
          <RichTextControl
            icon={Columns}
            label="Adicionar coluna à direita"
            onClick={() => editor.chain().focus().addColumnAfter().run()}
          />
          <div className="mx-0.5 h-4 w-px bg-border shrink-0" />
          <Tooltip disableHoverableContent>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label="Excluir linha"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => editor.chain().focus().deleteRow().run()}
                className="inline-flex h-7 items-center gap-0.5 rounded-[var(--radius-control)] px-1.5 text-danger hover:bg-danger/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
              >
                <Rows size={11} />
                <X size={8} />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">Excluir linha</TooltipContent>
          </Tooltip>
          <Tooltip disableHoverableContent>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label="Excluir coluna"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => editor.chain().focus().deleteColumn().run()}
                className="inline-flex h-7 items-center gap-0.5 rounded-[var(--radius-control)] px-1.5 text-danger hover:bg-danger/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
              >
                <Columns size={11} />
                <X size={8} />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">Excluir coluna</TooltipContent>
          </Tooltip>
          <div className="mx-0.5 h-4 w-px bg-border shrink-0" />
          <RichTextControl
            icon={Merge}
            label="Mesclar células"
            onClick={() => editor.chain().focus().mergeCells().run()}
            disabled={!editor.can().mergeCells()}
          />
          <RichTextControl
            icon={Split}
            label="Dividir célula"
            onClick={() => editor.chain().focus().splitCell().run()}
            disabled={!editor.can().splitCell()}
          />
          <RichTextControl
            icon={PanelTop}
            label="Alternar linha de cabeçalho"
            onClick={() => editor.chain().focus().toggleHeaderRow().run()}
          />
          <RichTextControl
            icon={Trash2}
            label="Excluir tabela"
            onClick={() => editor.chain().focus().deleteTable().run()}
          />
        </div>
      )}
    </>
  );
}
