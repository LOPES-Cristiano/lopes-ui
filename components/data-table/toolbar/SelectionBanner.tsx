'use client';

import type React from 'react';
import { useState } from 'react';
import { X } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import type { DataTableBulkAction } from '../DataTable.types';

export function SelectionBanner<T = Record<string, unknown>>({
  selectedRows,
  selectedKeysCount,
  bulkActions,
  selectionBannerLabel,
  selectionBannerClassName,
  selectionBannerSlot,
  onClearSelection,
  onActionError,
}: {
  selectedRows: T[];
  selectedKeysCount?: number;
  bulkActions?: DataTableBulkAction<T>[];
  selectionBannerLabel?:
    | string
    | React.ReactNode
    | ((count: number, selectedRows: T[]) => React.ReactNode);
  selectionBannerClassName?: string;
  selectionBannerSlot?:
    | React.ReactNode
    | ((context: {
        selectedCount: number;
        selectedRows: T[];
        clearSelection: () => void;
      }) => React.ReactNode);
  onClearSelection: () => void;
  onActionError?: (error: unknown, actionName?: string) => void;
}) {
  const [runningBulkIdx, setRunningBulkIdx] = useState<number | null>(null);

  const effectiveCount = Math.max(selectedRows.length, selectedKeysCount ?? 0);
  if (effectiveCount <= 0) return null;

  if (selectionBannerSlot) {
    return typeof selectionBannerSlot === 'function'
      ? selectionBannerSlot({
          selectedCount: effectiveCount,
          selectedRows,
          clearSelection: onClearSelection,
        })
      : selectionBannerSlot;
  }

  const handleBulkClick = async (action: DataTableBulkAction<T>, index: number) => {
    if (action.disabled?.(selectedRows)) return;
    setRunningBulkIdx(index);
    try {
      await action.onClick(selectedRows);
      onClearSelection();
    } catch (err) {
      onActionError?.(err, typeof action.label === 'string' ? action.label : undefined);
    } finally {
      setRunningBulkIdx(null);
    }
  };

  return (
    <div
      className={twMerge(
        'flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/10 px-4 py-2.5 text-xs text-primary animate-in fade-in duration-150',
        selectionBannerClassName,
      )}
    >
      <div className="font-bold tabular-nums">
        {selectionBannerLabel
          ? typeof selectionBannerLabel === 'function'
            ? selectionBannerLabel(effectiveCount, selectedRows)
            : selectionBannerLabel
          : `${effectiveCount} item(ns) selecionado(s)`}
      </div>
      <div className="flex items-center gap-2">
        {bulkActions?.map((action, idx) => {
          const Icon = action.icon;
          const isDisabled = action.disabled?.(selectedRows);
          const isRunning = runningBulkIdx === idx;

          return (
            <button
              data-component-id={action.componentId || `erp.data-table.bulk-action-${idx}`}
              key={idx}
              type="button"
              disabled={isDisabled || isRunning}
              onClick={() => void handleBulkClick(action, idx)}
              className={twMerge(
                'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-bold transition-[color,background-color,border-color,box-shadow,opacity] cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
                action.danger
                  ? 'border-danger/40 bg-danger/10 text-danger hover:bg-danger/20'
                  : 'border-primary/40 bg-surface text-primary hover:bg-primary/20',
                action.buttonClassName,
              )}
            >
              {isRunning ? (
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                Icon && <Icon size={14} />
              )}
              <span>{action.label}</span>
            </button>
          );
        })}
        <button
          data-component-id="erp.data-table.clear-selection"
          type="button"
          onClick={onClearSelection}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold opacity-75 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-opacity cursor-pointer"
        >
          <X size={13} />
          Limpar
        </button>
      </div>
    </div>
  );
}
