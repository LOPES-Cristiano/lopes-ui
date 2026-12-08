"use client";

import React from "react";
import type { Editor } from "@tiptap/react";
import { twMerge } from "tailwind-merge";
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Highlighter,
  Italic,
  RemoveFormatting,
  Strikethrough,
  Underline as UnderlineIcon,
} from "lucide-react";
import { RichTextControl, ToolbarSeparator } from "./Controls";
import type { PaletteState, RichTextVariable, SlashItem } from "./types";

export function BubbleMenu({
  editor,
  coords,
}: {
  editor: Editor;
  coords: { top: number; left: number };
}) {
  return (
    <div
      style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
      onMouseDown={(e) => e.preventDefault()}
      className="absolute z-40 flex items-center gap-0.5 rounded-[var(--radius-card)] border border-border bg-surface/95 backdrop-blur-md p-1 shadow-[var(--shadow-floating)] animate-in fade-in zoom-in-95 duration-100"
    >
      <RichTextControl
        icon={Bold}
        label="Negrito"
        active={editor.isActive("bold")}
        onClick={() => editor.chain().focus().toggleBold().run()}
      />
      <RichTextControl
        icon={Italic}
        label="Itálico"
        active={editor.isActive("italic")}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      />
      <RichTextControl
        icon={UnderlineIcon}
        label="Sublinhado"
        active={editor.isActive("underline")}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      />
      <RichTextControl
        icon={Strikethrough}
        label="Tachado"
        active={editor.isActive("strike")}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      />
      <RichTextControl
        icon={Code}
        label="Código"
        active={editor.isActive("code")}
        onClick={() => editor.chain().focus().toggleCode().run()}
      />
      <RichTextControl
        icon={Highlighter}
        label="Destacar"
        active={editor.isActive("highlight")}
        onClick={() =>
          editor.isActive("highlight")
            ? editor.chain().focus().unsetHighlight().run()
            : editor.chain().focus().setHighlight({ color: "#fef08a" }).run()
        }
      />
      <ToolbarSeparator />
      <RichTextControl
        icon={Heading1}
        label="Título 1"
        active={editor.isActive("heading", { level: 1 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
      />
      <RichTextControl
        icon={Heading2}
        label="Título 2"
        active={editor.isActive("heading", { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      />
      <RichTextControl
        icon={RemoveFormatting}
        label="Limpar formatação"
        onClick={() => editor.chain().focus().unsetAllMarks().run()}
      />
    </div>
  );
}

export function CommandPalette({
  paletteState,
  filteredSlashItems,
  filteredVariables,
  onHoverIndex,
  onSelectIndex,
}: {
  paletteState: PaletteState;
  filteredSlashItems: SlashItem[];
  filteredVariables: RichTextVariable[];
  onHoverIndex: (idx: number) => void;
  onSelectIndex: (idx: number) => void;
}) {
  return (
    <div
      style={{
        top: `${paletteState.coords.top}px`,
        left: `${paletteState.coords.left}px`,
      }}
      onMouseDown={(e) => e.preventDefault()}
      className="absolute z-50 max-h-64 w-68 overflow-y-auto rounded-[var(--radius-card)] border border-border bg-surface p-1.5 shadow-[var(--shadow-overlay)] animate-in fade-in zoom-in-95 duration-100"
    >
      {paletteState.mode === "slash" ? (
        filteredSlashItems.length === 0 ? (
          <p className="px-2.5 py-2 text-xs text-muted-foreground">
            Nenhum comando para &ldquo;/{paletteState.query}&rdquo;
          </p>
        ) : (
          <>
            <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Comandos Rápidos
            </p>
            {filteredSlashItems.map((item, idx) => {
              const SIcon = item.icon;
              const selected = idx === paletteState.selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => onHoverIndex(idx)}
                  onClick={() => onSelectIndex(idx)}
                  className={twMerge(
                    "flex w-full items-center gap-2.5 rounded-[var(--radius-control)] px-2 py-1.5 text-left transition-colors cursor-pointer",
                    selected ? "bg-primary/10 text-foreground" : "hover:bg-surface-hover"
                  )}
                >
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-surface-muted text-foreground">
                    <SIcon size={14} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {item.title}
                    </p>
                    <p className="truncate text-[10px] text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </>
        )
      ) : filteredVariables.length === 0 ? (
        <p className="px-2.5 py-2 text-xs text-muted-foreground">
          Nenhuma variável para &ldquo;{paletteState.query}&rdquo;
        </p>
      ) : (
        <>
          <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Inserir Variável Dinâmica
          </p>
          {filteredVariables.map((v, idx) => {
            const selected = idx === paletteState.selectedIndex;
            return (
              <button
                key={v.key}
                type="button"
                onMouseEnter={() => onHoverIndex(idx)}
                onClick={() => onSelectIndex(idx)}
                className={twMerge(
                  "flex w-full items-center justify-between gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-left transition-colors cursor-pointer",
                  selected ? "bg-primary/10 text-foreground" : "hover:bg-surface-hover"
                )}
              >
                <span className="truncate text-xs font-medium text-foreground">
                  {v.label}
                </span>
                <code className="shrink-0 rounded bg-surface-muted px-1 py-0.5 font-mono text-[10px] text-muted-foreground">
                  {`{{${v.key}}}`}
                </code>
              </button>
            );
          })}
        </>
      )}
    </div>
  );
}
