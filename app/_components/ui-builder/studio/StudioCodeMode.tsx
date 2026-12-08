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
    <div className="flex-1 min-h-0 flex flex-col bg-zinc-50 dark:bg-zinc-950 p-4 gap-3 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
            Estratégia de Layout TSX:
          </span>
          <div className="inline-flex rounded-lg bg-zinc-100 dark:bg-zinc-800 p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setCodeExportMode("responsive")}
              className={cn(
                "rounded-md px-3 py-1 transition-colors duration-150 cursor-pointer",
                codeExportMode === "responsive"
                  ? "bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-2xs"
                  : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200",
              )}
            >
              Auto-Grid 12 Colunas Responsivo
            </button>
            <button
              type="button"
              onClick={() => setCodeExportMode("canvas2d")}
              className={cn(
                "rounded-md px-3 py-1 transition-colors duration-150 cursor-pointer",
                codeExportMode === "canvas2d"
                  ? "bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-2xs"
                  : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200",
              )}
            >
              Canvas 2D Pixel-Perfect (X, Y)
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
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
