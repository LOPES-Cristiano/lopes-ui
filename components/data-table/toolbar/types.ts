import type React from 'react';
import type { DataTableBulkAction, FilterField, SortDir } from '../DataTable.types';

export interface DataTableActionItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick: () => void | Promise<void>;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  componentId?: string;
  buttonClassName?: string;
  tooltip?: string;
}

export interface DataTableToolbarProps<T = Record<string, unknown>> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  toolbarLeftSlot?: React.ReactNode;
  toolbarSlot?: React.ReactNode;
  tableActions?: DataTableActionItem[];
  maxInlineTableActions?: number;
  globalSearch?: boolean;
  searchPlaceholder?: string;
  searchQ: string;
  onSearchChange: (q: string) => void;
  filterFields?: FilterField<T>[];
  filterVariant?: 'modal' | 'inline';
  filters?: Record<string, string>;
  safeRows?: T[];
  totalRows?: number;
  onFilterChange?: (key: string, val: string) => void;
  onResetFilters?: () => void;
  activeFilterCount: number;
  onToggleFilterOpen: () => void;
  filterOpen: boolean;
  filterBtnRef: React.RefObject<HTMLButtonElement | null>;
  columnToggle?: boolean;
  hiddenColsCount: number;
  onToggleColPanelOpen: () => void;
  colPanelOpen: boolean;
  colBtnRef: React.RefObject<HTMLButtonElement | null>;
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
  onClose?: () => void;
  hasSortableColumns?: boolean;
  onOpenMobileSort?: () => void;
  sortKey?: string | null;
  sortDir?: SortDir;
  activeSortLabel?: string | null;
}
