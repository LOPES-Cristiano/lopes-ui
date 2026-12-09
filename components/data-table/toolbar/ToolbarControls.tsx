'use client';

import type React from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Filter,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import type { SortDir } from '../DataTable.types';

export function ToolbarSearchInput({
  searchQ,
  searchPlaceholder,
  onSearchChange,
  className,
}: {
  searchQ: string;
  searchPlaceholder?: string;
  onSearchChange: (q: string) => void;
  className?: string;
}) {
  return (
    <search className={twMerge('relative min-w-0 flex-1 sm:flex-initial', className)}>
      <Search
        size={14}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
      />
      <input
        data-component-id="erp.data-table.search"
        type="text"
        value={searchQ}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder={searchPlaceholder ?? 'Buscar...'}
        aria-label="Buscar na tabela"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        className="w-full h-8 pl-8 pr-7 rounded-xl border border-border/80 bg-surface text-xs text-foreground placeholder-muted-foreground shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-[color,background-color,border-color,box-shadow,opacity]"
      />
      {searchQ && (
        <button
          data-component-id="erp.data-table.clear-search"
          type="button"
          onClick={() => onSearchChange('')}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
          aria-label="Limpar busca"
        >
          <X size={13} />
        </button>
      )}
    </search>
  );
}

export function ToolbarFilterButton({
  filterBtnRef,
  filterOpen,
  activeFilterCount,
  onToggleFilterOpen,
  variant,
}: {
  filterBtnRef: React.RefObject<HTMLButtonElement | null>;
  filterOpen: boolean;
  activeFilterCount: number;
  onToggleFilterOpen: () => void;
  variant: 'header' | 'standalone';
}) {
  const isHeader = variant === 'header';

  return (
    <button
      data-component-id={
        isHeader ? 'erp.data-table.header-toggle-filters' : 'erp.data-table.toggle-filters'
      }
      ref={filterBtnRef}
      type="button"
      onClick={onToggleFilterOpen}
      aria-expanded={filterOpen}
      aria-haspopup="dialog"
      className={twMerge(
        'shrink-0 flex items-center justify-center gap-1.5 h-8 rounded-xl border text-xs font-semibold transition-[color,background-color,border-color,box-shadow,opacity] cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
        isHeader ? 'px-2.5 sm:px-3' : 'px-2.5 sm:px-3.5',
        activeFilterCount > 0
          ? 'border-primary/50 bg-primary/10 text-primary'
          : 'border-border/80 bg-surface text-foreground hover:bg-muted/30',
      )}
    >
      <Filter size={isHeader ? 13 : 14} className="text-muted-foreground" />
      <span>Filtros</span>
      {activeFilterCount > 0 && (
        <span
          className={twMerge(
            'flex px-1 items-center justify-center rounded-full bg-primary/20 text-primary font-bold tabular-nums',
            isHeader ? 'h-4 min-w-4 text-[10px]' : 'h-5 min-w-5 text-[11px]',
          )}
        >
          {activeFilterCount}
        </span>
      )}
    </button>
  );
}

export function ToolbarMobileSortButton({
  onOpenMobileSort,
  sortKey,
  sortDir,
  activeSortLabel,
  variant,
}: {
  onOpenMobileSort: () => void;
  sortKey?: string | null;
  sortDir?: SortDir;
  activeSortLabel?: string | null;
  variant: 'header' | 'standalone';
}) {
  return (
    <button
      data-component-id={
        variant === 'header' ? 'erp.data-table.header-mobile-sort' : 'erp.data-table.mobile-sort'
      }
      type="button"
      onClick={onOpenMobileSort}
      aria-haspopup="dialog"
      aria-label={activeSortLabel ? `Ordenado por ${activeSortLabel}` : 'Ordenar'}
      className={twMerge(
        'md:hidden shrink-0 inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-xl border text-xs font-semibold transition-[color,background-color,border-color,box-shadow,opacity] cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
        sortKey
          ? 'border-primary/50 bg-primary/10 text-primary'
          : 'border-border/80 bg-surface text-foreground hover:bg-muted/30',
      )}
    >
      {sortKey && sortDir === 'asc' ? (
        <ArrowUp size={13} className="text-primary" />
      ) : sortKey && sortDir === 'desc' ? (
        <ArrowDown size={13} className="text-primary" />
      ) : (
        <ArrowUpDown size={13} className="text-muted-foreground" />
      )}
      <span className="max-w-24 truncate">{activeSortLabel ?? 'Ordenar'}</span>
    </button>
  );
}

export function ToolbarColumnToggleButton({
  colBtnRef,
  colPanelOpen,
  hiddenColsCount,
  onToggleColPanelOpen,
  variant,
}: {
  colBtnRef: React.RefObject<HTMLButtonElement | null>;
  colPanelOpen: boolean;
  hiddenColsCount: number;
  onToggleColPanelOpen: () => void;
  variant: 'header' | 'standalone';
}) {
  const isHeader = variant === 'header';

  return (
    <button
      data-component-id={
        isHeader ? 'erp.data-table.header-toggle-columns' : 'erp.data-table.toggle-columns'
      }
      ref={colBtnRef}
      type="button"
      onClick={onToggleColPanelOpen}
      aria-expanded={colPanelOpen}
      aria-haspopup="dialog"
      className={twMerge(
        'hidden sm:inline-flex items-center gap-1.5 px-3 rounded-xl border border-border/80 bg-surface text-xs font-semibold text-foreground hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-[color,background-color,border-color,box-shadow,opacity] cursor-pointer shadow-2xs',
        isHeader ? 'h-8' : 'py-1.5',
      )}
    >
      <SlidersHorizontal size={isHeader ? 13 : 14} />
      <span>Colunas</span>
      {hiddenColsCount > 0 && (
        <span
          className={twMerge(
            'flex h-4 items-center justify-center rounded-full bg-muted text-[10px] text-foreground font-bold tabular-nums',
            isHeader ? 'min-w-4 px-1' : 'w-4',
          )}
        >
          {hiddenColsCount}
        </span>
      )}
    </button>
  );
}
