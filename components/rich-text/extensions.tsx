"use client";

import React, { useRef, useState } from "react";
import {
  Node,
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  mergeAttributes,
  type Editor,
  type NodeViewProps,
} from "@tiptap/react";
import { TextStyle } from "@tiptap/extension-text-style";
import Image from "@tiptap/extension-image";
import { twMerge } from "tailwind-merge";
import { X } from "lucide-react";
import { CALLOUT_META } from "./constants";
import type { RichTextCalloutType } from "./types";

// ── FontSize Extension ───────────────────────────────────────────────────────

export const FontSizeExtension = TextStyle.extend({
  name: "textStyle",
  addAttributes() {
    return {
      ...this.parent?.(),
      fontSize: {
        default: null,
        parseHTML: (el: HTMLElement) => el.style.fontSize?.replace("px", "") || null,
        renderHTML: (attrs: Record<string, unknown>) =>
          !attrs.fontSize ? {} : { style: `font-size: ${String(attrs.fontSize)}px` },
      },
    };
  },
});

export function applyEditorFontSize(editor: Editor, size: number) {
  editor.chain().focus().setMark("textStyle", { fontSize: String(size) }).run();
}

export function clearEditorFontSize(editor: Editor) {
  editor.chain().focus().setMark("textStyle", { fontSize: null }).removeEmptyTextStyle().run();
}

// ── Callout Block Extension ──────────────────────────────────────────────────

function CalloutNodeView({
  node,
  updateAttributes,
  deleteNode,
  editor,
}: NodeViewProps) {
  const rawType = String(node.attrs.type ?? "info");
  const type: RichTextCalloutType =
    rawType in CALLOUT_META ? (rawType as RichTextCalloutType) : "info";
  const meta = CALLOUT_META[type];
  const Icon = meta.icon;
  const editable = editor.isEditable;

  return (
    <NodeViewWrapper
      data-callout=""
      data-callout-type={type}
      className="group/callout relative my-3 rounded-[var(--radius-card)] border border-border border-l-4 p-3.5 transition-colors"
    >
      <div className="flex items-start gap-2.5">
        <div
          contentEditable={false}
          className={twMerge("mt-0.5 shrink-0 select-none", meta.iconCls)}
        >
          <Icon size={16} strokeWidth={2} />
        </div>
        <div className="min-w-0 flex-1">
          {editable && (
            <div
              contentEditable={false}
              className="mb-1.5 flex flex-wrap items-center justify-between gap-1 select-none opacity-80 group-hover/callout:opacity-100 transition-opacity"
            >
              <div className="flex items-center gap-1">
                {(Object.keys(CALLOUT_META) as RichTextCalloutType[]).map((t) => {
                  const m = CALLOUT_META[t];
                  const active = t === type;
                  return (
                    <button
                      key={t}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        updateAttributes({ type: t });
                      }}
                      className={twMerge(
                        "rounded-md px-1.5 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer",
                        active
                          ? m.badgeCls
                          : "text-muted-foreground hover:bg-black/5 dark:hover:bg-white/10"
                      )}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                title="Remover bloco de destaque"
                aria-label="Remover bloco de destaque"
                onMouseDown={(e) => {
                  e.preventDefault();
                  deleteNode();
                }}
                className="rounded p-0.5 text-muted-foreground hover:text-danger hover:bg-danger/10 transition-colors cursor-pointer"
              >
                <X size={12} />
              </button>
            </div>
          )}
          <NodeViewContent className="min-w-0 text-sm leading-relaxed [&>*:first-child]:mt-0 [&>*:last-child]:mb-0" />
        </div>
      </div>
    </NodeViewWrapper>
  );
}

export const CalloutExtension = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,
  addAttributes() {
    return {
      type: {
        default: "info",
        parseHTML: (el: HTMLElement) => el.getAttribute("data-callout-type") || "info",
        renderHTML: (attrs: Record<string, unknown>) => ({
          "data-callout": "",
          "data-callout-type": String(attrs.type || "info"),
        }),
      },
    };
  },
  parseHTML() {
    return [{ tag: "div[data-callout]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes), 0];
  },
  addNodeView() {
    return ReactNodeViewRenderer(CalloutNodeView);
  },
});

// ── PageBreak Block Extension ────────────────────────────────────────────────

export const PageBreakExtension = Node.create({
  name: "pageBreak",
  group: "block",
  atom: true,
  selectable: true,
  parseHTML() {
    return [{ tag: "div[data-page-break]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-page-break": "true",
        contenteditable: "false",
      }),
      ["span", {}, "Quebra de página"],
    ];
  },
});

// ── MergeTag / Dynamic Variable Extension ────────────────────────────────────

export const MergeTagExtension = Node.create({
  name: "mergeTag",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      key: {
        default: "variavel",
        parseHTML: (el: HTMLElement) =>
          el.getAttribute("data-merge-tag") ||
          el.textContent?.replace(/^\{\{|\}\}$/g, "").trim() ||
          "variavel",
      },
      label: {
        default: null,
        parseHTML: (el: HTMLElement) => el.getAttribute("data-merge-label") || null,
      },
    };
  },
  parseHTML() {
    return [{ tag: "span[data-merge-tag]" }];
  },
  renderHTML({ node, HTMLAttributes }) {
    const key = String(node.attrs.key || "variavel");
    const label = node.attrs.label ? String(node.attrs.label) : null;
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-merge-tag": key,
        ...(label ? { "data-merge-label": label, title: `${label} ({{${key}}})` } : {}),
      }),
      `{{${key}}}`,
    ];
  },
});

