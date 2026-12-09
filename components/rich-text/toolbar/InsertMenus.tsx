"use client";

import React, { useCallback, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { Braces, ChevronDown, FilePlus2, Info } from "lucide-react";
import { CALLOUT_META } from "../constants";
import { RichTextControl } from "../Controls";
import type { RichTextCalloutType, RichTextSnippet, RichTextVariable } from "../types";
import { useOutsideClick } from "./useOutsideClick";

export function CalloutMenu({ editor }: { editor: Editor }) {
  const [calloutMenuOpen, setCalloutMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => setCalloutMenuOpen(false), []);
  useOutsideClick(containerRef, calloutMenuOpen, closeMenu);

  return (
    <div className="relative" ref={containerRef}>
      <RichTextControl
        icon={Info}
        label="Inserir caixa de destaque (Callout)"
        active={editor.isActive("callout") || calloutMenuOpen}
        onClick={() => setCalloutMenuOpen((p) => !p)}
      />
      {calloutMenuOpen && (
        <div className="absolute left-0 top-full mt-1 z-50 w-44 rounded-[var(--radius-card)] border border-border bg-surface p-1 shadow-[var(--shadow-floating)] animate-in fade-in duration-100">
          {(Object.keys(CALLOUT_META) as RichTextCalloutType[]).map((t) => {
            const m = CALLOUT_META[t];
            const CIcon = m.icon;
            return (
              <button
                key={t}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  editor
                    .chain()
                    .focus()
                    .insertContent({
                      type: "callout",
                      attrs: { type: t },
                      content: [{ type: "paragraph" }],
                    })
                    .run();
                  setCalloutMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-left text-xs font-medium text-foreground hover:bg-surface-hover cursor-pointer"
              >
                <CIcon size={14} className={m.iconCls} />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function DynamicInsertMenus({
  editor,
  variables,
  snippets,
}: {
  editor: Editor;
  variables?: RichTextVariable[];
  snippets?: RichTextSnippet[];
}) {
  const [varMenuOpen, setVarMenuOpen] = useState(false);
  const [snippetMenuOpen, setSnippetMenuOpen] = useState(false);
  const varRef = useRef<HTMLDivElement>(null);
  const snippetRef = useRef<HTMLDivElement>(null);

  const closeVar = useCallback(() => setVarMenuOpen(false), []);
  const closeSnippet = useCallback(() => setSnippetMenuOpen(false), []);

  useOutsideClick(varRef, varMenuOpen, closeVar);
  useOutsideClick(snippetRef, snippetMenuOpen, closeSnippet);

  const hasVariables = Boolean(variables && variables.length > 0);
  const hasSnippets = Boolean(snippets && snippets.length > 0);

  return (
    <>
      {hasVariables && (
        <div className="relative" ref={varRef}>
          <RichTextControl
            icon={Braces}
            label="Inserir variável dinâmica ({{...}})"
            active={varMenuOpen}
            onClick={() => {
              setVarMenuOpen((p) => !p);
              setSnippetMenuOpen(false);
            }}
          >
            <span className="hidden sm:inline text-[11px]">Variáveis</span>
            <ChevronDown size={10} />
          </RichTextControl>
          {varMenuOpen && (
            <div className="absolute left-0 top-full mt-1.5 z-50 max-h-64 w-64 overflow-y-auto rounded-[var(--radius-card)] border border-border bg-surface p-1.5 shadow-[var(--shadow-floating)] animate-in fade-in duration-100">
              <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Campos Dinâmicos (digite {"{{"})
              </p>
              {variables!.map((v) => (
                <button
                  key={v.key}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    editor
                      .chain()
                      .focus()
                      .insertContent([
                        { type: "mergeTag", attrs: { key: v.key, label: v.label } },
                        { type: "text", text: " " },
                      ])
                      .run();
                    setVarMenuOpen(false);
                  }}
                  className="flex w-full flex-col gap-0.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-left hover:bg-surface-hover cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-foreground">{v.label}</span>
                    <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {`{{${v.key}}}`}
                    </code>
                  </div>
                  {v.example && (
                    <span className="text-[10px] text-muted-foreground">Ex.: {v.example}</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {hasSnippets && (
        <div className="relative" ref={snippetRef}>
          <RichTextControl
            icon={FilePlus2}
            label="Inserir modelo ou cláusula pronta"
            active={snippetMenuOpen}
            onClick={() => {
              setSnippetMenuOpen((p) => !p);
              setVarMenuOpen(false);
            }}
          >
            <span className="hidden sm:inline text-[11px]">Modelos</span>
            <ChevronDown size={10} />
          </RichTextControl>
          {snippetMenuOpen && (
            <div className="absolute left-0 top-full mt-1.5 z-50 max-h-64 w-72 overflow-y-auto rounded-[var(--radius-card)] border border-border bg-surface p-1.5 shadow-[var(--shadow-floating)] animate-in fade-in duration-100">
              <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Cláusulas & Modelos Prontos
              </p>
              {snippets!.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    editor.chain().focus().insertContent(s.html).run();
                    setSnippetMenuOpen(false);
                  }}
                  className="flex w-full flex-col gap-0.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-left hover:bg-surface-hover cursor-pointer"
                >
                  <span className="text-xs font-semibold text-foreground">{s.title}</span>
                  {s.description && (
                    <span className="text-[11px] text-muted-foreground line-clamp-2">
                      {s.description}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
