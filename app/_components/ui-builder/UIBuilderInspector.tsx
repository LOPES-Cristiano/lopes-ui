"use client";

import React, { useState } from "react";
import {
  Copy,
  Lock,
  Maximize2,
  Palette,
  Sliders,
  Trash2,
  Unlock,
} from "lucide-react";
import Button from "@/components/Button";
import TextField from "@/components/form/TextField";
import toast from "@/components/Toast";
import { cn } from "@/utils/cn";
import type { AlignMode } from "./canvas-actions";
import { CATALOG_BY_TYPE, resolveIcon } from "./catalog-and-defaults";
import type {
  UICanvasConfig,
  UICanvasElement,
  UIElementStyle,
} from "./types";
import GenericPropsInspector from "./GenericPropsInspector";
import ArtboardInspectorPanel from "./inspector/ArtboardInspectorPanel";
import DataDisplayPropsEditors from "./inspector/DataDisplayPropsEditors";
import FormFeedbackPropsEditors from "./inspector/FormFeedbackPropsEditors";
import { GeometryPanel, StylePanel } from "./inspector/GeometryStylePanels";
import { createRenderArrayRowControls } from "./inspector/helpers";
import LayoutNavPropsEditors from "./inspector/LayoutNavPropsEditors";
import MultiSelectInspectorPanel from "./inspector/MultiSelectInspectorPanel";

export interface UIBuilderInspectorProps {
  config: UICanvasConfig;
  selectedIds: string[];
  experienceMode?: "easy" | "pro";
  onUpdateConfig: (updater: (prev: UICanvasConfig) => UICanvasConfig, commitHistory?: boolean) => void;
  onSelectIds: (ids: string[]) => void;
  onAlign: (mode: AlignMode, forceArtboard?: boolean) => void;
  onDistribute: (axis: "H" | "V") => void;
  onMatchSize: (dim: "W" | "H" | "BOTH") => void;
  onAutoArrange: (direction: "row" | "column", gap: number, equalizeSize?: boolean) => void;
  onGroup: () => void;
  onUngroup: () => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
  onMoveLayer: (dir: "UP" | "DOWN", extreme?: boolean) => void;
  onClearCanvas: () => void;
  onClose?: () => void;
}