// ── ResizableImage NodeView with Caption ─────────────────────────────────────

function ResizableImageView({
  node,
  updateAttributes,
  deleteNode,
  selected,
  editor,
}: NodeViewProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [liveWidth, setLiveWidth] = useState<number | null>(null);
  const [editingCaption, setEditingCaption] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    startXRef.current = e.clientX;
    startWidthRef.current = containerRef.current?.offsetWidth ?? 400;
    const onMove = (ev: MouseEvent) =>
      setLiveWidth(Math.max(80, startWidthRef.current + ev.clientX - startXRef.current));
    const onUp = (ev: MouseEvent) => {
      updateAttributes({
        width: `${Math.max(80, startWidthRef.current + ev.clientX - startXRef.current)}px`,
      });
      setLiveWidth(null);
      setIsResizing(false);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const editable = editor.isEditable;
  const isActive = editable && (isHovered || selected || isResizing);
  const imgAlign: "left" | "center" | "right" = node.attrs.align ?? "center";
  const resolvedWidth = liveWidth ? `${liveWidth}px` : (node.attrs.width ?? "auto");
  const caption: string = node.attrs.caption ?? "";

  return (
    <NodeViewWrapper
      style={{
        display: "block",
        textAlign:
          imgAlign === "right" ? "right" : imgAlign === "left" ? "left" : "center",
        marginTop: "0.75rem",
        marginBottom: "0.75rem",
      }}
    >
      <div
        ref={containerRef}
        contentEditable={false}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          if (!isResizing) setIsHovered(false);
        }}
        className={twMerge(
          "relative inline-block max-w-full rounded-[var(--radius-control)] select-none",
          isActive && "ring-2 ring-primary ring-offset-2 ring-offset-surface",
          !isResizing && "transition-shadow duration-150"
        )}
        style={{
          width: resolvedWidth === "auto" ? undefined : resolvedWidth,
          cursor: isResizing ? "ew-resize" : "default",
        }}
      >
        <img
          src={node.attrs.src}
          alt={node.attrs.alt ?? caption ?? "Imagem"}
          draggable={false}
          className="block w-full h-auto rounded-[var(--radius-control)] shadow-[var(--shadow-control)] pointer-events-none"
        />

        {(caption || editingCaption) && (
          <div className="mt-1.5 text-center">
            {editable && editingCaption ? (
              <input
                type="text"
                autoFocus
                value={caption}
                placeholder="Adicionar legenda da imagem..."
                onChange={(e) => updateAttributes({ caption: e.target.value, alt: e.target.value })}
                onBlur={() => setEditingCaption(false)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === "Escape") {
                    e.preventDefault();
                    setEditingCaption(false);
                  }
                }}
                className="w-full rounded-[var(--radius-control)] border border-border bg-surface px-2 py-1 text-center text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus:border-primary"
              />
            ) : (
              <p
                onClick={() => editable && setEditingCaption(true)}
                className={twMerge(
                  "text-xs text-muted-foreground italic",
                  editable && "cursor-pointer hover:text-foreground"
                )}
              >
                {caption}
              </p>
            )}
          </div>
        )}

        {isActive && (
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 rounded-[var(--radius-card)] border border-border bg-surface/95 backdrop-blur-md px-2 py-1 shadow-[var(--shadow-floating)] whitespace-nowrap pointer-events-auto">
            {(["left", "center", "right"] as const).map((a) => (
              <button
                key={a}
                type="button"
                aria-label={
                  a === "left"
                    ? "Alinhar à esquerda"
                    : a === "center"
                      ? "Centralizar"
                      : "Alinhar à direita"
                }
                onMouseDown={(e) => {
                  e.preventDefault();
                  updateAttributes({ align: a });
                }}
                className={twMerge(
                  "h-5.5 w-5.5 rounded flex items-center justify-center text-[11px] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  imgAlign === a
                    ? "bg-primary text-primary-foreground font-bold"
                    : "bg-surface-muted text-foreground hover:bg-surface-hover"
                )}
              >
                {a === "left" ? "←" : a === "center" ? "≡" : "→"}
              </button>
            ))}
            <div className="mx-1 h-4 w-px bg-border" />
            {(["25%", "50%", "75%", "100%"] as const).map((w) => (
              <button
                key={w}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  const pw = containerRef.current?.parentElement?.offsetWidth;
                  if (pw) {
                    updateAttributes({ width: `${Math.round((pw * parseInt(w, 10)) / 100)}px` });
                  } else {
                    updateAttributes({ width: w });
                  }
                }}
                className="h-5.5 rounded bg-surface-muted px-1.5 text-[10px] font-semibold text-foreground hover:bg-surface-hover cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                {w}
              </button>
            ))}
            <div className="mx-1 h-4 w-px bg-border" />
            <button
              type="button"
              title="Editar legenda"
              onMouseDown={(e) => {
                e.preventDefault();
                setEditingCaption(true);
              }}
              className="h-5.5 rounded bg-surface-muted px-1.5 text-[10px] font-medium text-foreground hover:bg-surface-hover cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              Legenda
            </button>
            <button
              type="button"
              aria-label="Remover imagem"
              onMouseDown={(e) => {
                e.preventDefault();
                deleteNode();
              }}
              className="h-5.5 w-5.5 rounded bg-danger-soft text-danger hover:bg-danger/20 flex items-center justify-center text-sm font-bold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              ×
            </button>
          </div>
        )}

        {isActive && (
          <div
            onMouseDown={handleResizeMouseDown}
            title="Arrastar para redimensionar"
            className="absolute bottom-1.5 right-1.5 z-40 flex h-5 w-5 cursor-se-resize items-center justify-center rounded bg-primary text-primary-foreground shadow-[var(--shadow-control)]"
          >
            <svg width="9" height="9" viewBox="0 0 9 9" fill="currentColor">
              <circle cx="1.5" cy="1.5" r="1.1" />
              <circle cx="4.5" cy="4.5" r="1.1" />
              <circle cx="7.5" cy="7.5" r="1.1" />
            </svg>
          </div>
        )}

        {isResizing && liveWidth && (
          <div className="absolute bottom-8 right-1.5 z-40 rounded border border-border bg-surface/95 px-2 py-0.5 font-mono text-[10px] text-foreground shadow-[var(--shadow-control)]">
            {liveWidth}px
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
}

export const ResizableImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (el: HTMLElement) => el.getAttribute("data-width") ?? null,
        renderHTML: (attrs: Record<string, string>) =>
          attrs.width
            ? { "data-width": attrs.width, style: `width: ${attrs.width}; max-width: 100%;` }
            : { style: "max-width: 100%;" },
      },
      align: {
        default: "center",
        parseHTML: (el: HTMLElement) => el.getAttribute("data-align") ?? "center",
        renderHTML: (attrs: Record<string, string>) => ({
          "data-align": attrs.align ?? "center",
        }),
      },
      caption: {
        default: "",
        parseHTML: (el: HTMLElement) => el.getAttribute("data-caption") ?? "",
        renderHTML: (attrs: Record<string, string>) =>
          attrs.caption ? { "data-caption": attrs.caption } : {},
      },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageView);
  },
});
