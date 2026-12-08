"use client";

import React, { useRef } from "react";
import { Paperclip, X } from "lucide-react";
import { sanitizeSafeHref } from "../../utils/sanitize";
import { formatFileSizeShort } from "./constants";
import type { RichTextAttachment } from "./types";

export function AttachmentsBar({
  attachments,
  onAddAttachment,
  onRemoveAttachment,
  readOnly,
  disabled,
}: {
  attachments: RichTextAttachment[];
  onAddAttachment?: (file: File) => Promise<void> | void;
  onRemoveAttachment?: (id: string) => Promise<void> | void;
  readOnly: boolean;
  disabled: boolean;
}) {
  const attachInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-border bg-surface-muted/30 px-3 py-2">
      {attachments.map((att) => {
        const displayName = att.fileName || att.name || "Anexo";
        const formattedSize = formatFileSizeShort(att.fileSize ?? att.size);
        const safeAttUrl = sanitizeSafeHref(att.url);
        return (
          <div
            key={att.id}
            className="inline-flex max-w-[260px] items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-surface pl-2.5 pr-1 py-1 text-xs"
          >
            <Paperclip size={12} className="shrink-0 text-muted-foreground" />
            {safeAttUrl ? (
              <a
                href={safeAttUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate font-medium text-foreground hover:underline"
              >
                {displayName}
              </a>
            ) : (
              <span className="truncate font-medium text-foreground">{displayName}</span>
            )}
            {formattedSize ? (
              <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                ({formattedSize})
              </span>
            ) : null}
            {att.isPending ? (
              <span className="shrink-0 rounded bg-warning/15 px-1 py-0.5 text-[9px] font-semibold text-warning">
                Novo
              </span>
            ) : null}
            {onRemoveAttachment && !readOnly && !disabled && (
              <button
                type="button"
                aria-label={`Remover anexo ${displayName}`}
                onClick={() => void onRemoveAttachment(att.id)}
                className="ml-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
              >
                <X size={11} />
              </button>
            )}
          </div>
        );
      })}

      {onAddAttachment && !readOnly && !disabled && (
        <>
          <input
            ref={attachInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={async (e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              for (const f of files) {
                await onAddAttachment(f);
              }
            }}
          />
          <button
            type="button"
            onClick={() => attachInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-dashed border-border-strong px-2.5 py-1 text-xs font-medium text-muted-foreground hover:border-primary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer"
          >
            <Paperclip size={12} />
            <span>Anexar arquivo</span>
          </button>
        </>
      )}
    </div>
  );
}
