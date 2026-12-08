"use client";

import React, { useState } from "react";
import {
  ArrowLeftRight,
  Eye,
  EyeOff,
  Laptop,
  Lock,
  Monitor,
  Settings2,
  ShieldCheck,
  Smartphone,
  Tablet,
  Trash2,
  Unlock,
  X,
} from "lucide-react";
import Button from "@/components/Button";
import NumberField from "@/components/form/NumberField";
import SelectField from "@/components/form/SelectField";
import Switch from "@/components/form/Switch";
import TextField from "@/components/form/TextField";
import toast from "@/components/Toast";
import { cn } from "@/utils/cn";
import { ARTBOARD_PRESETS, CATALOG_BY_TYPE, resolveIcon } from "../catalog-and-defaults";
import { EASY_DEVICE_PRESETS } from "../easy-mode-config";
import type { UIArtboardPresetId, UICanvasConfig } from "../types";

export interface ArtboardInspectorPanelProps {
  config: UICanvasConfig;
  isEasy: boolean;
  onUpdateConfig: (updater: (prev: UICanvasConfig) => UICanvasConfig, commitHistory?: boolean) => void;
  onSelectIds: (ids: string[]) => void;
  onClearCanvas: () => void;
  onClose?: () => void;
}

export default function ArtboardInspectorPanel({
  config,
  isEasy,
  onUpdateConfig,
  onSelectIds,
  onClearCanvas,
  onClose,
}: ArtboardInspectorPanelProps) {
  const [artboardTab, setArtboardTab] = useState<"artboard" | "layers" | "project">("artboard");
  const usableWidth = Math.max(240, config.width - config.marginLeft - config.marginRight);

  if (isEasy) {
    const deviceIcons = {
      desktop_erp: Monitor,
      laptop: Laptop,
      tablet: Tablet,
      mobile: Smartphone,
    } as const;

    return (
      <aside className="w-[88vw] max-w-80 lg:w-80 shrink-0 border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col h-full select-none">
        <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-6 w-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Settings2 size={14} />
            </span>
            <div>
              <h2 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 leading-none">
                Ajustes da Tela
              </h2>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                Clique em um bloco para editá-lo
              </p>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel de ajustes"
              className="h-7 w-7 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-5 text-xs">
          {/* Device size visual cards */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-zinc-800 dark:text-zinc-200">
              Tamanho da Tela
            </span>
            <div className="grid grid-cols-2 gap-2">
              {EASY_DEVICE_PRESETS.map((dev) => {
                const DevIcon = deviceIcons[dev.id as keyof typeof deviceIcons] || Monitor;
                const active = config.preset === dev.id;
                return (
                  <button
                    key={dev.id}
                    type="button"
                    onClick={() =>
                      onUpdateConfig((prev) => ({
                        ...prev,
                        preset: dev.id,
                        width: dev.width,
                        height: dev.height,
                      }))
                    }
                    className={cn(
                      "rounded-xl border p-2.5 flex flex-col items-center gap-1 text-center transition-colors cursor-pointer active:scale-95",
                      active
                        ? "border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500/30"
                        : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:border-indigo-300",
                    )}
                  >
                    <DevIcon size={18} />
                    <span className="text-xs font-semibold">{dev.label}</span>
                    <span className="text-[10px] text-zinc-400">{dev.shortDesc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Background color visual buttons */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-zinc-800 dark:text-zinc-200">
              Cor do Fundo da Tela
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "white", label: "Branco", dotCls: "bg-white border-zinc-300" },
                  { id: "slate", label: "Cinza Suave", dotCls: "bg-slate-100 border-slate-300" },
                  { id: "zinc", label: "Cinza Claro", dotCls: "bg-zinc-200 border-zinc-400" },
                ] as const
              ).map((bg) => {
                const active = config.background === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() =>
                      onUpdateConfig((prev) => ({ ...prev, background: bg.id }), false)
                    }
                    className={cn(
                      "rounded-xl border p-2 flex flex-col items-center gap-1.5 transition-colors cursor-pointer active:scale-95",
                      active
                        ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold"
                        : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:border-indigo-300",
                    )}
                  >
                    <span className={cn("h-5 w-5 rounded-full border", bg.dotCls)} />
                    <span className="text-[10px]">{bg.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Friendly guide box */}
          <div className="rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60 p-3 space-y-1.5 text-[11px] text-zinc-600 dark:text-zinc-300">
            <p className="font-bold text-zinc-800 dark:text-zinc-100">Como montar sua tela:</p>
            <p>1. Arraste blocos da esquerda para a tela.</p>
            <p>2. Ou escolha uma forma na barra de cima e desenhe direto na tela.</p>
            <p>3. Clique em qualquer bloco para mudar cor, texto ou tamanho.</p>
          </div>

          {config.elements.length > 0 && (
            <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <Button
                size="sm"
                variant="outline"
                fullWidth
                leftIcon={<Trash2 size={13} />}
                onClick={onClearCanvas}
              >
                Limpar toda a tela ({config.elements.length})
              </Button>
            </div>
          )}
        </div>
      </aside>
    );
  }

  const lockedCount = config.elements.filter((e) => e.locked).length;
  const hiddenCount = config.elements.filter((e) => e.hidden).length;
  const groupCount = new Set(config.elements.map((e) => e.groupId).filter(Boolean)).size;

  return (
    <aside className="w-[88vw] max-w-80 lg:w-80 shrink-0 border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col h-full select-none">
      {/* Header */}
      <div className="p-2.5 border-b border-zinc-200 dark:border-zinc-800 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Settings2 size={14} className="text-indigo-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
              Inspetor da Prancheta
            </span>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="h-6 w-6 rounded-md flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 p-0.5 text-[11px] font-semibold">
          {(
            [
              { id: "artboard", label: "Prancheta" },
              { id: "layers", label: `Camadas (${config.elements.length})` },
              { id: "project", label: "Projeto" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setArtboardTab(t.id)}
              className={cn(
                "rounded-md py-1.5 transition-colors duration-150 cursor-pointer",
                artboardTab === t.id
                  ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-4 text-xs">
        {artboardTab === "artboard" && (
          <>
            <div className="space-y-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Formato & Viewport 2D
              </span>
              <SelectField
                size="sm"
                label="Preset de Dispositivo"
                value={config.preset}
                options={ARTBOARD_PRESETS.map((pr) => ({
                  value: pr.id,
                  label: pr.label,
                  description: pr.description,
                }))}
                onChange={(val) => {
                  const found = ARTBOARD_PRESETS.find((pr) => pr.id === val);
                  if (!found) return;
                  onUpdateConfig((prev) => ({
                    ...prev,
                    preset: found.id as UIArtboardPresetId,
                    width: found.id === "custom" ? prev.width : found.width,
                    height: found.id === "custom" ? prev.height : found.height,
                  }));
                }}
              />

              <div className="grid grid-cols-2 gap-2">
                <NumberField
                  size="sm"
                  label="Largura (W)"
                  suffix="px"
                  min={320}
                  max={3840}
                  value={config.width}
                  onValueChange={(v) => {
                    if (v && v >= 320) {
                      onUpdateConfig((prev) => ({
                        ...prev,
                        preset: "custom",
                        width: Math.round(v),
                      }));
                    }
                  }}
                />
                <NumberField
                  size="sm"
                  label="Altura Mín. (H)"
                  suffix="px"
                  min={240}
                  max={5000}
                  value={config.height}
                  onValueChange={(v) => {
                    if (v && v >= 240) {
                      onUpdateConfig((prev) => ({
                        ...prev,
                        preset: "custom",
                        height: Math.round(v),
                      }));
                    }
                  }}
                />
              </div>

              <Button
                size="sm"
                variant="outline"
                fullWidth
                leftIcon={<ArrowLeftRight size={13} />}
                onClick={() =>
                  onUpdateConfig((prev) => ({
                    ...prev,
                    preset: "custom",
                    width: prev.height,
                    height: prev.width,
                  }))
                }
              >
                Inverter Largura ↔ Altura ({config.height}×{config.width})
              </Button>
            </div>

            <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Margens Internas (Guias)
                </span>
                <div className="flex items-center gap-1">
                  {[0, 16, 24, 32].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          marginTop: m,
                          marginBottom: m,
                          marginLeft: m,
                          marginRight: m,
                        }))
                      }
                      className={cn(
                        "rounded px-1.5 py-0.5 text-[10px] font-mono transition-colors cursor-pointer",
                        config.marginLeft === m && config.marginTop === m
                          ? "bg-indigo-600 text-white"
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200",
                      )}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <NumberField
                  size="sm"
                  label="Topo"
                  suffix="px"
                  min={0}
                  max={200}
                  value={config.marginTop}
                  onValueChange={(v) =>
                    onUpdateConfig((prev) => ({ ...prev, marginTop: Math.max(0, Math.round(v ?? 0)) }))
                  }
                />
                <NumberField
                  size="sm"
                  label="Base"
                  suffix="px"
                  min={0}
                  max={200}
                  value={config.marginBottom}
                  onValueChange={(v) =>
                    onUpdateConfig((prev) => ({ ...prev, marginBottom: Math.max(0, Math.round(v ?? 0)) }))
                  }
                />
                <NumberField
                  size="sm"
                  label="Esquerda"
                  suffix="px"
                  min={0}
                  max={200}
                  value={config.marginLeft}
                  onValueChange={(v) =>
                    onUpdateConfig((prev) => ({ ...prev, marginLeft: Math.max(0, Math.round(v ?? 0)) }))
                  }
                />
                <NumberField
                  size="sm"
                  label="Direita"
                  suffix="px"
                  min={0}
                  max={200}
                  value={config.marginRight}
                  onValueChange={(v) =>
                    onUpdateConfig((prev) => ({ ...prev, marginRight: Math.max(0, Math.round(v ?? 0)) }))
                  }
                />
              </div>

              <Switch
                size="sm"
                label="Exibir linha tracejada de margens"
                checked={config.showMargins}
                onChange={(checked) =>
                  onUpdateConfig((prev) => ({ ...prev, showMargins: checked }), false)
                }
              />
            </div>

            <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3.5 space-y-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Grade Magnética & 12 Colunas
              </span>

              <SelectField
                size="sm"
                label="Passo Magnético (Snap Grid)"
                value={String(config.snapGrid)}
                options={[
                  { value: "1", label: "1 px (Livre / Cirúrgico)" },
                  { value: "4", label: "4 px (Micro Grid)" },
                  { value: "8", label: "8 px (Design System Padrão)" },
                  { value: "12", label: "12 px" },
                  { value: "16", label: "16 px (Macro Grid)" },
                  { value: "24", label: "24 px" },
                ]}
                onChange={(v) =>
                  onUpdateConfig((prev) => ({ ...prev, snapGrid: Number(v) || 8 }), false)
                }
              />

              <Switch
                size="sm"
                label="Sobrepor Grade de Colunas UI"
                description="Colunas rosadas translúcidas para alinhamento responsivo"
                checked={config.layoutGrid.enabled}
                onChange={(checked) =>
                  onUpdateConfig(
                    (prev) => ({
                      ...prev,
                      layoutGrid: { ...prev.layoutGrid, enabled: checked },
                    }),
                    false,
                  )
                }
              />

              {config.layoutGrid.enabled && (
                <div className="grid grid-cols-2 gap-2">
                  <SelectField
                    size="sm"
                    label="Colunas"
                    value={String(config.layoutGrid.columns)}
                    options={[
                      { value: "4", label: "4 Colunas" },
                      { value: "6", label: "6 Colunas" },
                      { value: "8", label: "8 Colunas" },
                      { value: "12", label: "12 Colunas" },
                    ]}
                    onChange={(v) =>
                      onUpdateConfig(
                        (prev) => ({
                          ...prev,
                          layoutGrid: { ...prev.layoutGrid, columns: Number(v) || 12 },
                        }),
                        false,
                      )
                    }
                  />
                  <SelectField
                    size="sm"
                    label="Gutter"
                    value={String(config.layoutGrid.gutter)}
                    options={[
                      { value: "8", label: "8 px" },
                      { value: "12", label: "12 px" },
                      { value: "16", label: "16 px" },
                      { value: "24", label: "24 px" },
                    ]}
                    onChange={(v) =>
                      onUpdateConfig(
                        (prev) => ({
                          ...prev,
                          layoutGrid: { ...prev.layoutGrid, gutter: Number(v) || 16 },
                        }),
                        false,
                      )
                    }
                  />
                </div>
              )}
            </div>

            <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3.5 space-y-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Aparência & Moldura ERP
              </span>
              <SelectField
                size="sm"
                label="Fundo da Prancheta"
                value={config.background}
                options={[
                  { value: "slate", label: "Slate Corporativo (#f8fafc)" },
                  { value: "white", label: "Branco Puro (#ffffff)" },
                  { value: "zinc", label: "Zinco Suave (#f4f4f5)" },
                  { value: "transparent", label: "Transparente (Xadrez)" },
                ]}
                onChange={(v) =>
                  onUpdateConfig((prev) => ({
                    ...prev,
                    background: v as UICanvasConfig["background"],
                  }))
                }
              />

              <Switch
                size="sm"
                label="Simular Moldura App Shell (Header + Sidebar)"
                description="Exibe barra superior do ERP ao redor da prancheta"
                checked={config.showShellChrome}
                onChange={(checked) =>
                  onUpdateConfig((prev) => ({ ...prev, showShellChrome: checked }), false)
                }
              />
            </div>

            {(config.guides.x.length > 0 || config.guides.y.length > 0) && (
              <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                    Guias de Régua ({config.guides.x.length + config.guides.y.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateConfig((prev) => ({ ...prev, guides: { x: [], y: [] } }))
                    }
                    className="text-[10px] text-rose-500 hover:underline cursor-pointer"
                  >
                    Limpar todas
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {config.guides.x.map((gx, i) => (
                    <span
                      key={`gx_${i}`}
                      className="inline-flex items-center gap-1 rounded-md bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800 px-2 py-0.5 text-[10px] font-mono text-cyan-700 dark:text-cyan-300"
                    >
                      X: {gx}px
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            guides: {
                              ...prev.guides,
                              x: prev.guides.x.filter((_, idx) => idx !== i),
                            },
                          }))
                        }
                      >
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                  {config.guides.y.map((gy, i) => (
                    <span
                      key={`gy_${i}`}
                      className="inline-flex items-center gap-1 rounded-md bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800 px-2 py-0.5 text-[10px] font-mono text-cyan-700 dark:text-cyan-300"
                    >
                      Y: {gy}px
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            guides: {
                              ...prev.guides,
                              y: prev.guides.y.filter((_, idx) => idx !== i),
                            },
                          }))
                        }
                      >
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {artboardTab === "layers" && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  onSelectIds(config.elements.filter((e) => !e.hidden).map((e) => e.id))
                }
              >
                Selecionar Tudo
              </Button>
              {lockedCount > 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    onUpdateConfig((prev) => ({
                      ...prev,
                      elements: prev.elements.map((e) => ({ ...e, locked: false })),
                    }))
                  }
                >
                  Desbloquear ({lockedCount})
                </Button>
              )}
              {hiddenCount > 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    onUpdateConfig((prev) => ({
                      ...prev,
                      elements: prev.elements.map((e) => ({ ...e, hidden: false })),
                    }))
                  }
                >
                  Mostrar ({hiddenCount})
                </Button>
              )}
            </div>

            <div className="space-y-1">
              {[...config.elements].reverse().map((el) => {
                const meta = CATALOG_BY_TYPE[el.type];
                const IconComp = resolveIcon(meta?.iconName);
                return (
                  <div
                    key={el.id}
                    onClick={() => onSelectIds([el.id])}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-lg border border-zinc-200/70 dark:border-zinc-800 px-2.5 py-1.5 hover:border-indigo-400 cursor-pointer",
                      el.hidden && "opacity-45",
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <IconComp size={13} className="text-indigo-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-zinc-800 dark:text-zinc-200 truncate">
                          {el.name}
                        </p>
                        <p className="text-[10px] font-mono text-zinc-400">
                          {el.x},{el.y} · {el.width}×{el.height}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateConfig((prev) => ({
                            ...prev,
                            elements: prev.elements.map((item) =>
                              item.id === el.id ? { ...item, hidden: !item.hidden } : item,
                            ),
                          }));
                        }}
                        className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                      >
                        {el.hidden ? <EyeOff size={12} /> : <Eye size={12} />}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateConfig((prev) => ({
                            ...prev,
                            elements: prev.elements.map((item) =>
                              item.id === el.id ? { ...item, locked: !item.locked } : item,
                            ),
                          }));
                        }}
                        className={cn(
                          "p-1",
                          el.locked ? "text-amber-500" : "text-zinc-400 hover:text-zinc-700",
                        )}
                      >
                        {el.locked ? <Lock size={12} /> : <Unlock size={12} />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {artboardTab === "project" && (
          <div className="space-y-3.5">
            <TextField
              size="sm"
              label="Título da Tela"
              value={config.title}
              onChange={(e) =>
                onUpdateConfig((prev) => ({ ...prev, title: e.target.value }), false)
              }
            />
            <TextField
              size="sm"
              label="Rota Sugerida (App Router)"
              value={config.route}
              onChange={(e) =>
                onUpdateConfig((prev) => ({ ...prev, route: e.target.value }), false)
              }
            />
            <TextField
              size="sm"
              label="Nome do Componente TSX Exportado"
              value={config.exportName}
              onChange={(e) =>
                onUpdateConfig((prev) => ({ ...prev, exportName: e.target.value }), false)
              }
            />
            <div className="space-y-1.5">
              <TextField
                size="sm"
                label="Prefixo RBAC (componentId)"
                value={config.componentIdPrefix}
                onChange={(e) =>
                  onUpdateConfig(
                    (prev) => ({ ...prev, componentIdPrefix: e.target.value }),
                    false,
                  )
                }
              />
              <Button
                size="sm"
                variant="outline"
                fullWidth
                leftIcon={<ShieldCheck size={13} />}
                onClick={() => {
                  const prefix = config.componentIdPrefix.trim().replace(/\.$/, "") || "app.ui";
                  onUpdateConfig((prev) => ({
                    ...prev,
                    elements: prev.elements.map((el, i) => ({
                      ...el,
                      componentId: `${prefix}.${el.type}.${i + 1}`,
                    })),
                  }));
                  toast.success("IDs de acesso RBAC padronizados em todos os elementos!");
                }}
              >
                Padronizar componentId em Todos
              </Button>
            </div>

            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40 p-3 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Diagnóstico da Tela
              </span>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-zinc-500">Elementos:</span>{" "}
                  <strong className="text-zinc-900 dark:text-zinc-100">
                    {config.elements.length}
                  </strong>
                </div>
                <div>
                  <span className="text-zinc-500">Grupos:</span>{" "}
                  <strong className="text-zinc-900 dark:text-zinc-100">{groupCount}</strong>
                </div>
                <div>
                  <span className="text-zinc-500">Largura Útil:</span>{" "}
                  <strong className="text-zinc-900 dark:text-zinc-100">{usableWidth}px</strong>
                </div>
                <div>
                  <span className="text-zinc-500">Bloqueados:</span>{" "}
                  <strong className="text-zinc-900 dark:text-zinc-100">{lockedCount}</strong>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <Button
                size="sm"
                variant="destructive"
                fullWidth
                leftIcon={<Trash2 size={13} />}
                disabled={config.elements.length === 0}
                onClick={onClearCanvas}
              >
                Limpar Todos os Elementos
              </Button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
