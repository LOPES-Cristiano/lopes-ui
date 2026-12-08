"use client";

import React from "react";
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  Copy,
  RotateCcw,
  Trash2,
} from "lucide-react";
import Button from "@/components/Button";
import NumberField from "@/components/form/NumberField";
import SelectField from "@/components/form/SelectField";
import Switch from "@/components/form/Switch";
import TextField from "@/components/form/TextField";
import { cn } from "@/utils/cn";
import type { AlignMode } from "../canvas-actions";
import { CATALOG_BY_TYPE } from "../catalog-and-defaults";
import { PAINT_BG_SWATCHES, PAINT_BORDER_SWATCHES } from "../easy-mode-config";
import type { UICanvasConfig, UICanvasElement, UIElementStyle } from "../types";

export interface GeometryPanelProps {
  el: UICanvasElement;
  config: UICanvasConfig;
  usableWidth: number;
  updateSingleElement: (patch: Partial<UICanvasElement>, commitHistory?: boolean) => void;
  onAlign: (mode: AlignMode, forceArtboard?: boolean) => void;
  onMoveLayer: (dir: "UP" | "DOWN", extreme?: boolean) => void;
}

export function GeometryPanel({
  el,
  config,
  usableWidth,
  updateSingleElement,
  onAlign,
  onMoveLayer,
}: GeometryPanelProps) {
  const meta = CATALOG_BY_TYPE[el.type];
  return (
    <>
      <div className="space-y-2.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Coordenadas & Dimensões (px)
        </span>
        <div className="grid grid-cols-2 gap-2">
          <NumberField
            size="sm"
            label="Posição X"
            suffix="px"
            disabled={el.locked}
            value={el.x}
            onValueChange={(v) =>
              updateSingleElement({ x: Math.max(0, Math.round(v ?? 0)) })
            }
          />
          <NumberField
            size="sm"
            label="Posição Y"
            suffix="px"
            disabled={el.locked}
            value={el.y}
            onValueChange={(v) =>
              updateSingleElement({ y: Math.max(0, Math.round(v ?? 0)) })
            }
          />
          <NumberField
            size="sm"
            label="Largura (W)"
            suffix="px"
            min={meta?.minWidth || 32}
            disabled={el.locked}
            value={el.width}
            onValueChange={(v) =>
              updateSingleElement({
                width: Math.max(meta?.minWidth || 32, Math.round(v ?? el.width)),
              })
            }
          />
          <NumberField
            size="sm"
            label="Altura (H)"
            suffix="px"
            min={meta?.minHeight || 24}
            disabled={el.locked}
            value={el.height}
            onValueChange={(v) =>
              updateSingleElement({
                height: Math.max(meta?.minHeight || 24, Math.round(v ?? el.height)),
              })
            }
          />
        </div>
      </div>

      {/* 12-Column Responsive Width Presets */}
      <div className="space-y-2 border-t border-border pt-3">
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Largura em Grade de 12 Colunas ({usableWidth}px úteis)
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { cols: 3, label: "3 col (25%)" },
            { cols: 4, label: "4 col (33%)" },
            { cols: 6, label: "6 col (50%)" },
            { cols: 8, label: "8 col (66%)" },
            { cols: 9, label: "9 col (75%)" },
            { cols: 12, label: "12 col (100%)" },
          ].map(({ cols, label }) => {
            const g = config.layoutGrid.gutter || 16;
            const colUnit = (usableWidth - g * 11) / 12;
            const targetW = Math.round(colUnit * cols + g * (cols - 1));
            return (
              <button
                key={cols}
                type="button"
                disabled={el.locked}
                onClick={() =>
                  updateSingleElement({
                    width: targetW,
                    ...(cols === 12 ? { x: config.marginLeft } : {}),
                  })
                }
                className="rounded-[var(--radius-control)] border border-border bg-surface-muted text-foreground hover:border-brand-border hover:text-brand py-1.5 text-[11px] font-medium cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Align to Artboard */}
      <div className="space-y-2 border-t border-border pt-3">
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Alinhar às Margens da Prancheta
        </span>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1">
          {(
            [
              { mode: "left", icon: AlignStartVertical, title: "Margem Esquerda" },
              { mode: "center", icon: AlignCenterVertical, title: "Centro Horizontal" },
              { mode: "right", icon: AlignEndVertical, title: "Margem Direita" },
              { mode: "top", icon: AlignStartHorizontal, title: "Margem Topo" },
              { mode: "middle", icon: AlignCenterHorizontal, title: "Centro Vertical" },
              { mode: "bottom", icon: AlignEndHorizontal, title: "Margem Inferior" },
            ] as const
          ).map(({ mode, icon: Icon, title }) => (
            <button
              key={mode}
              type="button"
              title={title}
              disabled={el.locked}
              onClick={() => onAlign(mode, true)}
              className="h-8 rounded-[var(--radius-control)] border border-border bg-surface-muted text-foreground hover:border-brand-border hover:text-brand flex items-center justify-center cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Icon size={14} />
            </button>
          ))}
        </div>
      </div>

      {/* Z-Index Ordering */}
      <div className="space-y-2 border-t border-border pt-3">
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Ordem de Camada (Z-Index)
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          <Button
            size="sm"
            variant="outline"
            leftIcon={<ArrowUpToLine size={13} />}
            onClick={() => onMoveLayer("UP", true)}
          >
            Para Frente
          </Button>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<ArrowDownToLine size={13} />}
            onClick={() => onMoveLayer("DOWN", true)}
          >
            Para Trás
          </Button>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<ArrowUp size={13} />}
            onClick={() => onMoveLayer("UP", false)}
          >
            Avançar +1
          </Button>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<ArrowDown size={13} />}
            onClick={() => onMoveLayer("DOWN", false)}
          >
            Recuar -1
          </Button>
        </div>
      </div>

      <div className="space-y-2 border-t border-border pt-3">
        <Switch
          size="sm"
          label="Travar Posição e Tamanho (Lock)"
          checked={Boolean(el.locked)}
          onChange={(v) => updateSingleElement({ locked: v })}
        />
        <Switch
          size="sm"
          label="Ocultar Elemento na Prancheta"
          checked={Boolean(el.hidden)}
          onChange={(v) => updateSingleElement({ hidden: v })}
        />
      </div>
    </>
  );
}

