"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlignCenterVertical,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignStartVertical,
  Columns3,
  Copy,
  Crosshair,
  Grid3X3,
  Group,
  Hand,
  HelpCircle,
  Layers,
  Minus,
  MousePointer2,
  PenTool,
  Pin,
  Plus,
  Redo2,
  Trash2,
  Undo2,
} from "lucide-react";
import { cn } from "@/utils/cn";
import type { AlignMode } from "../canvas-actions";
import { CATALOG_BY_TYPE, resolveIcon } from "../catalog-and-defaults";
import { PAINT_DRAW_TOOLS } from "../easy-mode-config";
import type { UICanvasConfig, UIComponentType, UIStudioMode } from "../types";
import { QUICK_PRIMITIVES } from "./constants";

export interface StudioSubToolbarProps {
  mode: UIStudioMode;
  isEasyMode: boolean;
  config: UICanvasConfig;
  history: { past: UICanvasConfig[]; future: UICanvasConfig[] };
  activeTool: "select" | "pan" | "draw";
  drawToolType: UIComponentType | null;
  isDrawMode: boolean;
  keepDrawTool: boolean;
  spacePressed: boolean;
  isPanMode: boolean;
  showFloatingLayers: boolean;
  selectedIds: string[];
  showWireframe: boolean;
  zoom: number;
  setActiveTool: React.Dispatch<React.SetStateAction<"select" | "pan" | "draw">>;
  setDrawToolType: React.Dispatch<React.SetStateAction<UIComponentType | null>>;
  setKeepDrawTool: React.Dispatch<React.SetStateAction<boolean>>;
  setShowFloatingLayers: React.Dispatch<React.SetStateAction<boolean>>;
  setShowWireframe: React.Dispatch<React.SetStateAction<boolean>>;
  setShowShortcutsModal: React.Dispatch<React.SetStateAction<boolean>>;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  updateConfig: (updater: (prev: UICanvasConfig) => UICanvasConfig, commitHistory?: boolean) => void;
  handleUndo: () => void;
  handleRedo: () => void;
  handleSelectDrawTool: (type: UIComponentType) => void;
  handleAddComponentAt: (type: UIComponentType, x?: number, y?: number) => void;
  handleAlign: (mode: AlignMode, forceArtboard?: boolean) => void;
  handleDistribute: (axis: "H" | "V") => void;
  handleGroup: () => void;
  handleDuplicateSelected: () => void;
  handleDeleteSelected: () => void;
  fitZoomToViewport: () => void;
}