export default function UIBuilderInspector({
  config,
  selectedIds,
  experienceMode = "pro",
  onUpdateConfig,
  onSelectIds,
  onAlign,
  onDistribute,
  onMatchSize,
  onAutoArrange,
  onGroup,
  onUngroup,
  onDuplicateSelected,
  onDeleteSelected,
  onMoveLayer,
  onClearCanvas,
  onClose,
}: UIBuilderInspectorProps) {
  const [singleTab, setSingleTab] = useState<"props" | "geometry" | "style">("props");
  const [rawPropsOpen, setRawPropsOpen] = useState(false);
  const [rawPropsDraft, setRawPropsDraft] = useState("");

  const selectedElements = config.elements.filter((el) => selectedIds.includes(el.id));
  const singleElement = selectedElements.length === 1 ? selectedElements[0] : null;
  const usableWidth = Math.max(240, config.width - config.marginLeft - config.marginRight);

  const updateSingleElement = (
    patch: Partial<UICanvasElement>,
    commitHistory = true,
  ) => {
    if (!singleElement) return;
    onUpdateConfig(
      (prev) => ({
        ...prev,
        elements: prev.elements.map((el) =>
          el.id === singleElement.id ? { ...el, ...patch } : el,
        ),
      }),
      commitHistory,
    );
  };

  const updateSingleProp = (key: string, value: unknown) => {
    if (!singleElement) return;
    updateSingleElement({
      props: {
        ...singleElement.props,
        [key]: value,
      },
    });
  };

  const updateSingleStyle = (patch: Partial<UIElementStyle>) => {
    if (!singleElement) return;
    updateSingleElement({
      style: {
        ...(singleElement.style || {}),
        ...patch,
      },
    });
  };

  const isEasy = experienceMode === "easy";
  const effectiveSingleTab = isEasy && singleTab === "geometry" ? "props" : singleTab;

  // CASE 1: NO ELEMENT SELECTED -> EASY PAGE SETTINGS or PRO ARTBOARD INSPECTOR
  if (selectedElements.length === 0) {
    return (
      <ArtboardInspectorPanel
        config={config}
        isEasy={isEasy}
        onUpdateConfig={onUpdateConfig}
        onSelectIds={onSelectIds}
        onClearCanvas={onClearCanvas}
        onClose={onClose}
      />
    );
  }

  // CASE 2: MULTI-SELECTION (2+ ELEMENTS) -> GROUP & BATCH INSPECTOR
  if (selectedElements.length >= 2) {
    return (
      <MultiSelectInspectorPanel
        config={config}
        selectedIds={selectedIds}
        selectedElements={selectedElements}
        onUpdateConfig={onUpdateConfig}
        onAlign={onAlign}
        onDistribute={onDistribute}
        onMatchSize={onMatchSize}
        onAutoArrange={onAutoArrange}
        onGroup={onGroup}
        onUngroup={onUngroup}
        onDuplicateSelected={onDuplicateSelected}
        onDeleteSelected={onDeleteSelected}
      />
    );
  }

  // CASE 3: SINGLE ELEMENT SELECTED -> PROPS & DADOS | GEOMETRIA | ESTILO
  const el = singleElement!;
  const p = el.props;
  const st = el.style || {};
  const meta = CATALOG_BY_TYPE[el.type];
  const renderArrayRowControls = createRenderArrayRowControls(updateSingleProp);

  return (
    <aside className="w-[88vw] max-w-80 lg:w-80 shrink-0 border-l border-border bg-surface flex flex-col h-full select-none">
      {/* Element Header */}
      <div className="p-2.5 border-b border-border space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="h-7 w-7 rounded-[var(--radius-control)] bg-brand-soft text-brand flex items-center justify-center shrink-0">
              {React.createElement(resolveIcon(meta?.iconName), { size: 14 })}
            </span>
            <input
              type="text"
              value={el.name}
              onChange={(e) => updateSingleElement({ name: e.target.value }, false)}
              aria-label="Nome da camada"
              className="min-w-0 flex-1 rounded-[var(--radius-control)] border border-transparent hover:border-border focus:border-brand bg-transparent px-1.5 py-0.5 text-xs font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            />
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              title="Duplicar (Ctrl+D)"
              onClick={onDuplicateSelected}
              className="h-6 w-6 rounded-[var(--radius-control)] flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-hover cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <Copy size={12} />
            </button>
            <button
              type="button"
              title={el.locked ? "Desbloquear" : "Bloquear"}
              onClick={() => updateSingleElement({ locked: !el.locked })}
              className={cn(
                "h-6 w-6 rounded-[var(--radius-control)] flex items-center justify-center hover:bg-surface-hover cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                el.locked ? "text-warning" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {el.locked ? <Lock size={12} /> : <Unlock size={12} />}
            </button>
            <button
              type="button"
              title="Excluir (Del)"
              onClick={onDeleteSelected}
              className="h-6 w-6 rounded-[var(--radius-control)] flex items-center justify-center text-muted-foreground hover:text-danger hover:bg-danger-soft cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>

        {/* Tabs: 2 friendly tabs in Easy Mode, 3 full tabs in Pro Mode */}
        <div
          className={cn(
            "grid rounded-[var(--radius-control)] bg-surface-muted p-0.5 text-[11px] font-semibold",
            isEasy ? "grid-cols-2" : "grid-cols-3",
          )}
        >
          {(isEasy
            ? ([
                { id: "props", label: "Conteúdo", icon: Sliders },
                { id: "style", label: "Aparência", icon: Palette },
              ] as const)
            : ([
                { id: "props", label: "Props & Dados", icon: Sliders },
                { id: "geometry", label: "Geometria", icon: Maximize2 },
                { id: "style", label: "Estilo", icon: Palette },
              ] as const)
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSingleTab(id)}
              className={cn(
                "rounded-[calc(var(--radius-control)-2px)] py-1.5 flex items-center justify-center gap-1 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                effectiveSingleTab === id
                  ? "bg-surface text-foreground shadow-[var(--shadow-control)]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon size={11} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Inspector Content */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-4 text-xs">
        {/* TAB 1: PROPS & DADOS / CONTEÚDO */}
        {effectiveSingleTab === "props" && (
          <>
            {/* RBAC Identifier (Pro mode only) */}
            {!isEasy && (
              <TextField
                size="sm"
                label="Identificador RBAC (componentId)"
                placeholder="app.modulo.acao"
                value={el.componentId || ""}
                onChange={(e) => updateSingleElement({ componentId: e.target.value }, false)}
              />
            )}

            {/* Type-specific Rich Editors */}
            <LayoutNavPropsEditors
              el={el}
              p={p}
              updateSingleProp={updateSingleProp}
              renderArrayRowControls={renderArrayRowControls}
            />
            <DataDisplayPropsEditors
              el={el}
              p={p}
              updateSingleProp={updateSingleProp}
              renderArrayRowControls={renderArrayRowControls}
            />
            <FormFeedbackPropsEditors
              el={el}
              p={p}
              updateSingleProp={updateSingleProp}
              renderArrayRowControls={renderArrayRowControls}
            />

            {/* Schema-driven Inspector for extended Lopes UI components */}
            {meta?.inspectorFields && meta.inspectorFields.length > 0 && (
              <GenericPropsInspector
                props={p}
                fields={meta.inspectorFields}
                onChangeProp={updateSingleProp}
              />
            )}

            {/* Collapsible Power-User Raw Props JSON Editor (Pro mode only) */}
            {!isEasy && (
              <div className="border-t border-border pt-3">
                <button
                  type="button"
                  onClick={() => {
                    const nextOpen = !rawPropsOpen;
                    setRawPropsOpen(nextOpen);
                    if (nextOpen) {
                      setRawPropsDraft(JSON.stringify(el.props, null, 2));
                    }
                  }}
                  className="w-full flex items-center justify-between rounded-[var(--radius-control)] text-[11px] font-semibold text-muted-foreground hover:text-brand cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                >
                  <span>Dados Estruturados JSON (props)</span>
                  <span>{rawPropsOpen ? "Ocultar" : "Editar JSON"}</span>
                </button>
                {rawPropsOpen && (
                  <div className="mt-2 space-y-2">
                    <textarea
                      rows={8}
                      value={rawPropsDraft}
                      onChange={(e) => setRawPropsDraft(e.target.value)}
                      className="w-full rounded-[var(--radius-control)] border border-input-border bg-surface-muted text-foreground font-mono text-[11px] p-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus:border-brand"
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      fullWidth
                      onClick={() => {
                        try {
                          const parsed = JSON.parse(rawPropsDraft) as unknown;
                          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
                            updateSingleElement({ props: parsed as Record<string, unknown> });
                            toast.success("Propriedades JSON aplicadas ao componente!");
                          }
                        } catch {
                          toast.error("JSON inválido. Verifique chaves e vírgulas.");
                        }
                      }}
                    >
                      Aplicar JSON no Elemento
                    </Button>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* TAB 2: GEOMETRIA 2D */}
        {effectiveSingleTab === "geometry" && (
          <GeometryPanel
            el={el}
            config={config}
            usableWidth={usableWidth}
            updateSingleElement={updateSingleElement}
            onAlign={onAlign}
            onMoveLayer={onMoveLayer}
          />
        )}

        {/* TAB 3: ESTILO DO CONTAINER / APARÊNCIA */}
        {effectiveSingleTab === "style" && (
          <StylePanel
            st={st}
            isEasy={isEasy}
            updateSingleElement={updateSingleElement}
            updateSingleStyle={updateSingleStyle}
            onDuplicateSelected={onDuplicateSelected}
            onDeleteSelected={onDeleteSelected}
          />
        )}
      </div>
    </aside>
  );
}
