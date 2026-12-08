"use client";

import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import { Color } from "@tiptap/extension-color";
import FontFamily from "@tiptap/extension-font-family";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import CharacterCount from "@tiptap/extension-character-count";
import Placeholder from "@tiptap/extension-placeholder";
import { Underline } from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Highlight from "@tiptap/extension-highlight";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import Typography from "@tiptap/extension-typography";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import { twMerge } from "tailwind-merge";
import {
  FileText,
  Loader2,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useAccessControl } from "../useAccessControl";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";
import { escapeHtml, sanitizeRichHtml } from "../../utils/sanitize";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../primitives/tooltip";
import { AttachmentsBar } from "./AttachmentsBar";
import { PRESET_GROUPS } from "./constants";
import {
  EditorTooltipScopeContext,
  RichTextEditorContext,
  useRichTextEditorContext,
} from "./context";
import {
  RichTextContentArea,
  RichTextControl,
  RichTextControlsGroup,
  RichTextToolbarContainer,
} from "./Controls";
import {
  CalloutExtension,
  FontSizeExtension,
  MergeTagExtension,
  PageBreakExtension,
  ResizableImage,
} from "./extensions";
import { BubbleMenu, CommandPalette } from "./FloatingMenus";
import { SearchReplaceBar } from "./SearchReplaceBar";
import { buildSlashItems } from "./slashCommands";
import { Toolbar } from "./Toolbar";
import type {
  PaletteState,
  RichTextContextValue,
  RichTextEditorProps,
  RichTextVariable,
  ToolbarGroup,
} from "./types";

export type {
  RichTextAttachment,
  RichTextCalloutType,
  RichTextControlProps,
  RichTextEditorProps,
  RichTextEditorRef,
  RichTextSnippet,
  RichTextToolbarPreset,
  RichTextVariable,
  RichTextVariant,
  ToolbarGroup,
} from "./types";
export {
  RichTextContentArea,
  RichTextControl,
  RichTextControlsGroup,
  RichTextToolbarContainer,
  useRichTextEditorContext,
};

