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
      <aside className="w-[88vw] max-w-80 lg:w-80 shrink-0 border-l border-border bg-surface flex flex-col h-full select-none">
        <div className="p-3 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-6 w-6 rounded-[var(--radius-control)] bg-brand-soft text-brand flex items-center justify-center">
              <Settings2 size={14} />
            </span>
            <div>
              <h2 className="text-xs font-bold text-foreground leading-none">
                Ajustes da Tela
              </h2>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Clique em um bloco para editá-lo
              </p>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel de ajustes"
              className="h-7 w-7 rounded-[var(--radius-control)] flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-hover cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-5 text-xs">
          {/* Device size visual cards */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-foreground">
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
                      "rounded-[var(--radius-card)] border p-2.5 flex flex-col items-center gap-1 text-center transition-colors duration-150 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                      active
                        ? "border-brand bg-brand-soft text-brand-soft-foreground ring-1 ring-brand/30"
                        : "border-border bg-surface text-foreground hover:border-brand-border",
                    )}
                  >
                    <DevIcon size={18} />
                    <span className="text-xs font-semibold">{dev.label}</span>
                    <span className="text-[10px] text-muted-foreground">{dev.shortDesc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Background color visual buttons */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-foreground">
              Cor do Fundo da Tela
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "white", label: "Branco", swatchColor: "#ffffff" },
                  { id: "slate", label: "Cinza Suave", swatchColor: "#f1f5f9" },
                  { id: "zinc", label: "Cinza Claro", swatchColor: "#e4e4e7" },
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
                      "rounded-[var(--radius-card)] border p-2 flex flex-col items-center gap-1.5 transition-colors duration-150 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                      active
                        ? "border-brand bg-brand-soft text-brand-soft-foreground font-bold"
                        : "border-border text-muted-foreground hover:text-foreground hover:border-brand-border",
                    )}
                  >
                    <span
                      className="h-5 w-5 rounded-full border border-border-strong"
                      style={{ backgroundColor: bg.swatchColor }}
                    />
                    <span className="text-[10px]">{bg.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Friendly guide box */}
          <div className="rounded-[var(--radius-card)] bg-surface-muted border border-border p-3 space-y-1.5 text-[11px] text-muted-foreground">
            <p className="font-bold text-foreground">Como montar sua tela:</p>
            <p>1. Arraste blocos da esquerda para a tela.</p>
            <p>2. Ou escolha uma forma na barra de cima e desenhe direto na tela.</p>
            <p>3. Clique em qualquer bloco para mudar cor, texto ou tamanho.</p>
          </div>

          {config.elements.length > 0 && (
            <div className="pt-2 border-t border-border">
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
    <aside className="w-[88vw] max-w-80 lg:w-80 shrink-0 border-l border-border bg-surface flex flex-col h-full select-none">
      {/* Header */}
      <div className="p-2.5 border-b border-border space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Settings2 size={14} className="text-brand" />
            <span className="text-xs font-bold uppercase tracking-wider text-foreground">
              Inspetor da Prancheta
            </span>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="h-6 w-6 rounded-[var(--radius-control)] flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-hover cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 rounded-[var(--radius-control)] bg-surface-muted p-0.5 text-[11px] font-semibold">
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
                "rounded-[calc(var(--radius-control)-2px)] py-1.5 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                artboardTab === t.id
                  ? "bg-surface text-foreground shadow-[var(--shadow-control)]"
                  : "text-muted-foreground hover:text-foreground",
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
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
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

            <div className="border-t border-border pt-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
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
                        "rounded-[var(--radius-control)] px-1.5 py-0.5 text-[10px] font-mono transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                        config.marginLeft === m && config.marginTop === m
                          ? "bg-brand text-brand-foreground"
                          : "bg-surface-muted text-muted-foreground hover:bg-surface-hover hover:text-foreground",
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

            <div className="border-t border-border pt-3.5 space-y-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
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

            <div className="border-t border-border pt-3.5 space-y-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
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
              <div className="border-t border-border pt-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-info">
                    Guias de Régua ({config.guides.x.length + config.guides.y.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateConfig((prev) => ({ ...prev, guides: { x: [], y: [] } }))
                    }
                    className="rounded text-[10px] text-danger hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  >
                    Limpar todas
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {config.guides.x.map((gx, i) => (
                    <span
                      key={`gx_${i}`}
                      className="inline-flex items-center gap-1 rounded-[var(--radius-control)] bg-info-soft border border-info-border px-2 py-0.5 text-[10px] font-mono text-info-soft-foreground"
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
                        className="cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                      >
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                  {config.guides.y.map((gy, i) => (
                    <span
                      key={`gy_${i}`}
                      className="inline-flex items-center gap-1 rounded-[var(--radius-control)] bg-info-soft border border-info-border px-2 py-0.5 text-[10px] font-mono text-info-soft-foreground"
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
                        className="cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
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
                      "flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-border px-2.5 py-1.5 hover:border-brand-border cursor-pointer transition-colors duration-150",
                      el.hidden && "opacity-45",
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <IconComp size={13} className="text-brand shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">
                          {el.name}
                        </p>
                        <p className="text-[10px] font-mono text-muted-foreground">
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
                        className="p-1 rounded-[var(--radius-control)] text-muted-foreground hover:text-foreground hover:bg-surface-hover cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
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
                          "p-1 rounded-[var(--radius-control)] hover:bg-surface-hover cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                          el.locked ? "text-warning" : "text-muted-foreground hover:text-foreground",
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

            <div className="rounded-[var(--radius-card)] border border-border bg-surface-muted p-3 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Diagnóstico da Tela
              </span>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-muted-foreground">Elementos:</span>{" "}
                  <strong className="text-foreground">
                    {config.elements.length}
                  </strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Grupos:</span>{" "}
                  <strong className="text-foreground">{groupCount}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Largura Útil:</span>{" "}
                  <strong className="text-foreground">{usableWidth}px</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Bloqueados:</span>{" "}
                  <strong className="text-foreground">{lockedCount}</strong>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-border">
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