export interface StylePanelProps {
  st: UIElementStyle;
  isEasy: boolean;
  updateSingleElement: (patch: Partial<UICanvasElement>, commitHistory?: boolean) => void;
  updateSingleStyle: (patch: Partial<UIElementStyle>) => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
}

export function StylePanel({
  st,
  isEasy,
  updateSingleElement,
  updateSingleStyle,
  onDuplicateSelected,
  onDeleteSelected,
}: StylePanelProps) {
  if (isEasy) {
    return (
    <div className="space-y-5">
      {/* Paint Background Swatches */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold text-foreground">
          Cor de Fundo
        </span>
        <div className="flex flex-wrap gap-2">
          {PAINT_BG_SWATCHES.map((sw) => {
            const active = (st.background || "") === sw.value;
            return (
              <button
                key={sw.label}
                type="button"
                title={sw.label}
                aria-label={`Cor de fundo: ${sw.label}`}
                onClick={() => updateSingleStyle({ background: sw.value || undefined })}
                className={cn(
                  "h-8 w-8 rounded-full border transition-transform hover:scale-110 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  sw.previewCls,
                  active
                    ? "ring-2 ring-brand ring-offset-2 ring-offset-surface border-brand"
                    : "border-border-strong",
                )}
              />
            );
          })}
        </div>
      </div>

      {/* Paint Border Swatches */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold text-foreground">
          Cor da Borda
        </span>
        <div className="flex flex-wrap gap-2">
          {PAINT_BORDER_SWATCHES.map((sw) => {
            const active = (st.borderColor || "") === sw.value;
            return (
              <button
                key={sw.label}
                type="button"
                title={sw.label}
                aria-label={`Cor da borda: ${sw.label}`}
                onClick={() =>
                  updateSingleStyle({
                    borderColor: sw.value || undefined,
                    borderStyle: sw.value ? "solid" : "none",
                    borderWidth: sw.value ? Math.max(1, st.borderWidth || 1) : 0,
                  })
                }
                className={cn(
                  "h-7 w-7 rounded-full border transition-transform hover:scale-110 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  sw.previewCls,
                  active
                    ? "ring-2 ring-brand ring-offset-2 ring-offset-surface border-brand"
                    : "border-border-strong",
                )}
              />
            );
          })}
        </div>
      </div>

      {/* Rounded corners visual presets */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold text-foreground">
          Cantos Arredondados
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { label: "Reto", val: 0 },
            { label: "Suave", val: 8 },
            { label: "Redondo", val: 16 },
            { label: "Pílula", val: 28 },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => updateSingleStyle({ borderRadius: opt.val })}
              className={cn(
                "rounded-[var(--radius-control)] border py-1.5 text-[11px] font-semibold transition-colors duration-150 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                (st.borderRadius ?? 0) === opt.val
                  ? "border-brand bg-brand-soft text-brand-soft-foreground"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-brand-border",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Shadow visual presets */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold text-foreground">
          Sombra
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          {(
            [
              { label: "Sem", val: "none" },
              { label: "Leve", val: "sm" },
              { label: "Média", val: "md" },
              { label: "Forte", val: "xl" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => updateSingleStyle({ shadow: opt.val })}
              className={cn(
                "rounded-[var(--radius-control)] border py-1.5 text-[11px] font-semibold transition-colors duration-150 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                (st.shadow || "none") === opt.val
                  ? "border-brand bg-brand-soft text-brand-soft-foreground"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-brand-border",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-2 border-t border-border space-y-2">
        <Button
          size="sm"
          variant="ghost"
          fullWidth
          leftIcon={<RotateCcw size={13} />}
          onClick={() => updateSingleElement({ style: undefined })}
        >
          Restaurar aparência padrão
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <Button
            size="sm"
            variant="outline"
            fullWidth
            leftIcon={<Copy size={13} />}
            onClick={onDuplicateSelected}
          >
            Duplicar
          </Button>
          <Button
            size="sm"
            variant="destructive"
            fullWidth
            leftIcon={<Trash2 size={13} />}
            onClick={onDeleteSelected}
          >
            Apagar
          </Button>
        </div>
      </div>
    </div>
    );
  }

  return (
    <>
      <div className="space-y-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Preenchimento do Container
        </span>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: "Transp.", val: "transparent" },
            { label: "Branco", val: "#ffffff" },
            { label: "Slate", val: "#f8fafc" },
            { label: "Indigo", val: "#eef2ff" },
            { label: "Emerald", val: "#ecfdf5" },
            { label: "Amber", val: "#fffbeb" },
            { label: "Rose", val: "#fff1f2" },
          ].map((sw) => (
            <button
              key={sw.val}
              type="button"
              onClick={() => updateSingleStyle({ background: sw.val })}
              className={cn(
                "rounded-[var(--radius-control)] border px-2 py-1 text-[10px] font-medium cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                (st.background || "transparent") === sw.val
                  ? "border-brand ring-1 ring-brand font-bold"
                  : "border-border-strong",
              )}
              style={sw.val !== "transparent" ? { backgroundColor: sw.val, color: "#18181b" } : undefined}
            >
              {sw.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
        <NumberField
          size="sm"
          label="Padding Interno"
          suffix="px"
          min={0}
          max={48}
          value={st.padding ?? 0}
          onValueChange={(v) => updateSingleStyle({ padding: v ?? 0 })}
        />
        <NumberField
          size="sm"
          label="Raio da Borda"
          suffix="px"
          min={0}
          max={36}
          value={st.borderRadius ?? 0}
          onValueChange={(v) => updateSingleStyle({ borderRadius: v ?? 0 })}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <SelectField
          size="sm"
          label="Estilo de Borda"
          value={st.borderStyle || "none"}
          options={[
            { value: "none", label: "Nenhuma" },
            { value: "solid", label: "Sólida" },
            { value: "dashed", label: "Tracejada" },
            { value: "dotted", label: "Pontilhada" },
          ]}
          onChange={(v) =>
            updateSingleStyle({
              borderStyle: v as UIElementStyle["borderStyle"],
              borderWidth: v === "none" ? 0 : st.borderWidth || 1,
            })
          }
        />
        <NumberField
          size="sm"
          label="Espessura"
          suffix="px"
          min={0}
          max={8}
          value={st.borderWidth ?? 0}
          onValueChange={(v) => updateSingleStyle({ borderWidth: v ?? 0 })}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <SelectField
          size="sm"
          label="Sombra (Shadow)"
          value={st.shadow || "none"}
          options={[
            { value: "none", label: "Sem sombra" },
            { value: "xs", label: "Extra Suave" },
            { value: "sm", label: "Pequena (sm)" },
            { value: "md", label: "Média (md)" },
            { value: "lg", label: "Grande (lg)" },
            { value: "xl", label: "Profunda (xl)" },
          ]}
          onChange={(v) => updateSingleStyle({ shadow: v as UIElementStyle["shadow"] })}
        />
        <NumberField
          size="sm"
          label="Opacidade"
          suffix="%"
          min={10}
          max={100}
          value={st.opacity ?? 100}
          onValueChange={(v) => updateSingleStyle({ opacity: v ?? 100 })}
        />
      </div>

      <SelectField
        size="sm"
        label="Overflow do Quadro"
        value={st.overflow || "visible"}
        options={[
          { value: "visible", label: "Visível (Padrão)" },
          { value: "hidden", label: "Recortar (Hidden)" },
          { value: "auto", label: "Rolagem Automática (Auto)" },
        ]}
        onChange={(v) => updateSingleStyle({ overflow: v as UIElementStyle["overflow"] })}
      />

      <TextField
        size="sm"
        label="Classes Tailwind Customizadas"
        placeholder="Ex.: ring-2 ring-brand/30"
        value={st.customClassName || ""}
        onChange={(e) => updateSingleStyle({ customClassName: e.target.value })}
      />

      <Button
        size="sm"
        variant="ghost"
        fullWidth
        leftIcon={<RotateCcw size={13} />}
        onClick={() => updateSingleElement({ style: undefined })}
      >
        Limpar Estilos Customizados
      </Button>
    </>
  );
}
