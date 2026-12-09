"use client";

import React, { useCallback, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { Image as ImageIcon, Info, Loader2, X } from "lucide-react";
import { sanitizeMediaUrl } from "../../../utils/sanitize";
import { RichTextControl } from "../Controls";
import { useOutsideClick } from "./useOutsideClick";

export function ImagePopoverControl({
  editor,
  onUploadImage,
  uploadingImage,
  onUploadFileTrigger,
}: {
  editor: Editor;
  onUploadImage?: (file: File) => Promise<string> | string;
  uploadingImage?: boolean;
  onUploadFileTrigger: (file: File) => Promise<void>;
}) {
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const closeModal = useCallback(() => setImageModalOpen(false), []);
  useOutsideClick(containerRef, imageModalOpen, closeModal);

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

  return (
    <div className="relative" ref={containerRef}>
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
  );
}
