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
  indigo:
    "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 border-indigo-200/70 dark:border-indigo-900/60",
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
      className="w-[85vw] max-w-72 lg:w-72 shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col h-full select-none"
    >
      {/* Top header */}
      <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-6 w-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Blocks size={14} />
            </span>
            <div>
              <h2 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 leading-none">
                Adicionar à Tela
              </h2>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                Arraste para a tela ou clique
              </p>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel de blocos"
              className="h-7 w-7 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Simple 2-tab switcher */}
        <div className="grid grid-cols-2 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab("blocks")}
            className={cn(
              "rounded-lg py-1.5 transition-all cursor-pointer",
              tab === "blocks"
                ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200",
            )}
          >
            Blocos
          </button>
          <button
            type="button"
            onClick={() => setTab("sections")}
            className={cn(
              "rounded-lg py-1.5 transition-all cursor-pointer flex items-center justify-center gap-1",
              tab === "sections"
                ? "bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200",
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
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              tab === "blocks" ? "O que você quer colocar?" : "Buscar seção pronta..."
            }
            className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700/80 bg-zinc-50 dark:bg-zinc-800/60 pl-8 pr-7 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
          {search && (
            <button
              type="button"
              aria-label="Limpar busca"
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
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
                <p className="text-xs text-zinc-500">
                  Não encontramos &ldquo;{search}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Mostrar todos os blocos
                </button>
              </div>
            ) : (
              <>
                {filteredEasyGroups.map((grp) => (
                  <div key={grp.id} className="space-y-2">
                    <div className="px-0.5">
                      <h3 className="text-[11px] font-bold text-zinc-800 dark:text-zinc-200">
                        {grp.title}
                      </h3>
                      <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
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
                              "group relative flex flex-col items-center justify-center text-center rounded-xl border p-2.5 gap-1.5 cursor-grab active:cursor-grabbing transition-all duration-150",
                              isDrawingThis
                                ? "border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/50 ring-2 ring-indigo-500/25"
                                : "border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-sm",
                            )}
                          >
                            {/* Main click area -> inserts block immediately */}
                            <button
                              type="button"
                              onClick={() => onAddComponent(item.type)}
                              title={`Arraste para a tela ou clique para inserir "${item.friendlyName}"`}
                              className="w-full flex flex-col items-center gap-1.5 cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-indigo-500 rounded-lg"
                            >
                              <span
                                className={cn(
                                  "h-9 w-9 rounded-xl border flex items-center justify-center transition-transform duration-150 group-hover:scale-105",
                                  ACCENT_TILE_CLS[item.accent] || ACCENT_TILE_CLS.indigo,
                                )}
                              >
                                <IconComp size={17} />
                              </span>
                              <span className="text-[11px] font-semibold text-zinc-800 dark:text-zinc-100 leading-tight line-clamp-1">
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
                                "absolute top-1.5 right-1.5 h-6 w-6 rounded-md flex items-center justify-center transition-all cursor-pointer",
                                isDrawingThis
                                  ? "bg-indigo-600 text-white opacity-100"
                                  : "bg-zinc-100/90 dark:bg-zinc-800/90 text-zinc-500 hover:bg-indigo-600 hover:text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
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
                  <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <h3 className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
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
                            className="group flex items-center gap-2 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-2 hover:border-indigo-400 cursor-grab active:cursor-grabbing transition-colors"
                          >
                            <span
                              className={cn(
                                "h-7 w-7 rounded-lg border flex items-center justify-center shrink-0",
                                ACCENT_TILE_CLS[entry.accent] || ACCENT_TILE_CLS.indigo,
                              )}
                            >
                              <IconComp size={14} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 truncate">
                                {entry.label}
                              </div>
                              <div className="text-[10px] text-zinc-500 truncate">
                                {entry.description}
                              </div>
                            </div>
                            <Plus size={13} className="text-zinc-400 group-hover:text-indigo-600 shrink-0" />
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
            <div className="rounded-xl bg-indigo-50/80 dark:bg-indigo-950/35 border border-indigo-200/70 dark:border-indigo-900/50 p-2.5 text-[11px] text-indigo-900 dark:text-indigo-200 leading-relaxed">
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
                  className="w-full text-left rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-xs p-3 space-y-1 transition-all duration-150 cursor-grab active:cursor-grabbing group focus-visible:outline-2 focus-visible:outline-indigo-500"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      <span className="h-7 w-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                        <IconComp size={14} />
                      </span>
                      <span>{blk.name}</span>
                    </span>
                    <GripHorizontal size={14} className="text-zinc-300 dark:text-zinc-600 shrink-0" />
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-snug pl-9">
                    {blk.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer link to full catalog */}
      <div className="p-2.5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/50">
        <button
          type="button"
          onClick={onOpenFullCatalog}
          className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
        >
          Ver todos os {COMPONENT_CATALOG.length} componentes →
        </button>
      </div>
    </aside>
  );
}
