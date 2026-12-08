"use client";

import { createContext, useContext } from "react";
import type { RichTextContextValue } from "./types";

export const EditorTooltipScopeContext = createContext(false);

export const RichTextEditorContext = createContext<RichTextContextValue | null>(null);

export function useRichTextEditorContext(): RichTextContextValue {
  const ctx = useContext(RichTextEditorContext);
  if (!ctx) {
    throw new Error("useRichTextEditorContext deve ser usado dentro de <RichTextEditor>.");
  }
  return ctx;
}
