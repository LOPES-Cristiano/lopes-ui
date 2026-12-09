"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { Link as LinkIcon, Link2Off, X } from "lucide-react";
import { sanitizeSafeHref } from "../../../utils/sanitize";
import { RichTextControl } from "../Controls";
import { useOutsideClick } from "./useOutsideClick";

export function LinkControl({ editor }: { editor: Editor }) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const closeLink = useCallback(() => setLinkOpen(false), []);
  useOutsideClick(containerRef, linkOpen, closeLink);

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

  return (
    <>
      <div className="relative" ref={containerRef}>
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
    </>
  );
}
