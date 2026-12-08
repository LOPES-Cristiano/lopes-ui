"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { twMerge } from "tailwind-merge";
import {
  AArrowDown,
  AArrowUp,
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Braces,
  Check,
  ChevronDown,
  Code,
  Code2,
  Columns,
  Copy,
  FileCode2,
  FilePlus2,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Image as ImageIcon,
  Info,
  Italic,
  Link as LinkIcon,
  Link2Off,
  List,
  ListOrdered,
  Loader2,
  Merge,
  Minus,
  Palette,
  PanelTop,
  Pilcrow,
  Printer,
  Quote,
  Redo,
  RemoveFormatting,
  Rows,
  ScissorsLineDashed,
  Search,
  Split,
  SquareCheck,
  Strikethrough,
  Subscript as SubscriptIcon,
  Superscript as SuperscriptIcon,
  Table as TableIcon,
  Trash2,
  Type,
  Underline as UnderlineIcon,
  Undo,
  X,
} from "lucide-react";
import { sanitizeMediaUrl, sanitizeSafeHref } from "../../utils/sanitize";
import { Tooltip, TooltipContent, TooltipTrigger } from "../primitives/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../primitives/select";
import {
  CALLOUT_META,
  DEFAULT_FONT_SIZE,
  FONT_OPTIONS,
  FONT_SIZES,
  HIGHLIGHT_COLORS,
  TEXT_COLORS,
} from "./constants";
import { RichTextControl, ToolbarSeparator } from "./Controls";
import { applyEditorFontSize, clearEditorFontSize } from "./extensions";
import type {
  RichTextCalloutType,
  RichTextSnippet,
  RichTextVariable,
  ToolbarGroup,
} from "./types";

