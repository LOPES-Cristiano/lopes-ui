"use client";

import React from "react";
import { Copy, Download } from "lucide-react";
import Button from "@/components/Button";
import CodeEditor from "@/components/CodeEditor";
import toast from "@/components/Toast";
import { cn } from "@/utils/cn";
import type { UICanvasConfig, UICodeExportMode } from "../types";

export interface StudioCodeModeProps {
  config: UICanvasConfig;
  codeExportMode: UICodeExportMode;
  generatedTsx: string;
  setCodeExportMode: React.Dispatch<React.SetStateAction<UICodeExportMode>>;
  handleDownloadTsx: () => void;
}

export default function StudioCodeMode({
  config,
  codeExportMode,
  generatedTsx,
  setCodeExportMode,
  handleDownloadTsx,
}: StudioCodeModeProps) {
  return (
    <div className="flex-1 min-h-0 flex flex-col bg-background p-3 sm:p-4 gap-3 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-border bg-surface shadow-[var(--shadow-card)] px-3 sm:px-4 py-2.5">
        <div className="flex w-full sm:w-auto flex-col sm:flex-row sm:items-center gap-2">
          <span className="text-xs font-bold text-foreground">
            Estratégia de Layout TSX:
          </span>
          <div className="grid grid-cols-1 sm:inline-flex rounded-[var(--radius-control)] bg-surface-muted p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setCodeExportMode("responsive")}
              className={cn(
                "rounded-[var(--radius-control)] px-3 py-1.5 sm:py-1 text-left sm:text-center transition-colors duration-150 cursor-pointer",
                codeExportMode === "responsive"
                  ? "bg-surface text-brand shadow-[var(--shadow-control)]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Auto-Grid 12 Colunas Responsivo
            </button>
            <button
              type="button"
              onClick={() => setCodeExportMode("canvas2d")}
              className={cn(
                "rounded-[var(--radius-control)] px-3 py-1.5 sm:py-1 text-left sm:text-center transition-colors duration-150 cursor-pointer",
                codeExportMode === "canvas2d"
                  ? "bg-surface text-brand shadow-[var(--shadow-control)]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Canvas 2D Pixel-Perfect (X, Y)
            </button>
          </div>
        </div>

        <div className="flex w-full sm:w-auto flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Copy size={13} />}
            onClick={() => {
              navigator.clipboard.writeText(generatedTsx);
              toast.success("Código TSX copiado para a área de transferência!");
            }}
          >
            Copiar TSX
          </Button>
          <Button
            size="sm"
            variant="primary"
            leftIcon={<Download size={13} />}
            onClick={handleDownloadTsx}
          >
            Baixar {config.exportName || "Page"}.tsx
          </Button>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <CodeEditor
          value={generatedTsx}
          readOnly
          language="typescript"
          allowLanguageChange={false}
          title={`app${config.route}/page.tsx — ${config.elements.filter((e) => !e.hidden).length} componentes Lopes UI`}
          filename={`${config.exportName || "LopesScreenPage"}.tsx`}
          height="100%"
          showToolbar
          showStatusBar
          showLineNumbers
          showCopy
          showSearch
        />
      </div>
    </div>
  );
}
