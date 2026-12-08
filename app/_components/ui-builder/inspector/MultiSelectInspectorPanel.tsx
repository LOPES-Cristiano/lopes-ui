"use client";

import React, { useState } from "react";
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalDistributeCenter,
  Columns3,
  Copy,
  Group,
  Layers,
  Lock,
  Maximize2,
  Rows3,
  Trash2,
  Ungroup,
  Unlock,
} from "lucide-react";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import NumberField from "@/components/form/NumberField";
import SelectField from "@/components/form/SelectField";
import { cn } from "@/utils/cn";
import { getSelectionBounds, type AlignMode } from "../canvas-actions";
import type { UICanvasConfig, UICanvasElement, UIElementStyle } from "../types";

export interface MultiSelectInspectorPanelProps {
  config: UICanvasConfig;
  selectedIds: string[];
  selectedElements: UICanvasElement[];
  onUpdateConfig: (updater: (prev: UICanvasConfig) => UICanvasConfig, commitHistory?: boolean) => void;
  onAlign: (mode: AlignMode, forceArtboard?: boolean) => void;
  onDistribute: (axis: "H" | "V") => void;
  onMatchSize: (dim: "W" | "H" | "BOTH") => void;
  onAutoArrange: (direction: "row" | "column", gap: number, equalizeSize?: boolean) => void;
  onGroup: () => void;
  onUngroup: () => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
}