export function Toolbar({
  editor,
  groups,
  variables,
  snippets,
  onUploadImage,
  uploadingImage,
  onUploadFileTrigger,
  allowSourceView,
  sourceMode,
  onToggleSourceMode,
  searchable,
  searchOpen,
  onToggleSearch,
  isDocumentVariant,
  onPrint,
}: {
  editor: Editor;
  groups: ToolbarGroup[];
  variables?: RichTextVariable[];
  snippets?: RichTextSnippet[];
  onUploadImage?: (file: File) => Promise<string> | string;
  uploadingImage?: boolean;
  onUploadFileTrigger: (file: File) => Promise<void>;
  allowSourceView?: boolean;
  sourceMode: boolean;
  onToggleSourceMode: () => void;
  searchable: boolean;
  searchOpen: boolean;
  onToggleSearch: () => void;
  isDocumentVariant: boolean;
  onPrint: () => void;
}) {
  const has = (g: ToolbarGroup) => groups.includes(g);
  const [fontFamilyOpen, setFontFamilyOpen] = useState(false);
  const fontFamilyRef = useRef<HTMLDivElement>(null);
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [highlightPickerOpen, setHighlightPickerOpen] = useState(false);
  const [calloutMenuOpen, setCalloutMenuOpen] = useState(false);
  const [varMenuOpen, setVarMenuOpen] = useState(false);
  const [snippetMenuOpen, setSnippetMenuOpen] = useState(false);
  const [tablePickerOpen, setTablePickerOpen] = useState(false);
  const [hoverTableDim, setHoverTableDim] = useState<{ r: number; c: number }>({ r: 3, c: 3 });
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [copiedHtml, setCopiedHtml] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (fontFamilyRef.current && !fontFamilyRef.current.contains(e.target as globalThis.Node)) {
        setFontFamilyOpen(false);
      }
      if (rootRef.current && !rootRef.current.contains(e.target as globalThis.Node)) {
        setColorPickerOpen(false);
        setHighlightPickerOpen(false);
        setCalloutMenuOpen(false);
        setVarMenuOpen(false);
        setSnippetMenuOpen(false);
        setTablePickerOpen(false);
        setLinkOpen(false);
        setImageModalOpen(false);
      }
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  useEffect(() => {
    const dom = editor.view.dom;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setLinkUrl(editor.getAttributes("link").href ?? "");
        setLinkOpen(true);
      }
    };
    dom.addEventListener("keydown", onKey);
    return () => dom.removeEventListener("keydown", onKey);
  }, [editor]);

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

  const applyLink = useCallback(() => {
    const raw = linkUrl.trim();
    if (!raw) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      const candidate = /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(raw) ? raw : `https://${raw}`;
      const href = sanitizeSafeHref(candidate);
      if (href) {
        const attrs = { href, target: "_blank", rel: "noopener noreferrer" };
        if (editor.state.selection.empty && !editor.isActive("link")) {
          editor
            .chain()
            .focus()
            .insertContent({ type: "text", text: raw, marks: [{ type: "link", attrs }] })
            .run();
        } else {
          editor.chain().focus().extendMarkRange("link").setLink(attrs).run();
        }
      }
    }
    setLinkOpen(false);
    setLinkUrl("");
  }, [editor, linkUrl]);

  const applyImageUrl = useCallback(() => {
    const safeSrc = sanitizeMediaUrl(imageUrl.trim());
    if (!safeSrc) return;
    editor.chain().focus().setImage({ src: safeSrc }).run();
    setImageUrl("");
    setImageModalOpen(false);
  }, [editor, imageUrl]);

  const handleImageFile = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      await onUploadFileTrigger(file);
      e.target.value = "";
      setImageModalOpen(false);
    },
    [onUploadFileTrigger]
  );

  const hasVariables = Boolean(variables && variables.length > 0);
  const hasSnippets = Boolean(snippets && snippets.length > 0);
  const showTools = has("tools") || Boolean(allowSourceView) || isDocumentVariant;
  const after = (...rest: ToolbarGroup[]) => rest.some(has);

  return (
    <div
      ref={rootRef}
      className="relative flex flex-wrap items-center gap-0.5 p-1.5 select-none"
    >
      {has("history") && (
        <>
          <RichTextControl
            icon={Undo}
            label="Desfazer (Ctrl+Z)"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={sourceMode || !editor.can().undo()}
          />
          <RichTextControl
            icon={Redo}
            label="Refazer (Ctrl+Y)"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={sourceMode || !editor.can().redo()}
          />
          {after(
            "font",
            "block",
            "inline",
            "format",
            "align",
            "list",
            "callout",
            "link",
            "table",
            "media"
          ) && <ToolbarSeparator />}
        </>
      )}

      {has("font") && !sourceMode && (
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
            <RichTextControl
              icon={AArrowDown}
              label="Diminuir fonte"
              onClick={decreaseFontSize}
            />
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
          {after(
            "block",
            "inline",
            "format",
            "align",
            "list",
            "callout",
            "link",
            "table",
            "media"
          ) && <ToolbarSeparator />}
        </>
      )}

      {has("block") && !sourceMode && (
        <>
          <RichTextControl
            icon={Pilcrow}
            label="Parágrafo"
            onClick={() => editor.chain().focus().setParagraph().run()}
            active={editor.isActive("paragraph")}
          />
          <RichTextControl
            icon={Heading1}
            label="Título 1"
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            active={editor.isActive("heading", { level: 1 })}
          />
          <RichTextControl
            icon={Heading2}
            label="Título 2"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            active={editor.isActive("heading", { level: 2 })}
          />
          <RichTextControl
            icon={Heading3}
            label="Título 3"
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            active={editor.isActive("heading", { level: 3 })}
          />
          <RichTextControl
            icon={FileCode2}
            label="Bloco de Código"
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            active={editor.isActive("codeBlock")}
          />
          {after("inline", "format", "align", "list", "callout", "link", "table", "media") && (
            <ToolbarSeparator />
          )}
        </>
      )}

      {has("inline") && !sourceMode && (
        <>
          <RichTextControl
            icon={Bold}
            label="Negrito (Ctrl+B)"
            onClick={() => editor.chain().focus().toggleBold().run()}
            active={editor.isActive("bold")}
          />
          <RichTextControl
            icon={Italic}
            label="Itálico (Ctrl+I)"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            active={editor.isActive("italic")}
          />
          <RichTextControl
            icon={UnderlineIcon}
            label="Sublinhado (Ctrl+U)"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            active={editor.isActive("underline")}
          />
          <RichTextControl
            icon={Strikethrough}
            label="Tachado"
            onClick={() => editor.chain().focus().toggleStrike().run()}
            active={editor.isActive("strike")}
          />
          <RichTextControl
            icon={SubscriptIcon}
            label="Subscrito"
            onClick={() => editor.chain().focus().toggleSubscript().run()}
            active={editor.isActive("subscript")}
          />
          <RichTextControl
            icon={SuperscriptIcon}
            label="Sobrescrito"
            onClick={() => editor.chain().focus().toggleSuperscript().run()}
            active={editor.isActive("superscript")}
          />
          <RichTextControl
            icon={Code}
            label="Código inline"
            onClick={() => editor.chain().focus().toggleCode().run()}
            active={editor.isActive("code")}
          />
          <RichTextControl
            icon={RemoveFormatting}
            label="Limpar formatação"
            onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
          />
          {after("format", "align", "list", "callout", "link", "table", "media") && (
            <ToolbarSeparator />
          )}
        </>
      )}

      {has("format") && !sourceMode && (
        <>
          <div className="relative">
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

          <div className="relative">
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
          {after("align", "list", "callout", "link", "table", "media") && <ToolbarSeparator />}
        </>
      )}

      {has("align") && !sourceMode && (
        <>
          <RichTextControl
            icon={AlignLeft}
            label="Alinhar à esquerda"
            onClick={() => editor.chain().focus().setTextAlign("left").run()}
            active={editor.isActive({ textAlign: "left" })}
          />
          <RichTextControl
            icon={AlignCenter}
            label="Centralizar"
            onClick={() => editor.chain().focus().setTextAlign("center").run()}
            active={editor.isActive({ textAlign: "center" })}
          />
          <RichTextControl
            icon={AlignRight}
            label="Alinhar à direita"
            onClick={() => editor.chain().focus().setTextAlign("right").run()}
            active={editor.isActive({ textAlign: "right" })}
          />
          <RichTextControl
            icon={AlignJustify}
            label="Justificar"
            onClick={() => editor.chain().focus().setTextAlign("justify").run()}
            active={editor.isActive({ textAlign: "justify" })}
          />
          {after("list", "callout", "link", "table", "media") && <ToolbarSeparator />}
        </>
      )}

      {has("list") && !sourceMode && (
        <>
          <RichTextControl
            icon={List}
            label="Lista com marcadores"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            active={editor.isActive("bulletList")}
          />
          <RichTextControl
            icon={ListOrdered}
            label="Lista numerada"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            active={editor.isActive("orderedList")}
          />
          <RichTextControl
            icon={SquareCheck}
            label="Checklist de tarefas"
            onClick={() => editor.chain().focus().toggleTaskList().run()}
            active={editor.isActive("taskList")}
          />
          <RichTextControl
            icon={Quote}
            label="Citação"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            active={editor.isActive("blockquote")}
          />
          <RichTextControl
            icon={Minus}
            label="Separador horizontal"
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
          />
          {isDocumentVariant && (
            <RichTextControl
              icon={ScissorsLineDashed}
              label="Inserir quebra de página"
              onClick={() =>
                editor
                  .chain()
                  .focus()
                  .insertContent([{ type: "pageBreak" }, { type: "paragraph" }])
                  .run()
              }
            />
          )}
          {after("callout", "link", "table", "media") && <ToolbarSeparator />}
        </>
      )}

      {has("callout") && !sourceMode && (
        <>
          <div className="relative">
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
          {after("link", "table", "media") && <ToolbarSeparator />}
        </>
      )}

      {has("link") && !sourceMode && (
        <>
          <div className="relative">
            <RichTextControl
              icon={LinkIcon}
              label="Inserir ou editar link (Ctrl+K)"
              onClick={() => {
                setLinkUrl(editor.getAttributes("link").href ?? "");
                setLinkOpen((p) => !p);
              }}
              active={editor.isActive("link") || linkOpen}
            />
            {linkOpen && (
              <div className="absolute left-0 top-full mt-1.5 z-50 flex w-64 items-center gap-1.5 rounded-[var(--radius-card)] border border-border bg-surface p-2 shadow-[var(--shadow-floating)] animate-in fade-in duration-150">
                <input
                  autoFocus
                  type="url"
                  placeholder="https://exemplo.com.br"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      applyLink();
                    }
                    if (e.key === "Escape") setLinkOpen(false);
                  }}
                  className="flex-1 rounded-[var(--radius-control)] border border-border bg-surface-muted px-2 py-1 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus:border-primary"
                />
                <button
                  type="button"
                  onClick={applyLink}
                  className="rounded bg-primary px-2 py-1 text-xs font-bold text-primary-foreground hover:bg-primary/90 cursor-pointer"
                >
                  OK
                </button>
                <button
                  type="button"
                  aria-label="Fechar"
                  onClick={() => setLinkOpen(false)}
                  className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
          {editor.isActive("link") && (
            <RichTextControl
              icon={Link2Off}
              label="Remover link"
              onClick={() => editor.chain().focus().unsetLink().run()}
            />
          )}
          {after("table", "media") && <ToolbarSeparator />}
        </>
      )}

      {has("table") && !sourceMode && (
        <>
          <div className="relative">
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
          {has("media") && <ToolbarSeparator />}
        </>
      )}

      {has("media") && !sourceMode && (
        <div className="relative">
          <RichTextControl
            icon={uploadingImage ? Loader2 : ImageIcon}
            label="Inserir imagem"
            onClick={() => setImageModalOpen((p) => !p)}
            disabled={uploadingImage}
            className={uploadingImage ? "[&_svg]:animate-spin" : undefined}
          />
          {imageModalOpen && (
            <div className="absolute left-0 top-full mt-1.5 z-50 w-72 space-y-2.5 rounded-[var(--radius-card)] border border-border bg-surface p-3 shadow-[var(--shadow-floating)] animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground">Inserir Imagem</span>
                <button
                  type="button"
                  aria-label="Fechar"
                  onClick={() => setImageModalOpen(false)}
                  className="text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              {!onUploadImage && (
                <div className="flex items-start gap-2 rounded-[var(--radius-control)] border border-warning-border bg-warning-soft p-2">
                  <Info size={12} className="mt-0.5 shrink-0 text-warning" />
                  <p className="text-[10px] leading-relaxed text-warning-soft-foreground">
                    Sem <code>onUploadImage</code>, arquivos locais são embutidos em base64.
                  </p>
                </div>
              )}
              <div>
                <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
                  Upload do dispositivo:
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFile}
                  className="w-full cursor-pointer text-xs text-muted-foreground file:mr-2 file:rounded-md file:border-0 file:bg-primary/10 file:px-2 file:py-1 file:text-xs file:font-semibold file:text-primary hover:file:bg-primary/20"
                />
              </div>
              <div className="border-t border-border pt-2">
                <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
                  Ou via URL externa:
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="url"
                    placeholder="https://.../imagem.png"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        applyImageUrl();
                      }
                    }}
                    className="flex-1 rounded-[var(--radius-control)] border border-border bg-surface-muted px-2 py-1 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={applyImageUrl}
                    className="rounded bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground hover:bg-primary/90 cursor-pointer"
                  >
                    OK
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dynamic Variables & Snippets */}
      {(hasVariables || hasSnippets) && !sourceMode && (
        <>
          <ToolbarSeparator />
          {hasVariables && (
            <div className="relative">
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
                        <span className="text-[10px] text-muted-foreground">
                          Ex.: {v.example}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {hasSnippets && (
            <div className="relative">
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
      )}

      {/* Search, Copy, Print & Source Tools */}
      {(searchable || showTools) && (
        <>
          <ToolbarSeparator />
          {searchable && !sourceMode && (
            <RichTextControl
              icon={Search}
              label="Buscar e substituir (Ctrl+F)"
              active={searchOpen}
              onClick={onToggleSearch}
            />
          )}
          {showTools && (
            <>
              <RichTextControl
                icon={copiedHtml ? Check : Copy}
                label={copiedHtml ? "Texto copiado!" : "Copiar texto"}
                onClick={() => {
                  navigator.clipboard?.writeText(editor.getText());
                  setCopiedHtml(true);
                  setTimeout(() => setCopiedHtml(false), 1600);
                }}
              />
              {isDocumentVariant && (
                <RichTextControl
                  icon={Printer}
                  label="Imprimir documento"
                  onClick={onPrint}
                />
              )}
              {allowSourceView && (
                <RichTextControl
                  icon={Code2}
                  label={sourceMode ? "Voltar ao editor visual" : "Editar código HTML"}
                  active={sourceMode}
                  onClick={onToggleSourceMode}
                >
                  <span className="text-[10px] font-mono">HTML</span>
                </RichTextControl>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
