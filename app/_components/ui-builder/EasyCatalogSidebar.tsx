"use client";

import React, { useMemo, useState } from "react";
import {
  Blocks,
  GripHorizontal,
  PenTool,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { DND_COMPONENT_MIME } from "./CanvasPanels";
import {
  COMPONENT_CATALOG,
  COMPOSITE_BLOCKS,
  resolveIcon,
} from "./catalog-and-defaults";
import { EASY_BLOCKS, EASY_BLOCK_GROUPS } from "./easy-mode-config";
import type { UIComponentType, UICompositeBlockDefinition } from "./types";

export const DND_COMPOSITE_MIME = "application/x-lopes-ui-composite";

const ACCENT_TILE_CLS: Record<string, string> = {
  indigo: "bg-brand-soft text-brand-soft-foreground border-brand-border",
  emerald:
    "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-900/60",
  amber:
    "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 border-amber-200/70 dark:border-amber-900/60",
  sky: "bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400 border-sky-200/70 dark:border-sky-900/60",
  violet:
    "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400 border-violet-200/70 dark:border-violet-900/60",
  teal: "bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400 border-teal-200/70 dark:border-teal-900/60",
  rose: "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 border-rose-200/70 dark:border-rose-900/60",
};

export interface EasyCatalogSidebarProps {
  activeDrawType: UIComponentType | null;
  onAddComponent: (type: UIComponentType) => void;
  onSelectDrawTool: (type: UIComponentType) => void;
  onAddCompositeBlock: (block: UICompositeBlockDefinition) => void;
  onDragStartComponent: (type: UIComponentType) => void;
  onDragStartComposite: (blockId: string) => void;
  onDragEndCatalog: () => void;
  onOpenFullCatalog: () => void;
  onClose?: () => void;
}

export default function EasyCatalogSidebar({
  activeDrawType,
  onAddComponent,
  onSelectDrawTool,
  onAddCompositeBlock,
  onDragStartComponent,
  onDragStartComposite,
  onDragEndCatalog,
  onOpenFullCatalog,
  onClose,
}: EasyCatalogSidebarProps) {
  const [tab, setTab] = useState<"blocks" | "sections">("blocks");
  const [search, setSearch] = useState("");

  const normalizedQuery = search
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const filteredEasyGroups = useMemo(() => {
    return EASY_BLOCK_GROUPS.map((grp) => {
      const items = EASY_BLOCKS.filter((item) => {
        if (item.group !== grp.id) return false;
        if (!normalizedQuery) return true;
        const hay = `${item.friendlyName} ${item.shortHint} ${item.type}`
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        return hay.includes(normalizedQuery);
      });
      return { ...grp, items };
    }).filter((g) => g.items.length > 0);
  }, [normalizedQuery]);

  // If the user searches for something outside the 20 essential blocks, also show matches from the full catalog
  const extraSearchMatches = useMemo(() => {
    if (!normalizedQuery) return [];
    const easySet = new Set(EASY_BLOCKS.map((b) => b.type));
    return COMPONENT_CATALOG.filter((entry) => {
      if (easySet.has(entry.type)) return false;
      const hay = `${entry.label} ${entry.lopesComponent} ${entry.description}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      return hay.includes(normalizedQuery);
    }).slice(0, 12);
  }, [normalizedQuery]);

  const filteredSections = useMemo(() => {
    if (!normalizedQuery) return COMPOSITE_BLOCKS;
    return COMPOSITE_BLOCKS.filter((blk) => {
      const hay = `${blk.name} ${blk.category} ${blk.description}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      return hay.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  return (
    <aside
      aria-label="Paleta de blocos"
      className="w-[85vw] max-w-72 lg:w-72 shrink-0 border-r border-border bg-surface flex flex-col h-full select-none"
    >
      {/* Top header */}
      <div className="p-3 border-b border-border space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-6 w-6 rounded-[var(--radius-control)] bg-brand-soft text-brand-soft-foreground flex items-center justify-center">
              <Blocks size={14} />
            </span>
            <div>
              <h2 className="text-xs font-bold text-foreground leading-none">
                Adicionar à Tela
              </h2>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Arraste para a tela ou clique
              </p>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel de blocos"
              className="h-7 w-7 rounded-[var(--radius-control)] flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Simple 2-tab switcher */}
        <div className="grid grid-cols-2 rounded-[var(--radius-card)] bg-surface-muted p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab("blocks")}
            className={cn(
              "rounded-[var(--radius-control)] py-1.5 transition-colors duration-150 cursor-pointer",
              tab === "blocks"
                ? "bg-surface text-foreground shadow-[var(--shadow-control)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Blocos
          </button>
          <button
            type="button"
            onClick={() => setTab("sections")}
            className={cn(
              "rounded-[var(--radius-control)] py-1.5 transition-colors duration-150 cursor-pointer flex items-center justify-center gap-1",
              tab === "sections"
                ? "bg-surface text-brand shadow-[var(--shadow-control)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Sparkles size={12} />
            Seções Prontas
          </button>
        </div>

        {/* Friendly search */}
        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              tab === "blocks" ? "O que você quer colocar?" : "Buscar seção pronta..."
            }
            className="w-full rounded-[var(--radius-control)] border border-border bg-surface-muted/70 pl-8 pr-7 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-brand focus:ring-2 focus:ring-ring/40"
          />
          {search && (
            <button
              type="button"
              aria-label="Limpar busca"
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable visual tiles */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-5">
        {tab === "blocks" ? (
          <>
            {filteredEasyGroups.length === 0 && extraSearchMatches.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <p className="text-xs text-muted-foreground">
                  Não encontramos &ldquo;{search}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="text-xs font-semibold text-brand hover:underline cursor-pointer"
                >
                  Mostrar todos os blocos
                </button>
              </div>
            ) : (
              <>
                {filteredEasyGroups.map((grp) => (
                  <div key={grp.id} className="space-y-2">
                    <div className="px-0.5">
                      <h3 className="text-[11px] font-bold text-foreground">
                        {grp.title}
                      </h3>
                      <p className="text-[10px] text-muted-foreground">
                        {grp.subtitle}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {grp.items.map((item) => {
                        const IconComp = resolveIcon(item.iconName);
                        const isDrawingThis = activeDrawType === item.type;
                        return (
                          <div
                            key={item.type}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData(DND_COMPONENT_MIME, item.type);
                              e.dataTransfer.effectAllowed = "copy";
                              onDragStartComponent(item.type);
                            }}
                            onDragEnd={onDragEndCatalog}
                            className={cn(
                              "group relative flex flex-col items-center justify-center text-center rounded-[var(--radius-card)] border p-2.5 gap-1.5 cursor-grab active:cursor-grabbing transition-[border-color,background-color,box-shadow] duration-150",
                              isDrawingThis
                                ? "border-brand bg-brand-soft ring-2 ring-brand/25"
                                : "border-border bg-surface hover:border-brand-border hover:shadow-[var(--shadow-control)]",
                            )}
                          >
                            {/* Main click area -> inserts block immediately */}
                            <button
                              type="button"
                              onClick={() => onAddComponent(item.type)}
                              title={`Arraste para a tela ou clique para inserir "${item.friendlyName}"`}
                              className="w-full flex flex-col items-center gap-1.5 cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-brand rounded-[var(--radius-control)]"
                            >
                              <span
                                className={cn(
                                  "h-9 w-9 rounded-[var(--radius-card)] border flex items-center justify-center transition-transform duration-150 group-hover:scale-105",
                                  ACCENT_TILE_CLS[item.accent] || ACCENT_TILE_CLS.indigo,
                                )}
                              >
                                <IconComp size={17} />
                              </span>
                              <span className="text-[11px] font-semibold text-foreground leading-tight line-clamp-1">
                                {item.friendlyName}
                              </span>
                            </button>

                            {/* Quick "Desenhar na tela" button (Paint mode) */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectDrawTool(item.type);
                              }}
                              title={`Desenhar "${item.friendlyName}" na tela (clique e arraste)`}
                              aria-label={`Desenhar ${item.friendlyName} na tela`}
                              className={cn(
                                "absolute top-1.5 right-1.5 h-6 w-6 rounded-[var(--radius-control)] flex items-center justify-center transition-[background-color,color,opacity] duration-150 cursor-pointer",
                                isDrawingThis
                                  ? "bg-brand text-brand-foreground opacity-100"
                                  : "bg-surface-muted text-muted-foreground hover:bg-brand hover:text-brand-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
                              )}
                            >
                              <PenTool size={11} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {extraSearchMatches.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-border">
                    <h3 className="text-[11px] font-bold text-muted-foreground">
                      Outros resultados ({extraSearchMatches.length})
                    </h3>
                    <div className="space-y-1">
                      {extraSearchMatches.map((entry) => {
                        const IconComp = resolveIcon(entry.iconName);
                        return (
                          <div
                            key={entry.type}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData(DND_COMPONENT_MIME, entry.type);
                              e.dataTransfer.effectAllowed = "copy";
                              onDragStartComponent(entry.type);
                            }}
                            onDragEnd={onDragEndCatalog}
                            onClick={() => onAddComponent(entry.type)}
                            className="group flex items-center gap-2 rounded-[var(--radius-card)] border border-border bg-surface p-2 hover:border-brand-border cursor-grab active:cursor-grabbing transition-colors duration-150"
                          >
                            <span
                              className={cn(
                                "h-7 w-7 rounded-[var(--radius-control)] border flex items-center justify-center shrink-0",
                                ACCENT_TILE_CLS[entry.accent] || ACCENT_TILE_CLS.indigo,
                              )}
                            >
                              <IconComp size={14} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-semibold text-foreground truncate">
                                {entry.label}
                              </div>
                              <div className="text-[10px] text-muted-foreground truncate">
                                {entry.description}
                              </div>
                            </div>
                            <Plus size={13} className="text-muted-foreground group-hover:text-brand shrink-0" />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <div className="space-y-2.5">
            <div className="rounded-[var(--radius-card)] bg-brand-soft border border-brand-border p-2.5 text-[11px] text-brand-soft-foreground leading-relaxed">
              <strong>Atalho rápido:</strong> arraste uma seção inteira para a tela ou clique para montar vários blocos juntos de uma vez.
            </div>
            {filteredSections.map((blk) => {
              const IconComp = resolveIcon(blk.iconName);
              return (
                <div
                  key={blk.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData(DND_COMPOSITE_MIME, blk.id);
                    e.dataTransfer.effectAllowed = "copy";
                    onDragStartComposite(blk.id);
                  }}
                  onDragEnd={onDragEndCatalog}
                  onClick={() => onAddCompositeBlock(blk)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onAddCompositeBlock(blk);
                    }
                  }}
                  className="w-full text-left rounded-[var(--radius-card)] border border-border bg-surface hover:border-brand-border hover:shadow-[var(--shadow-control)] p-3 space-y-1 transition-[border-color,box-shadow] duration-150 cursor-grab active:cursor-grabbing group focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-foreground group-hover:text-brand transition-colors duration-150">
                      <span className="h-7 w-7 rounded-[var(--radius-control)] bg-brand-soft text-brand-soft-foreground flex items-center justify-center shrink-0">
                        <IconComp size={14} />
                      </span>
                      <span>{blk.name}</span>
                    </span>
                    <GripHorizontal size={14} className="text-muted-foreground/60 shrink-0" />
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-snug pl-9">
                    {blk.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer link to full catalog */}
      <div className="p-2.5 border-t border-border bg-surface-muted/60">
        <button
          type="button"
          onClick={onOpenFullCatalog}
          className="w-full rounded-[var(--radius-control)] border border-border bg-surface hover:border-brand-border hover:text-brand px-2.5 py-1.5 text-[11px] font-semibold text-muted-foreground transition-colors duration-150 cursor-pointer"
        >
          Ver todos os {COMPONENT_CATALOG.length} componentes →
        </button>
      </div>
    </aside>
  );
}