export default function MultiSelectInspectorPanel({
  config,
  selectedIds,
  selectedElements,
  onUpdateConfig,
  onAlign,
  onDistribute,
  onMatchSize,
  onAutoArrange,
  onGroup,
  onUngroup,
  onDuplicateSelected,
  onDeleteSelected,
}: MultiSelectInspectorPanelProps) {
  const [arrangeGap, setArrangeGap] = useState<number>(16);
  const [alignToArtboardInGroup, setAlignToArtboardInGroup] = useState(false);

  const bounds = getSelectionBounds(config.elements, selectedIds);
  const sharedGroupIds = new Set(selectedElements.map((e) => e.groupId).filter(Boolean));
  const isSingleGroup =
    sharedGroupIds.size === 1 && selectedElements.every((e) => Boolean(e.groupId));
  const allLocked = selectedElements.every((e) => e.locked);

  const nudgeGroup = (dx: number, dy: number) => {
    const idSet = new Set(selectedIds);
    onUpdateConfig((prev) => ({
      ...prev,
      elements: prev.elements.map((el) =>
        idSet.has(el.id) && !el.locked
          ? { ...el, x: Math.max(0, el.x + dx), y: Math.max(0, el.y + dy) }
          : el,
      ),
    }));
  };

  const applyBatchStyle = (patch: Partial<UIElementStyle>) => {
    const idSet = new Set(selectedIds);
    onUpdateConfig((prev) => ({
      ...prev,
      elements: prev.elements.map((el) =>
        idSet.has(el.id) ? { ...el, style: { ...(el.style || {}), ...patch } } : el,
      ),
    }));
  };

  return (
    <aside className="w-[88vw] max-w-80 lg:w-80 shrink-0 border-l border-border bg-surface flex flex-col h-full select-none">
      <div className="p-3 border-b border-border bg-info-soft">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers size={15} className="text-info" />
            <span className="text-xs font-bold text-foreground">
              Multisseleção ({selectedElements.length} itens)
            </span>
          </div>
          {isSingleGroup && <Badge label="Agrupado" variant="info" size="xs" />}
        </div>
        {bounds && (
          <p className="mt-1 text-[11px] font-mono text-muted-foreground">
            Caixa: X {bounds.minX}, Y {bounds.minY} · {bounds.width}×{bounds.height} px
          </p>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-4 text-xs">
        {/* Group / Lock Actions */}
        <div className="grid grid-cols-2 gap-2">
          {isSingleGroup ? (
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Ungroup size={13} />}
              onClick={onUngroup}
            >
              Desagrupar
            </Button>
          ) : (
            <Button
              size="sm"
              variant="primary"
              leftIcon={<Group size={13} />}
              onClick={onGroup}
            >
              Agrupar (Ctrl+G)
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            leftIcon={allLocked ? <Unlock size={13} /> : <Lock size={13} />}
            onClick={() => {
              const idSet = new Set(selectedIds);
              onUpdateConfig((prev) => ({
                ...prev,
                elements: prev.elements.map((el) =>
                  idSet.has(el.id) ? { ...el, locked: !allLocked } : el,
                ),
              }));
            }}
          >
            {allLocked ? "Desbloquear" : "Bloquear Lote"}
          </Button>
        </div>

        {/* 6-Way Alignment */}
        <div className="space-y-2 border-t border-border pt-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Alinhamento 2D
            </span>
            <button
              type="button"
              onClick={() => setAlignToArtboardInGroup((v) => !v)}
              className={cn(
                "rounded-[var(--radius-control)] px-1.5 py-0.5 text-[10px] font-semibold cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                alignToArtboardInGroup
                  ? "bg-brand text-brand-foreground"
                  : "bg-surface-muted text-muted-foreground hover:text-foreground",
              )}
            >
              {alignToArtboardInGroup ? "Ref: Prancheta" : "Ref: Seleção"}
            </button>
          </div>
          <div className="grid grid-cols-6 gap-1">
            {(
              [
                { mode: "left", icon: AlignStartVertical, title: "Alinhar à Esquerda" },
                { mode: "center", icon: AlignCenterVertical, title: "Centralizar Horizontal" },
                { mode: "right", icon: AlignEndVertical, title: "Alinhar à Direita" },
                { mode: "top", icon: AlignStartHorizontal, title: "Alinhar ao Topo" },
                { mode: "middle", icon: AlignCenterHorizontal, title: "Centralizar Vertical" },
                { mode: "bottom", icon: AlignEndHorizontal, title: "Alinhar à Base" },
              ] as const
            ).map(({ mode, icon: Icon, title }) => (
              <button
                key={mode}
                type="button"
                title={title}
                onClick={() => onAlign(mode, alignToArtboardInGroup)}
                className="h-8 rounded-[var(--radius-control)] border border-border bg-surface-muted text-foreground hover:border-brand-border hover:text-brand flex items-center justify-center cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <Icon size={14} />
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <Button
              size="sm"
              variant="outline"
              disabled={selectedElements.length < 3}
              leftIcon={<AlignHorizontalDistributeCenter size={13} />}
              onClick={() => onDistribute("H")}
            >
              Distribuir H
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={selectedElements.length < 3}
              leftIcon={<AlignVerticalDistributeCenter size={13} />}
              onClick={() => onDistribute("V")}
            >
              Distribuir V
            </Button>
          </div>
        </div>

        {/* Match Dimensions */}
        <div className="space-y-2 border-t border-border pt-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Igualar Dimensões (pelo 1º selecionado)
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            <Button size="sm" variant="outline" onClick={() => onMatchSize("W")}>
              Largura
            </Button>
            <Button size="sm" variant="outline" onClick={() => onMatchSize("H")}>
              Altura
            </Button>
            <Button size="sm" variant="outline" onClick={() => onMatchSize("BOTH")}>
              W × H
            </Button>
          </div>
        </div>

        {/* Smart Auto-Arrange Row / Stack */}
        <div className="space-y-2 border-t border-border pt-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand">
              Auto-Layout Inteligente
            </span>
            <div className="flex items-center gap-1">
              {[8, 16, 24].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setArrangeGap(g)}
                  className={cn(
                    "rounded-[var(--radius-control)] px-1.5 py-0.5 text-[10px] font-mono cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                    arrangeGap === g
                      ? "bg-brand text-brand-foreground"
                      : "bg-surface-muted text-muted-foreground hover:text-foreground",
                  )}
                >
                  {g}px
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Columns3 size={13} />}
              onClick={() => onAutoArrange("row", arrangeGap, false)}
            >
              Em Linha (Row)
            </Button>
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Rows3 size={13} />}
              onClick={() => onAutoArrange("column", arrangeGap, false)}
            >
              Em Pilha (Stack)
            </Button>
          </div>
          <Button
            size="sm"
            variant="secondary"
            fullWidth
            leftIcon={<Maximize2 size={13} />}
            onClick={() => onAutoArrange("row", arrangeGap, true)}
          >
            Dividir Largura Útil em {selectedElements.length} Colunas Iguais
          </Button>
        </div>

        {/* Group Nudge */}
        <div className="space-y-2 border-t border-border pt-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Ajuste Fino do Grupo (px)
          </span>
          <div className="grid grid-cols-4 gap-1">
            <Button size="sm" variant="outline" onClick={() => nudgeGroup(-8, 0)}>
              X -8
            </Button>
            <Button size="sm" variant="outline" onClick={() => nudgeGroup(8, 0)}>
              X +8
            </Button>
            <Button size="sm" variant="outline" onClick={() => nudgeGroup(0, -8)}>
              Y -8
            </Button>
            <Button size="sm" variant="outline" onClick={() => nudgeGroup(0, 8)}>
              Y +8
            </Button>
          </div>
        </div>

        {/* Batch Style */}
        <div className="space-y-2 border-t border-border pt-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Estilo de Container em Lote
          </span>
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Sombra"
              placeholder="Aplicar..."
              options={[
                { value: "none", label: "Sem sombra" },
                { value: "sm", label: "Suave (sm)" },
                { value: "md", label: "Média (md)" },
                { value: "lg", label: "Elevada (lg)" },
              ]}
              onChange={(v) => applyBatchStyle({ shadow: v as UIElementStyle["shadow"] })}
            />
            <NumberField
              size="sm"
              label="Raio Borda"
              suffix="px"
              min={0}
              max={32}
              placeholder="12"
              onValueChange={(v) => {
                if (v !== undefined) applyBatchStyle({ borderRadius: v });
              }}
            />
          </div>
        </div>

        {/* Batch Duplicate / Delete */}
        <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Copy size={13} />}
            onClick={onDuplicateSelected}
          >
            Duplicar Lote
          </Button>
          <Button
            size="sm"
            variant="destructive"
            leftIcon={<Trash2 size={13} />}
            onClick={onDeleteSelected}
          >
            Excluir Lote
          </Button>
        </div>
      </div>
    </aside>
  );
}