function RichTextEditorBase({
  value,
  defaultValue,
  onChange,
  placeholder = "Escreva aqui ou digite '/' para comandos...",
  minHeight = "10rem",
  maxHeight = "32rem",
  disabled = false,
  readOnly = false,
  error = false,
  size = "md",
  showCount = false,
  maxLength,
  toolbar,
  toolbarPreset = "standard",
  stickyToolbar = false,
  bubbleMenu = true,
  slashCommands = true,
  searchable = true,
  allowSourceView = false,
  variables,
  snippets,
  onUploadImage,
  attachments = [],
  onAddAttachment,
  onRemoveAttachment,
  showAttachments = false,
  onRegisterInsertHandler,
  documentTitle,
  variant = "default",
  className,
  editorClassName,
  componentId,
  hideIfDenied = false,
  children,
  ref,
}: RichTextEditorProps) {
  const { canAccess } = useAccessControl();
  const hasPermission = !componentId || canAccess(componentId);
  const effectiveDisabled = disabled || (!hasPermission && !hideIfDenied);

  const [fullscreen, setFullscreen] = useState(false);
  const [sourceMode, setSourceMode] = useState(false);
  const [rawHtml, setRawHtml] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [docZoom, setDocZoom] = useState<number>(100);

  // Search & Replace state
  const [searchOpen, setSearchOpen] = useState(false);
  const [replaceOpen, setReplaceOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [activeMatchIdx, setActiveMatchIdx] = useState(0);

  // Floating Bubble Menu state
  const [bubbleCoords, setBubbleCoords] = useState<{ top: number; left: number } | null>(null);

  // Slash (`/`) & Merge-Tag (`{{`) Floating Palette state
  const [paletteState, setPaletteState] = useState<PaletteState | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);

  const isMinimal = variant === "minimal" || variant === "notion";
  const isDocument = variant === "document";
  const isBorderless = variant === "borderless";
  const isFilled = variant === "filled";

  const resolvedGroups = useMemo<ToolbarGroup[]>(() => {
    if (toolbar) return toolbar;
    if (isDocument) return PRESET_GROUPS.document;
    return PRESET_GROUPS[toolbarPreset] ?? PRESET_GROUPS.standard;
  }, [toolbar, toolbarPreset, isDocument]);

  const slashItems = useMemo(
    () => buildSlashItems(true, variables, snippets),
    [variables, snippets]
  );

  const filteredSlashItems = useMemo(() => {
    if (!paletteState || paletteState.mode !== "slash") return [];
    const q = paletteState.query.trim().toLowerCase();
    if (!q) return slashItems;
    return slashItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.includes(q))
    );
  }, [paletteState, slashItems]);

  const filteredVariables = useMemo(() => {
    if (!paletteState || paletteState.mode !== "variable" || !variables) return [];
    const q = paletteState.query.trim().toLowerCase();
    if (!q) return variables;
    return variables.filter(
      (v) => v.key.toLowerCase().includes(q) || v.label.toLowerCase().includes(q)
    );
  }, [paletteState, variables]);

  // Ref bridge so ProseMirror handleKeyDown always sees latest palette state
  const paletteHandlerRef = useRef<(event: KeyboardEvent) => boolean>(() => false);

  const uploadOrReadImage = useCallback(
    async (file: File): Promise<string | null> => {
      if (onUploadImage) {
        setUploadingImage(true);
        try {
          const url = await onUploadImage(file);
          return url || null;
        } finally {
          setUploadingImage(false);
        }
      }
      return await new Promise<string | null>((resolve) => {
        const reader = new FileReader();
        reader.onload = () =>
          resolve(typeof reader.result === "string" ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
    },
    [onUploadImage]
  );

  const editor = useEditor({
    editorProps: {
      handleKeyDown(_view, event) {
        if (paletteHandlerRef.current(event)) {
          return true;
        }
        if (
          searchable &&
          (event.ctrlKey || event.metaKey) &&
          !event.shiftKey &&
          event.key.toLowerCase() === "f"
        ) {
          event.preventDefault();
          setSearchOpen(true);
          return true;
        }
        if (
          searchable &&
          (event.ctrlKey || event.metaKey) &&
          event.key.toLowerCase() === "h"
        ) {
          event.preventDefault();
          setSearchOpen(true);
          setReplaceOpen(true);
          return true;
        }
        return false;
      },
      handlePaste(view, event) {
        const files = Array.from(event.clipboardData?.files ?? []).filter((f) =>
          f.type.startsWith("image/")
        );
        if (!files.length) return false;
        event.preventDefault();
        files.forEach((file) => {
          void uploadOrReadImage(file).then((src) => {
            if (!src) return;
            const node = view.state.schema.nodes.image?.create({ src });
            if (node) view.dispatch(view.state.tr.replaceSelectionWith(node));
          });
        });
        return true;
      },
      handleDrop(view, event) {
        const files = Array.from((event as DragEvent).dataTransfer?.files ?? []).filter(
          (f) => f.type.startsWith("image/")
        );
        if (!files.length) return false;
        event.preventDefault();
        const coords = view.posAtCoords({ left: event.clientX, top: event.clientY });
        files.forEach((file) => {
          void uploadOrReadImage(file).then((src) => {
            if (!src) return;
            const node = view.state.schema.nodes.image?.create({ src });
            if (!node) return;
            const tr =
              coords?.pos !== undefined
                ? view.state.tr.insert(coords.pos, node)
                : view.state.tr.replaceSelectionWith(node);
            view.dispatch(tr);
          });
        });
        return true;
      },
    },
    extensions: [
      StarterKit.configure({
        underline: false,
        link: false,
        bulletList: { keepMarks: true, keepAttributes: false },
        orderedList: { keepMarks: true, keepAttributes: false },
      }),
      Underline,
      FontSizeExtension,
      Color,
      FontFamily,
      Highlight.configure({ multicolor: true }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
          class: "text-primary underline font-medium cursor-pointer",
        },
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      ResizableImage.configure({ allowBase64: true }),
      CalloutExtension,
      PageBreakExtension,
      MergeTagExtension,
      Subscript,
      Superscript,
      Typography,
      TaskList,
      TaskItem.configure({ nested: true, HTMLAttributes: { class: "task-item" } }),
      CharacterCount.configure({ limit: maxLength }),
      Placeholder.configure({ placeholder }),
    ],
    content: value ?? defaultValue ?? "",
    editable: !effectiveDisabled && !readOnly,
    onUpdate({ editor: ed }) {
      onChange?.(ed.getHTML());
    },
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
  });

  // Upload trigger for toolbar file input
  const handleToolbarImageUpload = useCallback(
    async (file: File) => {
      if (!editor) return;
      const src = await uploadOrReadImage(file);
      if (src) {
        editor.chain().focus().setImage({ src }).run();
      }
    },
    [editor, uploadOrReadImage]
  );

  // Sync controlled value
  useEffect(() => {
    if (!editor || value === undefined) return;
    if (editor.getHTML() !== value) {
      editor.commands.setContent(value);
    }
  }, [editor, value]);

  useEffect(() => {
    editor?.setEditable(!effectiveDisabled && !readOnly);
  }, [editor, effectiveDisabled, readOnly]);

  // Imperative Ref & Insert Handler registration
  const insertContentFn = useCallback(
    (content: string) => {
      if (!editor) return;
      editor.chain().focus().insertContent(content).run();
    },
    [editor]
  );

  useEffect(() => {
    if (!editor || !onRegisterInsertHandler) return;
    onRegisterInsertHandler(insertContentFn);
  }, [editor, onRegisterInsertHandler, insertContentFn]);

  useImperativeHandle(
    ref,
    () => ({
      editor,
      insertContent: insertContentFn,
      insertVariable: (variable: RichTextVariable | string) => {
        if (!editor) return;
        const key = typeof variable === "string" ? variable : variable.key;
        const label = typeof variable === "string" ? undefined : variable.label;
        editor
          .chain()
          .focus()
          .insertContent([
            { type: "mergeTag", attrs: { key, label: label ?? null } },
            { type: "text", text: " " },
          ])
          .run();
      },
      insertPageBreak: () => {
        editor
          ?.chain()
          .focus()
          .insertContent([{ type: "pageBreak" }, { type: "paragraph" }])
          .run();
      },
      focus: () => {
        editor?.commands.focus();
      },
      clear: () => {
        editor?.commands.clearContent(true);
      },
      getHTML: () => editor?.getHTML() ?? "",
      getText: () => editor?.getText() ?? "",
    }),
    [editor, insertContentFn]
  );

  // Update Bubble Menu & Slash / Variable Palette coordinates on transactions
  useEffect(() => {
    if (!editor) return;

    const updateFloatingMenus = () => {
      if (!editor.isEditable || sourceMode || !wrapperRef.current) {
        setBubbleCoords(null);
        setPaletteState(null);
        return;
      }

      const wrapperRect = wrapperRef.current.getBoundingClientRect();
      const { state, view } = editor;
      const { selection } = state;
      const { from, to, empty } = selection;

      // 1) Bubble Selection Menu
      if (
        bubbleMenu &&
        !empty &&
        to - from > 0 &&
        !editor.isActive("codeBlock") &&
        !editor.isActive("image")
      ) {
        try {
          const start = view.coordsAtPos(from);
          const end = view.coordsAtPos(to);
          const centerX = (start.left + end.right) / 2 - wrapperRect.left;
          const topY = Math.min(start.top, end.top) - wrapperRect.top - 44;
          const clampedLeft = Math.max(
            12,
            Math.min(centerX - 135, Math.max(12, wrapperRect.width - 285))
          );
          setBubbleCoords({
            top: topY < 8 ? Math.max(start.bottom, end.bottom) - wrapperRect.top + 8 : topY,
            left: clampedLeft,
          });
        } catch {
          setBubbleCoords(null);
        }
      } else {
        setBubbleCoords(null);
      }

      // 2) Slash Command (`/`) & Variable (`{{`) Autocomplete
      if (!empty) {
        setPaletteState(null);
        return;
      }

      const $from = selection.$from;
      if (!$from.parent.isTextblock || editor.isActive("codeBlock")) {
        setPaletteState(null);
        return;
      }

      const textBefore = $from.parent.textBetween(0, $from.parentOffset, "\0", "\0");

      // Variable `{{` trigger
      if (variables && variables.length > 0) {
        const varMatch = /\{\{([a-zA-Z0-9_.-]*)$/.exec(textBefore);
        if (varMatch) {
          try {
            const caret = view.coordsAtPos(from);
            const rangeFrom = from - varMatch[0].length;
            setPaletteState((prev) => ({
              mode: "variable",
              query: varMatch[1],
              range: { from: rangeFrom, to: from },
              coords: {
                top: caret.bottom - wrapperRect.top + 6,
                left: Math.max(
                  12,
                  Math.min(caret.left - wrapperRect.left, wrapperRect.width - 260)
                ),
              },
              selectedIndex:
                prev?.mode === "variable" && prev.query === varMatch[1] ? prev.selectedIndex : 0,
            }));
            return;
          } catch {
            // ignore
          }
        }
      }

      // Slash `/` trigger (start of block or preceded by space)
      if (slashCommands) {
        const slashMatch = /(?:^|\s)\/([a-zA-Z0-9À-ÿ_-]*)$/.exec(textBefore);
        if (slashMatch) {
          try {
            const caret = view.coordsAtPos(from);
            const slashTokenLen = slashMatch[1].length + 1; // `/` + query
            const rangeFrom = from - slashTokenLen;
            setPaletteState((prev) => ({
              mode: "slash",
              query: slashMatch[1],
              range: { from: rangeFrom, to: from },
              coords: {
                top: caret.bottom - wrapperRect.top + 6,
                left: Math.max(
                  12,
                  Math.min(caret.left - wrapperRect.left, wrapperRect.width - 275)
                ),
              },
              selectedIndex:
                prev?.mode === "slash" && prev.query === slashMatch[1] ? prev.selectedIndex : 0,
            }));
            return;
          } catch {
            // ignore
          }
        }
      }

      setPaletteState(null);
    };

    editor.on("selectionUpdate", updateFloatingMenus);
    editor.on("transaction", updateFloatingMenus);
    editor.on("blur", () => {
      // Delay slightly so mousedown on floating menu buttons fires first
      setTimeout(() => {
        if (!editor.isFocused) {
          setBubbleCoords(null);
          setPaletteState(null);
        }
      }, 150);
    });

    return () => {
      editor.off("selectionUpdate", updateFloatingMenus);
      editor.off("transaction", updateFloatingMenus);
    };
  }, [editor, bubbleMenu, slashCommands, variables, sourceMode]);

  // Apply selected Slash Item or Variable
  const executePaletteSelection = useCallback(
    (index: number) => {
      if (!editor || !paletteState) return;
      if (paletteState.mode === "slash") {
        const item = filteredSlashItems[index];
        if (!item) return;
        editor.chain().focus().deleteRange(paletteState.range).run();
        item.action(editor);
        setPaletteState(null);
      } else {
        const v = filteredVariables[index];
        if (!v) return;
        editor
          .chain()
          .focus()
          .deleteRange(paletteState.range)
          .insertContent([
            { type: "mergeTag", attrs: { key: v.key, label: v.label } },
            { type: "text", text: " " },
          ])
          .run();
        setPaletteState(null);
      }
    },
    [editor, paletteState, filteredSlashItems, filteredVariables]
  );

  // Sync keyboard navigation ref for Slash / Variable palette
  useEffect(() => {
    paletteHandlerRef.current = (event: KeyboardEvent) => {
      if (!paletteState) return false;
      const listLen =
        paletteState.mode === "slash"
          ? filteredSlashItems.length
          : filteredVariables.length;
      if (event.key === "Escape") {
        event.preventDefault();
        setPaletteState(null);
        return true;
      }
      if (listLen === 0) return false;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setPaletteState((prev) =>
          prev ? { ...prev, selectedIndex: (prev.selectedIndex + 1) % listLen } : null
        );
        return true;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setPaletteState((prev) =>
          prev
            ? { ...prev, selectedIndex: (prev.selectedIndex - 1 + listLen) % listLen }
            : null
        );
        return true;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        event.preventDefault();
        executePaletteSelection(paletteState.selectedIndex);
        return true;
      }
      return false;
    };
  }, [paletteState, filteredSlashItems.length, filteredVariables.length, executePaletteSelection]);

  // Escape exits fullscreen + lock body scroll when fullscreen
  useBodyScrollLock(fullscreen);
  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !paletteState) {
        e.preventDefault();
        e.stopPropagation();
        setFullscreen(false);
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [fullscreen, paletteState]);

  // Search Matches inside ProseMirror Doc
  const searchMatches = useMemo(() => {
    if (!editor || !searchOpen || !searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    const matches: { from: number; to: number }[] = [];
    editor.state.doc.descendants((node, pos) => {
      if (!node.isText || !node.text) return;
      const lower = node.text.toLowerCase();
      let idx = lower.indexOf(q);
      while (idx !== -1) {
        matches.push({ from: pos + idx, to: pos + idx + q.length });
        idx = lower.indexOf(q, idx + Math.max(1, q.length));
      }
    });
    return matches;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, searchOpen, searchQuery, editor?.state.doc]);

  const jumpToSearchMatch = useCallback(
    (index: number) => {
      if (!editor || searchMatches.length === 0) return;
      const safe = ((index % searchMatches.length) + searchMatches.length) % searchMatches.length;
      setActiveMatchIdx(safe);
      const target = searchMatches[safe];
      editor.chain().focus().setTextSelection(target).scrollIntoView().run();
    },
    [editor, searchMatches]
  );

  const handleReplaceCurrent = useCallback(() => {
    if (!editor || searchMatches.length === 0) return;
    const safe = Math.min(activeMatchIdx, searchMatches.length - 1);
    const target = searchMatches[safe];
    editor
      .chain()
      .focus()
      .insertContentAt({ from: target.from, to: target.to }, replaceText)
      .run();
  }, [editor, searchMatches, activeMatchIdx, replaceText]);

  const handleReplaceAll = useCallback(() => {
    if (!editor || searchMatches.length === 0) return;
    const { tr } = editor.state;
    // Replace from end to start so positions stay valid
    for (let i = searchMatches.length - 1; i >= 0; i--) {
      const m = searchMatches[i];
      if (replaceText) {
        tr.insertText(replaceText, m.from, m.to);
      } else {
        tr.delete(m.from, m.to);
      }
    }
    editor.view.dispatch(tr);
  }, [editor, searchMatches, replaceText]);

  // Toggle HTML Source Mode
  const handleToggleSourceMode = useCallback(() => {
    if (!editor) return;
    if (!sourceMode) {
      setRawHtml(editor.getHTML());
      setSourceMode(true);
    } else {
      const cleanHtml = sanitizeRichHtml(rawHtml);
      editor.commands.setContent(cleanHtml);
      onChange?.(cleanHtml);
      setSourceMode(false);
    }
  }, [editor, sourceMode, rawHtml, onChange]);

  // Print Document helper
  const handlePrint = useCallback(() => {
    if (!editor || typeof window === "undefined") return;
    const printWin = window.open("", "_blank", "width=860,height=960");
    if (!printWin) return;
    const title = escapeHtml(documentTitle || "Documento");
    const safeBodyHtml = sanitizeRichHtml(editor.getHTML());
    printWin.document.write(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    @page { size: A4; margin: 20mm; }
    body { font-family: Inter, system-ui, -apple-system, sans-serif; color: #18181b; line-height: 1.6; font-size: 11pt; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0; }
    th, td { border: 1px solid #d4d4d8; padding: 6px 10px; text-align: left; }
    th { background: #f4f4f5; }
    blockquote { border-left: 3px solid #a1a1aa; margin: 10px 0; padding-left: 12px; color: #52525b; }
    div[data-callout] { border: 1px solid #e4e4e7; border-left: 4px solid #18181b; border-radius: 6px; padding: 10px 12px; margin: 10px 0; }
    div[data-page-break] { page-break-after: always; break-after: page; height: 0; visibility: hidden; }
    img { max-width: 100%; height: auto; }
  </style>
</head>
<body>${safeBodyHtml}</body>
</html>`);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 150);
  }, [editor, documentTitle]);

  if (!hasPermission && hideIfDenied) return null;

  const charCount = editor?.storage.characterCount.characters() ?? 0;
  const wordCount = editor?.storage.characterCount.words() ?? 0;
  const atLimit = maxLength !== undefined && charCount >= maxLength;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const paddingBySize =
    size === "sm" ? "px-3 py-2 text-xs" : size === "lg" ? "px-6 py-5 text-base" : "px-4 py-3 text-sm";

  const containerCls = twMerge(
    "relative flex flex-col text-sm transition-colors duration-150",
    !isBorderless &&
      !isMinimal &&
      "rounded-[var(--radius-card)] border bg-surface text-foreground shadow-[var(--shadow-control)]",
    !isBorderless &&
      !isMinimal &&
      (error
        ? "border-danger focus-within:ring-2 focus-within:ring-danger/20"
        : "border-border focus-within:border-border-strong"),
    isFilled && "bg-surface-muted/60 focus-within:bg-surface",
    (isBorderless || isMinimal) && "bg-transparent border-0 shadow-none",
    (effectiveDisabled || readOnly) && "opacity-70",
    className,
    fullscreen && "fixed inset-0 z-[8500] !rounded-none !max-h-none bg-surface"
  );

  if (!editor) {
    return (
      <div
        data-component-id={componentId}
        className={containerCls}
        style={{ minHeight }}
      />
    );
  }

  const ctxValue: RichTextContextValue = {
    editor,
    disabled: effectiveDisabled,
    readOnly,
  };

  // Custom compound mode (`<RichTextEditor><RichTextEditor.Toolbar>...</RichTextEditor>`)
  if (children) {
    return (
      <RichTextEditorContext.Provider value={ctxValue}>
        <div ref={wrapperRef} data-component-id={componentId} className={containerCls}>
          {children}
        </div>
      </RichTextEditorContext.Provider>
    );
  }

  return (
    <TooltipProvider delayDuration={240} skipDelayDuration={120}>
      <EditorTooltipScopeContext.Provider value={true}>
        <RichTextEditorContext.Provider value={ctxValue}>
          <div
            ref={wrapperRef}
            data-component-id={componentId}
            data-floating-open={fullscreen || Boolean(paletteState) ? "true" : undefined}
            className={containerCls}
          >
            {/* Top Toolbar (hidden in minimal/notion mode unless fullscreen) */}
            {!readOnly && (!isMinimal || fullscreen) && (
              <div
                className={twMerge(
                  "relative border-b border-border bg-surface-muted/50",
                  !isBorderless && !isMinimal && !fullscreen && "rounded-t-[var(--radius-card)]",
                  stickyToolbar && "sticky top-0 z-30 backdrop-blur-md bg-surface/90"
                )}
              >
                <div className="pr-9">
                  <Toolbar
                    editor={editor}
                    groups={resolvedGroups}
                    variables={variables}
                    snippets={snippets}
                    onUploadImage={onUploadImage}
                    uploadingImage={uploadingImage}
                    onUploadFileTrigger={handleToolbarImageUpload}
                    allowSourceView={allowSourceView}
                    sourceMode={sourceMode}
                    onToggleSourceMode={handleToggleSourceMode}
                    searchable={searchable}
                    searchOpen={searchOpen}
                    onToggleSearch={() => setSearchOpen((p) => !p)}
                    isDocumentVariant={isDocument}
                    onPrint={handlePrint}
                  />
                </div>
                <Tooltip disableHoverableContent>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-label={fullscreen ? "Sair da tela cheia" : "Tela cheia"}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setFullscreen((p) => !p)}
                      className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
                    >
                      {fullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    {fullscreen ? "Sair da tela cheia (Esc)" : "Tela cheia"}
                  </TooltipContent>
                </Tooltip>
              </div>
            )}

            {/* Document A4 Header Bar (Zoom + Title) */}
            {isDocument && !sourceMode && (
              <div className="flex items-center justify-between gap-2 border-b border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText size={13} className="text-primary shrink-0" />
                  <span className="truncate font-medium text-foreground">
                    {documentTitle || "Documento A4"}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label="Reduzir zoom"
                    onClick={() => setDocZoom((z) => Math.max(75, z - 10))}
                    className="rounded p-1 hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
                  >
                    <ZoomOut size={13} />
                  </button>
                  <span className="w-10 text-center font-mono text-[11px]">{docZoom}%</span>
                  <button
                    type="button"
                    aria-label="Aumentar zoom"
                    onClick={() => setDocZoom((z) => Math.min(130, z + 10))}
                    className="rounded p-1 hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
                  >
                    <ZoomIn size={13} />
                  </button>
                </div>
              </div>
            )}

            {/* Search & Replace Bar */}
            {searchOpen && !sourceMode && (
              <SearchReplaceBar
                searchQuery={searchQuery}
                onSearchQueryChange={(val) => {
                  setSearchQuery(val);
                  setActiveMatchIdx(0);
                }}
                replaceText={replaceText}
                onReplaceTextChange={setReplaceText}
                replaceOpen={replaceOpen}
                onToggleReplace={() => setReplaceOpen((p) => !p)}
                matchCount={searchMatches.length}
                activeMatchIdx={activeMatchIdx}
                readOnly={readOnly}
                onJumpToMatch={jumpToSearchMatch}
                onReplaceCurrent={handleReplaceCurrent}
                onReplaceAll={handleReplaceAll}
                onClose={(refocusEditor) => {
                  setSearchOpen(false);
                  if (refocusEditor) editor.commands.focus();
                }}
              />
            )}

            {/* Floating Selection Bubble Menu */}
            {bubbleCoords && !readOnly && !effectiveDisabled && !sourceMode && (
              <BubbleMenu editor={editor} coords={bubbleCoords} />
            )}

            {/* Floating Slash Command (`/`) or Variable (`{{`) Palette */}
            {paletteState && !readOnly && !effectiveDisabled && !sourceMode && (
              <CommandPalette
                paletteState={paletteState}
                filteredSlashItems={filteredSlashItems}
                filteredVariables={filteredVariables}
                onHoverIndex={(idx) =>
                  setPaletteState((prev) => (prev ? { ...prev, selectedIndex: idx } : null))
                }
                onSelectIndex={executePaletteSelection}
              />
            )}

            {/* Main Editor Area: Source HTML vs A4 Document vs Standard WYSIWYG */}
            {sourceMode ? (
              <textarea
                value={rawHtml}
                onChange={(e) => {
                  setRawHtml(e.target.value);
                  onChange?.(e.target.value);
                }}
                spellCheck={false}
                className="flex-1 w-full resize-none bg-surface-muted p-4 font-mono text-xs leading-relaxed text-foreground focus:outline-none"
                style={fullscreen ? { minHeight: "16rem" } : { minHeight, maxHeight }}
              />
            ) : isDocument ? (
              <div
                className="flex-1 overflow-auto bg-surface-muted/80 p-3 sm:p-6"
                style={fullscreen ? { minHeight: 0 } : { minHeight, maxHeight }}
              >
                <div
                  className="mx-auto w-full max-w-[794px] rounded-sm border border-border bg-surface shadow-[var(--shadow-card)] transition-transform origin-top"
                  style={{
                    minHeight: "24rem",
                    zoom: `${docZoom}%`,
                  }}
                >
                  <EditorContent
                    editor={editor}
                    className={twMerge(
                      "rte-content px-6 py-7 sm:px-12 sm:py-10 focus:outline-none text-foreground prose prose-sm max-w-none dark:prose-invert",
                      editorClassName
                    )}
                  />
                </div>
              </div>
            ) : (
              <EditorContent
                editor={editor}
                className={twMerge(
                  "rte-content flex-1 focus:outline-none text-foreground prose prose-sm max-w-none dark:prose-invert overflow-auto",
                  paddingBySize,
                  editorClassName
                )}
                style={fullscreen ? { minHeight: 0 } : { minHeight, maxHeight }}
              />
            )}

            {/* Optional Attachments Footer Bar */}
            {(showAttachments || attachments.length > 0 || Boolean(onAddAttachment)) && (
              <AttachmentsBar
                attachments={attachments}
                onAddAttachment={onAddAttachment}
                onRemoveAttachment={onRemoveAttachment}
                readOnly={readOnly}
                disabled={effectiveDisabled}
              />
            )}

            {/* Word / Character Count Status Bar */}
            {(showCount || fullscreen || uploadingImage) && (
              <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-muted/30 px-3 py-1.5 text-[11px] text-muted-foreground">
                <div className="flex items-center gap-2">
                  {uploadingImage && (
                    <span className="inline-flex items-center gap-1 text-primary font-medium">
                      <Loader2 size={11} className="animate-spin" />
                      Enviando imagem...
                    </span>
                  )}
                  {slashCommands && !readOnly && !uploadingImage && (
                    <span className="hidden sm:inline text-[10.5px] opacity-75">
                      Dica: digite{" "}
                      <kbd className="rounded border border-border px-1 font-mono">/</kbd> para
                      blocos
                      {variables?.length ? (
                        <>
                          {" "}
                          ou{" "}
                          <kbd className="rounded border border-border px-1 font-mono">{"{{"}</kbd>{" "}
                          para variáveis
                        </>
                      ) : null}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span>~{readMinutes} min de leitura</span>
                  <span>
                    {wordCount} {wordCount === 1 ? "palavra" : "palavras"}
                  </span>
                  <span className={twMerge(atLimit && "font-semibold text-danger")}>
                    {charCount}
                    {maxLength !== undefined ? ` / ${maxLength}` : ""} caracteres
                  </span>
                </div>
              </div>
            )}
          </div>
        </RichTextEditorContext.Provider>
      </EditorTooltipScopeContext.Provider>
    </TooltipProvider>
  );
}

// Attach @mantine/tiptap-style compound subcomponents
export const RichTextEditor = Object.assign(RichTextEditorBase, {
  Toolbar: RichTextToolbarContainer,
  ControlsGroup: RichTextControlsGroup,
  Control: RichTextControl,
  Content: RichTextContentArea,
});

export default RichTextEditor;
