'use client';

import { useEffect, useRef, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { InlineFiltersBar } from './toolbar/InlineFiltersBar';
import { SelectionBanner } from './toolbar/SelectionBanner';
import { ToolbarActionsMenu } from './toolbar/ToolbarActionsMenu';
import {
  ToolbarColumnToggleButton,
  ToolbarFilterButton,
  ToolbarMobileSortButton,
  ToolbarSearchInput,
} from './toolbar/ToolbarControls';
import type { DataTableToolbarProps } from './toolbar/types';

export function DataTableToolbar<T = Record<string, unknown>>({
  title,
  description,
  toolbarLeftSlot,
  toolbarSlot,
  tableActions,
  maxInlineTableActions,
  globalSearch,
  searchPlaceholder,
  searchQ,
  onSearchChange,
  filterFields,
  filterVariant,
  filters,
  safeRows,
  onFilterChange,
  onResetFilters,
  activeFilterCount,
  onToggleFilterOpen,
  filterOpen,
  filterBtnRef,
  columnToggle,
  hiddenColsCount,
  onToggleColPanelOpen,
  colPanelOpen,
  colBtnRef,
  selectedRows,
  selectedKeysCount,
  bulkActions,
  selectionBannerLabel,
  selectionBannerClassName,
  selectionBannerSlot,
  onClearSelection,
  onActionError,
  hasSortableColumns,
  onOpenMobileSort,
  sortKey,
  sortDir,
  activeSortLabel,
}: DataTableToolbarProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const hasHeaderContent =
    title ||
    description ||
    toolbarLeftSlot ||
    toolbarSlot ||
    (tableActions && tableActions.length > 0);
  const isInline = filterVariant === 'inline';

  return (
    <div className="w-full space-y-2">
      {hasHeaderContent && (
        <div
          ref={containerRef}
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 pb-1"
        >
          <div className="flex items-start justify-between gap-3 min-w-0 w-full md:w-auto max-w-full md:max-w-md lg:max-w-xl">
            <div className="min-w-0">
              {title && (
                <div className="text-base sm:text-lg font-bold text-foreground tracking-tight">
                  {title}
                </div>
              )}
              {description && (
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 whitespace-normal">
                  {description}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end ml-auto">
            {globalSearch && (
              <ToolbarSearchInput
                searchQ={searchQ}
                searchPlaceholder={searchPlaceholder}
                onSearchChange={onSearchChange}
                className="sm:w-56 md:w-60"
              />
            )}
            {toolbarLeftSlot}

            {filterFields && filterFields.length > 0 && !isInline && (
              <ToolbarFilterButton
                filterBtnRef={filterBtnRef}
                filterOpen={filterOpen}
                activeFilterCount={activeFilterCount}
                onToggleFilterOpen={onToggleFilterOpen}
                variant="header"
              />
            )}

            {hasSortableColumns && onOpenMobileSort && (
              <ToolbarMobileSortButton
                onOpenMobileSort={onOpenMobileSort}
                sortKey={sortKey}
                sortDir={sortDir}
                activeSortLabel={activeSortLabel}
                variant="header"
              />
            )}

            {columnToggle && (
              <ToolbarColumnToggleButton
                colBtnRef={colBtnRef}
                colPanelOpen={colPanelOpen}
                hiddenColsCount={hiddenColsCount}
                onToggleColPanelOpen={onToggleColPanelOpen}
                variant="header"
              />
            )}

            {toolbarSlot}

            <ToolbarActionsMenu
              tableActions={tableActions}
              maxInlineTableActions={maxInlineTableActions}
              containerWidth={containerWidth}
            />
          </div>
        </div>
      )}

      {!hasHeaderContent &&
        (globalSearch ||
          (filterFields && filterFields.length > 0) ||
          columnToggle ||
          Boolean(hasSortableColumns && onOpenMobileSort) ||
          toolbarLeftSlot ||
          toolbarSlot) && (
          <div
            className={twMerge(
              'flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 py-0.5',
              !globalSearch &&
                !(filterFields && filterFields.length > 0) &&
                !columnToggle &&
                !toolbarLeftSlot &&
                !toolbarSlot &&
                'md:hidden',
            )}
          >
            <div className="flex flex-wrap items-center gap-2 justify-start md:justify-end flex-1 w-full">
              {globalSearch && (
                <ToolbarSearchInput
                  searchQ={searchQ}
                  searchPlaceholder={searchPlaceholder}
                  onSearchChange={onSearchChange}
                  className="sm:w-60 md:w-64"
                />
              )}
              {toolbarLeftSlot}

              {filterFields && filterFields.length > 0 && isInline && (
                <InlineFiltersBar
                  filterFields={filterFields}
                  filters={filters}
                  safeRows={safeRows}
                  activeFilterCount={activeFilterCount}
                  onFilterChange={onFilterChange}
                  onResetFilters={onResetFilters}
                />
              )}

              {filterFields && filterFields.length > 0 && !isInline && (
                <ToolbarFilterButton
                  filterBtnRef={filterBtnRef}
                  filterOpen={filterOpen}
                  activeFilterCount={activeFilterCount}
                  onToggleFilterOpen={onToggleFilterOpen}
                  variant="standalone"
                />
              )}

              {hasSortableColumns && onOpenMobileSort && (
                <ToolbarMobileSortButton
                  onOpenMobileSort={onOpenMobileSort}
                  sortKey={sortKey}
                  sortDir={sortDir}
                  activeSortLabel={activeSortLabel}
                  variant="standalone"
                />
              )}

              {columnToggle && (
                <ToolbarColumnToggleButton
                  colBtnRef={colBtnRef}
                  colPanelOpen={colPanelOpen}
                  hiddenColsCount={hiddenColsCount}
                  onToggleColPanelOpen={onToggleColPanelOpen}
                  variant="standalone"
                />
              )}
            </div>
          </div>
        )}

      <SelectionBanner
        selectedRows={selectedRows}
        selectedKeysCount={selectedKeysCount}
        bulkActions={bulkActions}
        selectionBannerLabel={selectionBannerLabel}
        selectionBannerClassName={selectionBannerClassName}
        selectionBannerSlot={selectionBannerSlot}
        onClearSelection={onClearSelection}
        onActionError={onActionError}
      />
    </div>
  );
}
