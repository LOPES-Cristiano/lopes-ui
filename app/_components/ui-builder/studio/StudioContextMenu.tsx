"use client";

import React from "react";
import { createPortal } from "react-dom";
import {
  Check,
  Copy,
  Edit3,
  EyeOff,
  Group,
  Lock,
  Scissors,
  Trash2,
  Ungroup,
  Unlock,
} from "lucide-react";
import { deepClone } from "../canvas-actions";
import { CATALOG_BY_TYPE, resolveIcon } from "../catalog-and-defaults";
import { getEditablePrimaryPropKey } from "../ElementRenderer";
import type { UICanvasConfig, UICanvasElement, UIComponentType } from "../types";
import { QUICK_PRIMITIVES, type ContextMenuState } from "./constants";

export interface StudioContextMenuProps {
  contextMenu: ContextMenuState | null;
  config: UICanvasConfig;
  selectedIds: string[];
  clipboard: UICanvasElement[];
  setContextMenu: React.Dispatch<React.SetStateAction<ContextMenuState | null>>;
  setInlineEditId: React.Dispatch<React.SetStateAction<string | null>>;
  setClipboard: React.Dispatch<React.SetStateAction<UICanvasElement[]>>;
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  updateConfig: (updater: (prev: UICanvasConfig) => UICanvasConfig, commitHistory?: boolean) => void;
  handleDuplicateSelected: () => void;
  handleDeleteSelected: () => void;
  handleGroup: () => void;
  handleUngroup: () => void;
  handleMoveLayer: (dir: "UP" | "DOWN", extreme?: boolean) => void;
  handlePasteAt: (x?: number, y?: number) => void;
  handleAddComponentAt: (type: UIComponentType, x?: number, y?: number) => void;
}