export default function StudioSubToolbar({
  mode,
  isEasyMode,
  config,
  history,
  activeTool,
  drawToolType,
  isDrawMode,
  keepDrawTool,
  spacePressed,
  isPanMode,
  showFloatingLayers,
  selectedIds,
  showWireframe,
  zoom,
  setActiveTool,
  setDrawToolType,
  setKeepDrawTool,
  setShowFloatingLayers,
  setShowWireframe,
  setShowShortcutsModal,
  setZoom,
  updateConfig,
  handleUndo,
  handleRedo,
  handleSelectDrawTool,
  handleAddComponentAt,
  handleAlign,
  handleDistribute,
  handleGroup,
  handleDuplicateSelected,
  handleDeleteSelected,
  fitZoomToViewport,
}: StudioSubToolbarProps) {
  return (
    <>
    {mode === "canvas" && isEasyMode && (
      <div className="min-h-11 h-auto py-1 shrink-0 border-b border-border bg-surface-muted/95 px-3 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar select-none">
        {/* Left: Undo/Redo + Select/Pan */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={history.past.length === 0}
            onClick={handleUndo}
            title="Desfazer (Ctrl+Z)"
            aria-label="Desfazer"
            className="h-8 w-8 rounded-[var(--radius-control)] border border-border bg-surface flex items-center justify-center text-foreground hover:border-brand-border disabled:opacity-35 cursor-pointer active:scale-95 transition-colors duration-150"
          >
            <Undo2 size={14} />
          </button>
          <button
            type="button"
            disabled={history.future.length === 0}
            onClick={handleRedo}
            title="Refazer (Ctrl+Y)"
            aria-label="Refazer"
            className="h-8 w-8 rounded-[var(--radius-control)] border border-border bg-surface flex items-center justify-center text-foreground hover:border-brand-border disabled:opacity-35 cursor-pointer active:scale-95 transition-colors duration-150"
          >
            <Redo2 size={14} />
          </button>

          <div className="h-5 w-px bg-border mx-0.5" />

          <div className="inline-flex rounded-[var(--radius-card)] border border-border bg-surface p-0.5 gap-0.5">
            <button
              type="button"
              title="Selecionar e mover blocos (V)"
              onClick={() => {
                setActiveTool("select");
                setDrawToolType(null);
              }}
              className={cn(
                "h-7 px-2.5 rounded-[var(--radius-control)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors duration-150 active:scale-95",
                activeTool === "select" && !spacePressed
                  ? "bg-brand text-brand-foreground shadow-[var(--shadow-control)]"
                  : "text-muted-foreground hover:text-foreground hover:bg-surface-hover",
              )}
            >
              <MousePointer2 size={13} />
              <span className="hidden sm:inline">Mover</span>
            </button>
            <button
              type="button"
              title="Arrastar a tela (ou segure Espaço)"
              onClick={() => {
                setActiveTool("pan");
                setDrawToolType(null);
              }}
              className={cn(
                "h-7 px-2 rounded-[var(--radius-control)] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors duration-150 active:scale-95",
                isPanMode
                  ? "bg-brand text-brand-foreground shadow-[var(--shadow-control)]"
                  : "text-muted-foreground hover:text-foreground hover:bg-surface-hover",
              )}
            >
              <Hand size={13} />
            </button>
          </div>
        </div>

        {/* Center: Paint-style Draw-to-Create Shape Tools */}
        <div className="flex items-center gap-1 rounded-[var(--radius-card)] border border-border bg-surface px-1.5 py-1 shadow-[var(--shadow-control)] shrink-0">
          <span className="hidden 2xl:inline-flex items-center gap-1 px-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <PenTool size={11} className="text-brand" />
            Desenhar:
          </span>
          {PAINT_DRAW_TOOLS.map((tool) => {
            const ToolIcon = resolveIcon(tool.iconName);
            const isActive = activeTool === "draw" && drawToolType === tool.type;
            return (
              <button
                key={tool.type}
                type="button"
                title={`${tool.hint} — clique e arraste na tela!`}
                onClick={() => handleSelectDrawTool(tool.type)}
                className={cn(
                  "h-7 rounded-[var(--radius-control)] px-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors duration-150 active:scale-95",
                  isActive
                    ? "bg-brand text-brand-foreground shadow-[var(--shadow-control)]"
                    : "text-foreground hover:bg-brand-soft hover:text-brand-soft-foreground",
                )}
              >
                <ToolIcon size={13} />
                <span className="hidden md:inline">{tool.label}</span>
              </button>
            );
          })}

          {isDrawMode && (
            <>
              <div className="h-4 w-px bg-border mx-0.5" />
              <button
                type="button"
                onClick={() => setKeepDrawTool((v) => !v)}
                title={
                  keepDrawTool
                    ? "Ferramenta fixada: desenhe vários blocos seguidos"
                    : "Fixar ferramenta para desenhar vários seguidos"
                }
                className={cn(
                  "h-7 px-2 rounded-[var(--radius-control)] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors duration-150",
                  keepDrawTool
                    ? "bg-warning-soft text-warning-soft-foreground"
                    : "text-muted-foreground hover:bg-surface-hover",
                )}
              >
                <Pin size={12} />
                <span className="hidden lg:inline">{keepDrawTool ? "Fixado" : "Fixar"}</span>
              </button>
            </>
          )}
        </div>

        {/* Right: Simple Zoom + Clear */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="inline-flex items-center rounded-[var(--radius-control)] border border-border bg-surface">
            <button
              type="button"
              title="Afastar zoom"
              aria-label="Afastar zoom"
              onClick={() => setZoom((z) => Math.max(0.25, Number((z - 0.1).toFixed(2))))}
              className="h-8 w-7 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer transition-colors duration-150"
            >
              <Minus size={13} />
            </button>
            <button
              type="button"
              title="Ajustar tela ao tamanho da janela"
              onClick={fitZoomToViewport}
              onDoubleClick={() => setZoom(1)}
              className="h-8 px-2 text-xs font-semibold text-foreground hover:text-brand cursor-pointer transition-colors duration-150"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              title="Aproximar zoom"
              aria-label="Aproximar zoom"
              onClick={() => setZoom((z) => Math.min(3, Number((z + 0.1).toFixed(2))))}
              className="h-8 w-7 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer transition-colors duration-150"
            >
              <Plus size={13} />
            </button>
          </div>
        </div>
      </div>
    )}

    {mode === "canvas" && !isEasyMode && (
      <div className="h-10 shrink-0 border-b border-border bg-surface-muted/95 px-3 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar select-none">
        {/* Left: History, Layers Panel, Tool Switcher & Quick Primitives */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={history.past.length === 0}
            onClick={handleUndo}
            title={`Desfazer (Ctrl+Z) · ${history.past.length} ações`}
            className="h-7 w-7 rounded-[var(--radius-control)] border border-border bg-surface flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-brand-border disabled:opacity-35 cursor-pointer transition-colors duration-150"
          >
            <Undo2 size={13} />
          </button>
          <button
            type="button"
            disabled={history.future.length === 0}
            onClick={handleRedo}
            title={`Refazer (Ctrl+Y) · ${history.future.length} ações`}
            className="h-7 w-7 rounded-[var(--radius-control)] border border-border bg-surface flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-brand-border disabled:opacity-35 cursor-pointer transition-colors duration-150"
          >
            <Redo2 size={13} />
          </button>

          <div className="h-4 w-px bg-border mx-0.5" />

          {/* Tool Switcher: Select (V) vs Hand Pan (H) */}
          <div className="inline-flex rounded-[var(--radius-control)] border border-border bg-surface p-0.5">
            <button
              type="button"
              title="Ferramenta Seleção e Laço (V)"
              onClick={() => setActiveTool("select")}
              className={cn(
                "h-6 w-6 rounded-[calc(var(--radius-control)-2px)] flex items-center justify-center cursor-pointer transition-colors duration-150",
                !isPanMode
                  ? "bg-brand text-brand-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <MousePointer2 size={12} />
            </button>
            <button
              type="button"
              title="Ferramenta Mão / Panorâmica (H ou Espaço)"
              onClick={() => setActiveTool("pan")}
              className={cn(
                "h-6 w-6 rounded-[calc(var(--radius-control)-2px)] flex items-center justify-center cursor-pointer transition-colors duration-150",
                isPanMode
                  ? "bg-brand text-brand-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Hand size={12} />
            </button>
          </div>

          {/* Floating Layers Outline Toggle */}
          <button
            type="button"
            onClick={() => setShowFloatingLayers((v) => !v)}
            className={cn(
              "h-7 rounded-[var(--radius-control)] border px-2 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors duration-150",
              showFloatingLayers
                ? "border-brand bg-brand-soft text-brand-soft-foreground"
                : "border-border bg-surface text-foreground hover:border-brand-border",
            )}
          >
            <Layers size={12} />
            <span>Camadas</span>
            <span className="rounded bg-surface-muted px-1 text-[10px] font-mono">
              {config.elements.length}
            </span>
          </button>

          <div className="h-4 w-px bg-border mx-0.5 hidden xl:block" />

          {/* Quick-Add Primitives Strip */}
          <div className="hidden xl:flex items-center gap-1">
            {QUICK_PRIMITIVES.map((qp) => {
              const QIcon = resolveIcon(qp.icon);
              return (
                <button
                  key={qp.type}
                  type="button"
                  title={`Inserir ${CATALOG_BY_TYPE[qp.type].label}`}
                  onClick={() => handleAddComponentAt(qp.type)}
                  className="h-7 rounded-[var(--radius-control)] border border-border bg-surface text-foreground hover:border-brand-border hover:text-brand px-2 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors duration-150"
                >
                  <QIcon size={11} />
                  <span>{qp.short}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center/Right: Contextual Selection Bar + Grid/Wireframe/Zoom */}
        <div className="flex items-center gap-1.5 shrink-0">
          <AnimatePresence initial={false}>
            {selectedIds.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.12 }}
                className="flex items-center gap-1 rounded-[var(--radius-control)] border border-info-border bg-info-soft px-2 py-0.5"
              >
                <span className="text-[10px] font-bold text-info-soft-foreground pr-1">
                  {selectedIds.length} sel.
                </span>
                <button
                  type="button"
                  title="Alinhar à Esquerda"
                  onClick={() => handleAlign("left")}
                  className="h-6 w-6 rounded hover:bg-info/15 flex items-center justify-center text-info-soft-foreground cursor-pointer transition-colors duration-150"
                >
                  <AlignStartVertical size={12} />
                </button>
                <button
                  type="button"
                  title="Centralizar Horizontalmente"
                  onClick={() => handleAlign("center")}
                  className="h-6 w-6 rounded hover:bg-info/15 flex items-center justify-center text-info-soft-foreground cursor-pointer transition-colors duration-150"
                >
                  <AlignCenterVertical size={12} />
                </button>
                <button
                  type="button"
                  title="Alinhar à Direita"
                  onClick={() => handleAlign("right")}
                  className="h-6 w-6 rounded hover:bg-info/15 flex items-center justify-center text-info-soft-foreground cursor-pointer transition-colors duration-150"
                >
                  <AlignEndVertical size={12} />
                </button>
                {selectedIds.length >= 3 && (
                  <button
                    type="button"
                    title="Distribuir Espaçamento Horizontal"
                    onClick={() => handleDistribute("H")}
                    className="h-6 w-6 rounded hover:bg-info/15 flex items-center justify-center text-info-soft-foreground cursor-pointer transition-colors duration-150"
                  >
                    <AlignHorizontalDistributeCenter size={12} />
                  </button>
                )}
                {selectedIds.length >= 2 && (
                  <button
                    type="button"
                    title="Agrupar (Ctrl+G)"
                    onClick={handleGroup}
                    className="h-6 w-6 rounded hover:bg-info/15 flex items-center justify-center text-info-soft-foreground cursor-pointer transition-colors duration-150"
                  >
                    <Group size={12} />
                  </button>
                )}
                <button
                  type="button"
                  title="Duplicar (Ctrl+D)"
                  onClick={handleDuplicateSelected}
                  className="h-6 w-6 rounded hover:bg-info/15 flex items-center justify-center text-info-soft-foreground cursor-pointer transition-colors duration-150"
                >
                  <Copy size={12} />
                </button>
                <button
                  type="button"
                  title="Remover (Delete)"
                  onClick={handleDeleteSelected}
                  className="h-6 w-6 rounded hover:bg-danger-soft flex items-center justify-center text-danger cursor-pointer transition-colors duration-150"
                >
                  <Trash2 size={12} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Wireframe Outlines Toggle */}
          <button
            type="button"
            title="Modo Raio-X / Wireframe & IDs RBAC"
            onClick={() => setShowWireframe((v) => !v)}
            className={cn(
              "h-7 rounded-[var(--radius-control)] border px-2 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors duration-150",
              showWireframe
                ? "border-brand bg-brand-soft text-brand-soft-foreground"
                : "border-border bg-surface text-muted-foreground hover:text-foreground",
            )}
          >
            <Crosshair size={12} />
            <span className="hidden sm:inline">Raio-X</span>
          </button>

          {/* 12-Col Layout Grid Toggle */}
          <button
            type="button"
            title="Sobrepor Grade de 12 Colunas Responsiva"
            onClick={() =>
              updateConfig(
                (prev) => ({
                  ...prev,
                  layoutGrid: { ...prev.layoutGrid, enabled: !prev.layoutGrid.enabled },
                }),
                false,
              )
            }
            className={cn(
              "h-7 rounded-[var(--radius-control)] border px-2 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors duration-150",
              config.layoutGrid.enabled
                ? "border-danger-border bg-danger-soft text-danger-soft-foreground"
                : "border-border bg-surface text-muted-foreground hover:text-foreground",
            )}
          >
            <Columns3 size={12} />
            <span className="hidden sm:inline">12 Col</span>
          </button>

          {/* Snap Grid Cycle Button */}
          <button
            type="button"
            title="Alternar Passo da Grade Magnética (Snap)"
            onClick={() => {
              const cycle = [1, 4, 8, 16, 24];
              const next = cycle[(cycle.indexOf(config.snapGrid) + 1) % cycle.length] || 8;
              updateConfig((prev) => ({ ...prev, snapGrid: next }), false);
            }}
            className="h-7 rounded-[var(--radius-control)] border border-border bg-surface px-2 text-[11px] font-mono text-foreground inline-flex items-center gap-1 cursor-pointer hover:border-brand-border transition-colors duration-150"
          >
            <Grid3X3 size={12} className="text-brand" />
            <span>{config.snapGrid}px</span>
          </button>

          {/* Zoom Controls */}
          <div className="inline-flex items-center rounded-[var(--radius-control)] border border-border bg-surface">
            <button
              type="button"
              title="Reduzir Zoom (Ctrl -)"
              onClick={() => setZoom((z) => Math.max(0.25, Number((z - 0.1).toFixed(2))))}
              className="h-7 w-6 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer transition-colors duration-150"
            >
              <Minus size={12} />
            </button>
            <button
              type="button"
              title="Clique para ajustar à janela (Ctrl+0) · Duplo-clique para 100%"
              onClick={fitZoomToViewport}
              onDoubleClick={() => setZoom(1)}
              className="h-7 px-1.5 text-[11px] font-mono font-semibold text-foreground hover:text-brand cursor-pointer transition-colors duration-150"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              title="Ampliar Zoom (Ctrl +)"
              onClick={() => setZoom((z) => Math.min(5, Number((z + 0.1).toFixed(2))))}
              className="h-7 w-6 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer transition-colors duration-150"
            >
              <Plus size={12} />
            </button>
          </div>

          {/* Shortcuts Reference Trigger */}
          <button
            type="button"
            title="Atalhos de Teclado (? ou F1)"
            onClick={() => setShowShortcutsModal(true)}
            className="h-7 w-7 rounded-[var(--radius-control)] border border-border bg-surface flex items-center justify-center text-muted-foreground hover:text-brand cursor-pointer transition-colors duration-150"
          >
            <HelpCircle size={13} />
          </button>
        </div>
      </div>
    )}
    </>
  );
}
