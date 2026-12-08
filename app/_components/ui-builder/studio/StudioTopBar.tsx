"use client";

import React from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import {
  Braces,
  ChevronDown,
  Code2,
  FileJson,
  LayoutDashboard,
  Maximize2,
  Minimize2,
  MousePointer2,
  PanelLeft,
  PanelRight,
  PenTool,
  Play,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import Badge from "@/components/Badge";
import { SORTED_REGISTRY } from "@/app/components/registry";
import Button from "@/components/Button";
import toast from "@/components/Toast";
import { cn } from "@/utils/cn";
import { deepClone } from "../canvas-actions";
import { resolveIcon, STUDIO_PRESETS } from "../catalog-and-defaults";
import type { UICanvasConfig, UIStudioMode } from "../types";

export interface StudioTopBarProps {
  config: UICanvasConfig;
  mode: UIStudioMode;
  isEasyMode: boolean;
  presetsOpen: boolean;
  presetsPos: { top: number; left: number } | null;
  presetsBtnRef: React.RefObject<HTMLButtonElement | null>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  showLeftCatalog: boolean;
  showRightInspector: boolean;
  isFullscreen: boolean;
  setMode: React.Dispatch<React.SetStateAction<UIStudioMode>>;
  setPresetsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setPresetsPos: React.Dispatch<React.SetStateAction<{ top: number; left: number } | null>>;
  setShowJsonModal: React.Dispatch<React.SetStateAction<boolean>>;
  setShowLeftCatalog: React.Dispatch<React.SetStateAction<boolean>>;
  setShowRightInspector: React.Dispatch<React.SetStateAction<boolean>>;
  setIsFullscreen: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  setInlineEditId: React.Dispatch<React.SetStateAction<string | null>>;
  setShowAllCatalogInEasy: React.Dispatch<React.SetStateAction<boolean>>;
  setExperienceMode: React.Dispatch<React.SetStateAction<"easy" | "pro">>;
  updateConfig: (updater: (prev: UICanvasConfig) => UICanvasConfig, commitHistory?: boolean) => void;
  handleDownloadJson: () => void;
  announce: (msg: string) => void;
}

export default function StudioTopBar({
  config,
  mode,
  isEasyMode,
  presetsOpen,
  presetsPos,
  presetsBtnRef,
  fileInputRef,
  showLeftCatalog,
  showRightInspector,
  isFullscreen,
  setMode,
  setPresetsOpen,
  setPresetsPos,
  setShowJsonModal,
  setShowLeftCatalog,
  setShowRightInspector,
  setIsFullscreen,
  setSelectedIds,
  setInlineEditId,
  setShowAllCatalogInEasy,
  setExperienceMode,
  updateConfig,
  handleDownloadJson,
  announce,
}: StudioTopBarProps) {
  return (
    <>
    <header className="min-h-13 h-auto py-1.5 lg:py-0 lg:h-13 shrink-0 border-b border-border bg-surface px-3 flex flex-wrap items-center justify-between gap-2 lg:gap-3 select-none">
      {/* Left: Studio Identity + Editable Title + Templates Trigger */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="h-8 w-8 rounded-[var(--radius-control)] bg-brand text-brand-foreground flex items-center justify-center shadow-[var(--shadow-control)] shrink-0">
          <LayoutDashboard size={16} />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={config.title}
              onChange={(e) =>
                updateConfig((prev) => ({ ...prev, title: e.target.value }), false)
              }
              aria-label="Título da tela no UI Studio"
              className="max-w-[200px] sm:max-w-[260px] truncate rounded-[var(--radius-control)] px-1.5 py-0.5 text-xs sm:text-sm font-bold text-foreground hover:bg-surface-hover focus:bg-background focus:outline-none focus:ring-1 focus:ring-brand"
            />
            {!isEasyMode && (
              <span className="hidden xl:inline-flex items-center rounded-[var(--radius-control)] bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                {config.route}
              </span>
            )}
          </div>
        </div>

        {/* Templates / Presets Dropdown Button */}
        <button
          ref={presetsBtnRef}
          type="button"
          onClick={() => {
            const rect = presetsBtnRef.current?.getBoundingClientRect();
            if (rect) {
              const clampedLeft = Math.max(
                12,
                Math.min(rect.left, window.innerWidth - Math.min(384, window.innerWidth - 24) - 12),
              );
              setPresetsPos({ top: rect.bottom + 6, left: clampedLeft });
            }
            setPresetsOpen((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-brand-border bg-brand-soft hover:bg-brand-soft/80 px-2.5 py-1.5 text-xs font-semibold text-brand-soft-foreground transition-colors duration-150 cursor-pointer shrink-0 active:scale-95"
        >
          <Sparkles size={13} />
          <span className="hidden sm:inline">{isEasyMode ? "Modelos" : "Templates"}</span>
          <ChevronDown size={12} />
        </button>
      </div>

      {/* Center: Spring Animated Mode Switcher */}
      <div className="flex items-center rounded-[var(--radius-card)] bg-surface-muted p-1 gap-0.5 shrink-0">
        {(isEasyMode
          ? ([
              { id: "canvas", label: "Montar Tela", icon: PenTool },
              { id: "preview", label: "Testar Tela", icon: Play },
            ] as const)
          : ([
              { id: "canvas", label: "Canvas 2D", icon: MousePointer2 },
              { id: "preview", label: "Preview Interativo", icon: Play },
              { id: "code", label: "Código TSX", icon: Code2 },
            ] as const)
        ).map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMode(item.id);
                setInlineEditId(null);
              }}
              className={cn(
                "relative rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 transition-colors duration-150 cursor-pointer",
                active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active && (
                <motion.span
                  layoutId="ui-studio-mode-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-[var(--radius-control)] bg-surface shadow-[var(--shadow-control)]"
                />
              )}
              <Icon size={13} className={cn("relative z-10", active && "text-brand")} />
              <span className="relative z-10 hidden md:inline">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Right: Easy/Pro Switcher + Tools + Sidebars & Fullscreen */}
      <div className="flex items-center gap-1.5 shrink-0 overflow-x-auto max-w-full">
        {/* Easy vs Pro Mode Toggle */}
        <div
          role="group"
          aria-label="Nível de interface do estúdio"
          className="inline-flex items-center rounded-[var(--radius-control)] border border-border bg-surface-muted p-0.5 text-[11px] font-semibold"
        >
          <button
            type="button"
            onClick={() => {
              setExperienceMode("easy");
              setShowAllCatalogInEasy(false);
              if (mode === "code") setMode("canvas");
            }}
            title="Modo Fácil: interface limpa estilo Paint, sem termos técnicos"
            className={cn(
              "rounded-[var(--radius-control)] px-2 py-1 inline-flex items-center gap-1 transition-colors duration-150 cursor-pointer",
              isEasyMode
                ? "bg-surface text-brand shadow-[var(--shadow-control)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Wand2 size={11} />
            <span>Fácil</span>
          </button>
          <button
            type="button"
            onClick={() => setExperienceMode("pro")}
            title={`Modo Avançado: réguas, código TSX, JSON, camadas e ${SORTED_REGISTRY.length} componentes`}
            className={cn(
              "rounded-[var(--radius-control)] px-2 py-1 inline-flex items-center gap-1 transition-colors duration-150 cursor-pointer",
              !isEasyMode
                ? "bg-surface text-foreground shadow-[var(--shadow-control)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <SlidersHorizontal size={11} />
            <span>Avançado</span>
          </button>
        </div>

        {!isEasyMode && (
          <>
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Braces size={13} />}
              tooltip="Editar AST JSON do Layout 2D"
              onClick={() => setShowJsonModal(true)}
            >
              <span className="hidden lg:inline">AST JSON</span>
            </Button>

            <button
              type="button"
              title="Importar arquivo .json"
              onClick={() => fileInputRef.current?.click()}
              className="h-8 w-8 rounded-[var(--radius-control)] border border-border hover:bg-surface-hover flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer transition-colors duration-150"
            >
              <Upload size={14} />
            </button>

            <button
              type="button"
              title="Exportar arquivo .json"
              onClick={handleDownloadJson}
              className="h-8 w-8 rounded-[var(--radius-control)] border border-border hover:bg-surface-hover flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer transition-colors duration-150"
            >
              <FileJson size={14} />
            </button>
          </>
        )}

        <div className="hidden lg:block h-5 w-px bg-border mx-0.5" />

        {mode === "canvas" && (
          <div className="hidden lg:flex items-center gap-1.5">
            <button
              type="button"
              title={showLeftCatalog ? "Ocultar Blocos" : "Mostrar Blocos"}
              onClick={() => setShowLeftCatalog((v) => !v)}
              className={cn(
                "h-8 w-8 rounded-[var(--radius-control)] border flex items-center justify-center cursor-pointer transition-colors duration-150",
                showLeftCatalog
                  ? "border-brand-border bg-brand-soft text-brand-soft-foreground"
                  : "border-border text-muted-foreground hover:text-foreground hover:bg-surface-hover",
              )}
            >
              <PanelLeft size={14} />
            </button>
            <button
              type="button"
              title={showRightInspector ? "Ocultar Ajustes" : "Mostrar Ajustes"}
              onClick={() => setShowRightInspector((v) => !v)}
              className={cn(
                "h-8 w-8 rounded-[var(--radius-control)] border flex items-center justify-center cursor-pointer transition-colors duration-150",
                showRightInspector
                  ? "border-brand-border bg-brand-soft text-brand-soft-foreground"
                  : "border-border text-muted-foreground hover:text-foreground hover:bg-surface-hover",
              )}
            >
              <PanelRight size={14} />
            </button>
          </div>
        )}

        <button
          type="button"
          title={isFullscreen ? "Sair da Tela Cheia" : "Expandir em Tela Cheia"}
          onClick={() => setIsFullscreen((v) => !v)}
          className={cn(
            "h-8 w-8 rounded-[var(--radius-control)] border flex items-center justify-center cursor-pointer transition-colors duration-150",
            isFullscreen
              ? "border-brand bg-brand text-brand-foreground"
              : "border-border text-muted-foreground hover:text-foreground hover:bg-surface-hover",
          )}
        >
          {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </div>
    </header>

    {/* Presets Portal Menu */}
    {presetsOpen &&
      presetsPos &&
      typeof document !== "undefined" &&
      createPortal(
        <>
          <div
            className="fixed inset-0 z-[6400]"
            onClick={() => setPresetsOpen(false)}
          />
          <div
            style={{ top: presetsPos.top, left: presetsPos.left }}
            className="fixed z-[6500] w-96 max-w-[calc(100vw-24px)] rounded-[var(--radius-overlay)] border border-border bg-surface shadow-[var(--shadow-overlay)] p-2 space-y-1"
          >
            <div className="px-2.5 py-1.5 border-b border-border flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                {isEasyMode ? "Escolha um Modelo" : "Templates 2D — Lopes UI Studio"}
              </span>
              <Badge label={`${STUDIO_PRESETS.length} modelos`} variant="primary" size="xs" />
            </div>
            {/* Start from Scratch (Blank Canvas) */}
            <button
              type="button"
              onClick={() => {
                updateConfig((prev) => ({
                  ...prev,
                  title: "Minha Nova Tela",
                  elements: [],
                }));
                setSelectedIds([]);
                setPresetsOpen(false);
                announce("Tela em branco pronta para desenhar.");
                toast.success("Tela em branco criada! Arraste ou desenhe seus blocos.");
              }}
              className="w-full text-left rounded-[var(--radius-card)] p-2.5 flex items-start gap-2.5 transition-colors duration-150 cursor-pointer hover:bg-success-soft border border-dashed border-border-strong mb-1"
            >
              <span className="h-8 w-8 rounded-[var(--radius-control)] bg-success-soft text-success flex items-center justify-center shrink-0 mt-0.5">
                <Plus size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-foreground">
                    Tela em Branco (Começar do Zero)
                  </span>
                  <Badge label="Livre" variant="success" size="xs" />
                </div>
                <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                  Folha limpa para arrastar ou desenhar seus próprios blocos.
                </p>
              </div>
            </button>
            {STUDIO_PRESETS.map((preset) => {
              const IconComp = resolveIcon(preset.iconName);
              const isCurrent = config.title === preset.config.title;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    updateConfig(() => deepClone(preset.config));
                    setSelectedIds([]);
                    setPresetsOpen(false);
                    toast.success(`Template "${preset.name}" carregado!`);
                  }}
                  className={cn(
                    "w-full text-left rounded-[var(--radius-card)] p-2.5 flex items-start gap-2.5 transition-colors duration-150 cursor-pointer",
                    isCurrent
                      ? "bg-brand-soft ring-1 ring-brand-border"
                      : "hover:bg-surface-hover",
                  )}
                >
                  <span className="h-8 w-8 rounded-[var(--radius-control)] bg-brand-soft text-brand-soft-foreground flex items-center justify-center shrink-0 mt-0.5">
                    <IconComp size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-foreground truncate">
                        {preset.name}
                      </span>
                      <Badge label={preset.badge} variant="info" size="xs" />
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                      {preset.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </>,
        document.body,
      )}
    </>
  );
}
