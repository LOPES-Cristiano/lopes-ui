'use client';

import { Search, X } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import DatePickerField from '../../form/DatePickerField';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../primitives/select';
import type { FilterField } from '../DataTable.types';

export function InlineFiltersBar<T = Record<string, unknown>>({
  filterFields,
  filters,
  safeRows,
  activeFilterCount,
  onFilterChange,
  onResetFilters,
}: {
  filterFields: FilterField<T>[];
  filters?: Record<string, string>;
  safeRows?: T[];
  activeFilterCount: number;
  onFilterChange?: (key: string, val: string) => void;
  onResetFilters?: () => void;
}) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {filterFields.map((field) => {
        const currentVal = filters?.[field.key] ?? '';

        if ((field.type === 'segmented' || field.type === 'badge') && field.options) {
          return (
            <div
              key={field.key}
              className="flex items-center bg-muted/60 p-0.5 rounded-lg border border-border/40 text-xs font-medium shrink-0 max-w-full overflow-x-auto no-scrollbar"
            >
              {field.options.map((opt) => {
                const isSelected = currentVal === opt.value || (!currentVal && opt.value === '');

                let count: number | null = null;
                if (field.showCount && safeRows) {
                  if (!opt.value) {
                    count = safeRows.length;
                  } else if (field.predicate) {
                    count = safeRows.filter((r) => field.predicate!(r, opt.value)).length;
                  } else {
                    count = safeRows.filter((r) => {
                      const rowVal = (r as Record<string, unknown> | null | undefined)?.[field.key];
                      return String(rowVal ?? '').toLowerCase() === opt.value.toLowerCase();
                    }).length;
                  }
                }

                const colorCls =
                  opt.color === 'emerald'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : opt.color === 'rose'
                      ? 'text-rose-600 dark:text-rose-400'
                      : opt.color === 'sky'
                        ? 'text-sky-600 dark:text-sky-400'
                        : opt.color === 'amber'
                          ? 'text-amber-600 dark:text-amber-400'
                          : opt.color === 'purple'
                            ? 'text-purple-600 dark:text-purple-400'
                            : 'text-foreground';

                return (
                  <button
                    data-component-id={`erp.data-table.filter-tab-${field.key}-${opt.value}`}
                    key={opt.value}
                    type="button"
                    onClick={() => onFilterChange?.(field.key, opt.value)}
                    className={twMerge(
                      'min-h-6 px-2.5 py-0.5 rounded-md transition-[color,background-color,border-color,box-shadow,opacity] cursor-pointer text-xs shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
                      isSelected
                        ? `bg-surface shadow-2xs font-bold ${colorCls}`
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <span>{opt.label}</span>
                    {count !== null && (
                      <span className="opacity-70 text-[10px] ml-1 tabular-nums">({count})</span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        }

        if (field.type === 'select' && field.options) {
          const selectedOpt = field.options.find((o) => o.value === currentVal);
          const defaultOpt = field.options.find((o) => o.value === '');
          const displayLabel =
            selectedOpt?.label ??
            defaultOpt?.label ??
            (field.label ? `${field.label}: Todos` : 'Todos');

          return (
            <Select
              key={field.key}
              value={currentVal || '__ALL__'}
              onValueChange={(val) => onFilterChange?.(field.key, val === '__ALL__' ? '' : val)}
            >
              <SelectTrigger className="h-8 w-auto min-w-[130px] shrink-0 gap-2 rounded-xl border border-border/80 bg-surface px-3 text-xs text-foreground shadow-2xs focus:ring-1 focus:ring-primary focus:border-primary">
                <SelectValue placeholder={displayLabel}>{displayLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent className="rounded-[var(--radius-overlay)] border border-border bg-popover shadow-[var(--shadow-floating)] text-xs">
                {field.options.map((opt) => (
                  <SelectItem
                    key={opt.value || '__ALL__'}
                    value={opt.value || '__ALL__'}
                    className="text-xs py-1.5 px-2.5 rounded-lg cursor-pointer"
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        }

        if (field.type === 'boolean') {
          const labelText = field.label ?? 'Status';
          const booleanDisplay =
            currentVal === 'true'
              ? 'Sim / Ativo'
              : currentVal === 'false'
                ? 'Não / Inativo'
                : `${labelText}: Todos`;

          return (
            <Select
              key={field.key}
              value={currentVal || '__ALL__'}
              onValueChange={(val) => onFilterChange?.(field.key, val === '__ALL__' ? '' : val)}
            >
              <SelectTrigger className="h-8 w-auto min-w-[120px] shrink-0 gap-2 rounded-xl border border-border/80 bg-surface px-3 text-xs text-foreground shadow-2xs focus:ring-1 focus:ring-primary focus:border-primary">
                <SelectValue placeholder={booleanDisplay}>{booleanDisplay}</SelectValue>
              </SelectTrigger>
              <SelectContent className="rounded-[var(--radius-overlay)] border border-border bg-popover shadow-[var(--shadow-floating)] text-xs">
                <SelectItem
                  value="__ALL__"
                  className="text-xs py-1.5 px-2.5 rounded-lg cursor-pointer"
                >
                  {labelText}: Todos
                </SelectItem>
                <SelectItem
                  value="true"
                  className="text-xs py-1.5 px-2.5 rounded-lg cursor-pointer"
                >
                  Sim / Ativo
                </SelectItem>
                <SelectItem
                  value="false"
                  className="text-xs py-1.5 px-2.5 rounded-lg cursor-pointer"
                >
                  Não / Inativo
                </SelectItem>
              </SelectContent>
            </Select>
          );
        }

        if (field.type === 'date') {
          return (
            <div
              key={field.key}
              className="min-w-[140px] sm:min-w-[160px] flex-1 sm:flex-initial"
            >
              <DatePickerField
                size="sm"
                value={currentVal}
                onChange={(val) => onFilterChange?.(field.key, val)}
                placeholder={field.placeholder ?? field.label ?? 'dd/mm/aaaa'}
                clearable
                componentId={`erp.data-table.filter-input-${field.key}`}
              />
            </div>
          );
        }

        return (
          <div
            key={field.key}
            className="relative min-w-[120px] sm:min-w-[150px] flex-1 sm:flex-initial"
          >
            <Search
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <input
              data-component-id={`erp.data-table.filter-input-${field.key}`}
              type={field.type === 'number' ? 'number' : 'text'}
              value={currentVal}
              onChange={(e) => onFilterChange?.(field.key, e.target.value)}
              placeholder={
                field.placeholder ??
                (field.label ? `Buscar ${field.label.toLowerCase()}...` : 'Buscar...')
              }
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              className="w-full h-7 pl-7 pr-6 text-xs bg-surface border border-border/70 rounded-lg text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 shadow-2xs"
            />
            {currentVal && (
              <button
                data-component-id={`erp.data-table.clear-filter-${field.key}`}
                type="button"
                onClick={() => onFilterChange?.(field.key, '')}
                className="absolute right-1 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
                aria-label="Limpar campo"
              >
                <X size={12} />
              </button>
            )}
          </div>
        );
      })}

      {activeFilterCount > 0 && onResetFilters && (
        <button
          data-component-id="erp.data-table.reset-filters"
          type="button"
          onClick={onResetFilters}
          aria-label="Limpar todos os filtros"
          className="inline-flex items-center gap-1 h-7 px-2 rounded-lg border border-border/70 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-[color,background-color,border-color,box-shadow,opacity] cursor-pointer shadow-2xs"
        >
          <X size={12} />
          <span>Limpar</span>
        </button>
      )}
    </div>
  );
}
