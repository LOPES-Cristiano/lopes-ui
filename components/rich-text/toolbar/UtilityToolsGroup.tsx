"use client";

import React, { useEffect, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { Check, Code2, Copy, Printer, Search } from "lucide-react";
import { RichTextControl } from "../Controls";

export function UtilityToolsGroup({
  editor,
  searchable,
  searchOpen,
  onToggleSearch,
  showTools,
  allowSourceView,
  sourceMode,
  onToggleSourceMode,
  isDocumentVariant,
  onPrint,
}: {
  editor: Editor;
  searchable: boolean;
  searchOpen: boolean;
  onToggleSearch: () => void;
  showTools: boolean;
  allowSourceView?: boolean;
  sourceMode: boolean;
  onToggleSourceMode: () => void;
  isDocumentVariant: boolean;
  onPrint: () => void;
}) {
  const [copiedHtml, setCopiedHtml] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  return (
    <>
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
              if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
              copyTimerRef.current = setTimeout(() => setCopiedHtml(false), 1600);
            }}
          />
          {isDocumentVariant && (
            <RichTextControl icon={Printer} label="Imprimir documento" onClick={onPrint} />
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
  );
}