export default function StudioContextMenu({
  contextMenu,
  config,
  selectedIds,
  clipboard,
  setContextMenu,
  setInlineEditId,
  setClipboard,
  setSelectedIds,
  updateConfig,
  handleDuplicateSelected,
  handleDeleteSelected,
  handleGroup,
  handleUngroup,
  handleMoveLayer,
  handlePasteAt,
  handleAddComponentAt,
}: StudioContextMenuProps) {
  return (
    <>
    {contextMenu &&
      typeof document !== "undefined" &&
      createPortal(
        <div
          style={{
            left: Math.min(contextMenu.clientX, window.innerWidth - 248),
            top: Math.min(contextMenu.clientY, window.innerHeight - 340),
          }}
          onMouseDown={(e) => e.stopPropagation()}
          className="fixed z-[6600] w-60 rounded-[var(--radius-overlay)] border border-border bg-surface text-foreground shadow-[var(--shadow-overlay)] p-1.5 text-xs select-none"
        >
          {contextMenu.targetId ? (
            <>
              {(() => {
                const targetEl = config.elements.find((e) => e.id === contextMenu.targetId);
                if (!targetEl) return null;
                const canEditInline = Boolean(getEditablePrimaryPropKey(targetEl.type));
                return (
                  <>
                    <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground truncate border-b border-border mb-1">
                      {targetEl.name}
                    </div>
                    {canEditInline && !targetEl.locked && (
                      <button
                        type="button"
                        onClick={() => {
                          setInlineEditId(targetEl.id);
                          setContextMenu(null);
                        }}
                        className="w-full rounded-[var(--radius-control)] px-2.5 py-1.5 flex items-center justify-between hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Edit3 size={13} className="text-brand" />
                          Editar Texto Inline
                        </span>
                        <span className="text-[10px] text-muted-foreground">2×Clique</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        handleDuplicateSelected();
                        setContextMenu(null);
                      }}
                      className="w-full rounded-[var(--radius-control)] px-2.5 py-1.5 flex items-center justify-between hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Copy size={13} />
                        Duplicar
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">Ctrl+D</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const set = new Set(selectedIds);
                        setClipboard(deepClone(config.elements.filter((el) => set.has(el.id))));
                        handleDeleteSelected();
                        setContextMenu(null);
                      }}
                      className="w-full rounded-[var(--radius-control)] px-2.5 py-1.5 flex items-center justify-between hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Scissors size={13} />
                        Recortar
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">Ctrl+X</span>
                    </button>

                    {selectedIds.length >= 2 && (
                      <button
                        type="button"
                        onClick={() => {
                          handleGroup();
                          setContextMenu(null);
                        }}
                        className="w-full rounded-[var(--radius-control)] px-2.5 py-1.5 flex items-center justify-between hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Group size={13} />
                          Agrupar Seleção
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground">Ctrl+G</span>
                      </button>
                    )}
                    {targetEl.groupId && (
                      <button
                        type="button"
                        onClick={() => {
                          handleUngroup();
                          setContextMenu(null);
                        }}
                        className="w-full rounded-[var(--radius-control)] px-2.5 py-1.5 flex items-center justify-between hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Ungroup size={13} />
                          Desagrupar
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground">Ctrl+⇧+G</span>
                      </button>
                    )}

                    <div className="my-1 border-t border-border" />

                    <button
                      type="button"
                      onClick={() => {
                        handleMoveLayer("UP", true);
                        setContextMenu(null);
                      }}
                      className="w-full rounded-[var(--radius-control)] px-2.5 py-1.5 flex items-center justify-between hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
                    >
                      <span>Trazer para a Frente</span>
                      <span className="font-mono text-[10px] text-muted-foreground">Ctrl+Alt+]</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleMoveLayer("DOWN", true);
                        setContextMenu(null);
                      }}
                      className="w-full rounded-[var(--radius-control)] px-2.5 py-1.5 flex items-center justify-between hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
                    >
                      <span>Enviar para Trás</span>
                      <span className="font-mono text-[10px] text-muted-foreground">Ctrl+Alt+[</span>
                    </button>

                    <div className="my-1 border-t border-border" />

                    <button
                      type="button"
                      onClick={() => {
                        updateConfig((prev) => ({
                          ...prev,
                          elements: prev.elements.map((el) =>
                            el.id === targetEl.id ? { ...el, locked: !el.locked } : el,
                          ),
                        }));
                        setContextMenu(null);
                      }}
                      className="w-full rounded-[var(--radius-control)] px-2.5 py-1.5 flex items-center gap-2 hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
                    >
                      {targetEl.locked ? <Unlock size={13} /> : <Lock size={13} />}
                      <span>{targetEl.locked ? "Desbloquear Camada" : "Bloquear Camada"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateConfig((prev) => ({
                          ...prev,
                          elements: prev.elements.map((el) =>
                            el.id === targetEl.id ? { ...el, hidden: true } : el,
                          ),
                        }));
                        setSelectedIds((prev) => prev.filter((id) => id !== targetEl.id));
                        setContextMenu(null);
                      }}
                      className="w-full rounded-[var(--radius-control)] px-2.5 py-1.5 flex items-center gap-2 hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
                    >
                      <EyeOff size={13} />
                      <span>Ocultar Camada</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleDeleteSelected();
                        setContextMenu(null);
                      }}
                      className="w-full rounded-[var(--radius-control)] px-2.5 py-1.5 flex items-center justify-between text-danger hover:bg-danger-soft transition-colors duration-150 cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Trash2 size={13} />
                        Excluir
                      </span>
                      <span className="font-mono text-[10px]">Del</span>
                    </button>
                  </>
                );
              })()}
            </>
          ) : (
            <>
              <div className="px-2.5 py-1 text-[10px] font-mono text-muted-foreground border-b border-border mb-1">
                Prancheta ({contextMenu.canvasX}, {contextMenu.canvasY} px)
              </div>
              {clipboard.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    handlePasteAt(contextMenu.canvasX, contextMenu.canvasY);
                    setContextMenu(null);
                  }}
                  className="w-full rounded-[var(--radius-control)] px-2.5 py-1.5 flex items-center justify-between hover:bg-surface-hover font-semibold text-brand transition-colors duration-150 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Check size={13} />
                    Colar Aqui ({clipboard.length})
                  </span>
                  <span className="font-mono text-[10px]">Ctrl+V</span>
                </button>
              )}

              <div className="px-2.5 pt-1.5 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Inserir nesta coordenada
              </div>
              {QUICK_PRIMITIVES.slice(0, 6).map((qp) => {
                const QIcon = resolveIcon(qp.icon);
                return (
                  <button
                    key={qp.type}
                    type="button"
                    onClick={() => {
                      handleAddComponentAt(qp.type, contextMenu.canvasX, contextMenu.canvasY);
                      setContextMenu(null);
                    }}
                    className="w-full rounded-[var(--radius-control)] px-2.5 py-1.5 flex items-center gap-2 hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
                  >
                    <QIcon size={13} className="text-brand" />
                    <span>{CATALOG_BY_TYPE[qp.type].label}</span>
                  </button>
                );
              })}

              <div className="my-1 border-t border-border" />
              <button
                type="button"
                onClick={() => {
                  updateConfig((prev) => ({
                    ...prev,
                    guides: {
                      ...prev.guides,
                      x: [...prev.guides.x, Math.max(0, contextMenu.canvasX)],
                    },
                  }));
                  setContextMenu(null);
                }}
                className="w-full rounded-[var(--radius-control)] px-2.5 py-1.5 flex items-center gap-2 text-info hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
              >
                <span>+ Guia Vertical X = {contextMenu.canvasX}px</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  updateConfig((prev) => ({
                    ...prev,
                    guides: {
                      ...prev.guides,
                      y: [...prev.guides.y, Math.max(0, contextMenu.canvasY)],
                    },
                  }));
                  setContextMenu(null);
                }}
                className="w-full rounded-[var(--radius-control)] px-2.5 py-1.5 flex items-center gap-2 text-info hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
              >
                <span>+ Guia Horizontal Y = {contextMenu.canvasY}px</span>
              </button>
            </>
          )}
        </div>,
        document.body,
      )}
    </>
  );
}
