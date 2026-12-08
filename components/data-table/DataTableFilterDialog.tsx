'use client';

import { useEffect } from 'react';
import { Filter, X } from 'lucide-react';
import TextField from '../form/TextField';
import NumberField from '../form/NumberField';
import SelectField from '../form/SelectField';
import DatePickerField from '../form/DatePickerField';
import type { FilterField } from './DataTable.types';

const BOOLEAN_FILTER_OPTIONS = [
  { value: 'true', label: 'Sim / Ativo' },
  { value: 'false', label: 'Não / Inativo' },
];

export function DataTableFilterDialog<T = Record<string, unknown>>({
  fields,
  values,
  onChange,
  onClose,
  onReset,
}: {
  fields: FilterField<T>[];
  values: Record<string, string>;
  onChange: (key: string, val: string) => void;
  onClose: () => void;
  onReset: () => void;
}) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // Deixa popovers internos (SelectField / DatePickerField em z-[9200]) fecharem primeiro
        if (document.querySelector('[role="listbox"], [role="grid"]')) return;
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="filter-dialog-title"
      data-floating-open="true"
      className="fixed inset-0 z-[7000] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150 overscroll-contain"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex w-full max-w-md flex-col rounded-[var(--radius-overlay)] bg-surface border border-border shadow-[var(--shadow-floating)] overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border bg-muted/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-primary" aria-hidden="true" />
            <h4 id="filter-dialog-title" className="text-sm font-bold text-foreground">
              Filtrar Registros
            </h4>
          </div>
          <button
            data-component-id="erp.data-table.close-filter-dialog"
            type="button"
            onClick={onClose}
            className="rounded-[var(--radius-control)] p-1 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
            aria-label="Fechar filtros"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Campos de Filtro */}
        <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto overscroll-contain">
          {fields.map((field) => {
            const currentVal = values[field.key] ?? '';
            const fieldLabel = field.label ?? field.key;
            const placeholder =
              field.placeholder ?? `Filtrar por ${fieldLabel.toLowerCase()}...`;

            if (
              (field.type === 'select' ||
                field.type === 'segmented' ||
                field.type === 'badge') &&
              field.options
            ) {
              return (
                <SelectField
                  key={field.key}
                  label={fieldLabel}
                  size="sm"
                  value={currentVal}
                  onChange={(val) => onChange(field.key, val)}
                  options={field.options}
                  placeholder="Todos"
                  clearable
                  componentId={`erp.data-table.filter-select-${field.key}`}
                />
              );
            }

            if (field.type === 'boolean') {
              return (
                <SelectField
                  key={field.key}
                  label={fieldLabel}
                  size="sm"
                  value={currentVal}
                  onChange={(val) => onChange(field.key, val)}
                  options={BOOLEAN_FILTER_OPTIONS}
                  placeholder="Todos"
                  clearable
                  componentId={`erp.data-table.filter-select-${field.key}`}
                />
              );
            }

            if (field.type === 'date') {
              return (
                <DatePickerField
                  key={field.key}
                  label={fieldLabel}
                  size="sm"
                  value={currentVal}
                  onChange={(val) => onChange(field.key, val)}
                  placeholder={field.placeholder ?? 'dd/mm/aaaa'}
                  clearable
                  componentId={`erp.data-table.filter-input-${field.key}`}
                />
              );
            }

            if (field.type === 'number') {
              const parsed = currentVal === '' ? '' : Number(currentVal);
              return (
                <NumberField
                  key={field.key}
                  label={fieldLabel}
                  size="sm"
                  value={parsed !== '' && Number.isNaN(parsed) ? '' : parsed}
                  onValueChange={(num) =>
                    onChange(field.key, num === null ? '' : String(num))
                  }
                  placeholder={placeholder}
                  componentId={`erp.data-table.filter-input-${field.key}`}
                />
              );
            }

            return (
              <TextField
                key={field.key}
                label={fieldLabel}
                size="sm"
                value={currentVal}
                onChange={(e) => onChange(field.key, e.target.value)}
                onClear={() => onChange(field.key, '')}
                clearable
                placeholder={placeholder}
                componentId={`erp.data-table.filter-input-${field.key}`}
              />
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border bg-muted/10 px-5 py-3">
          <button
            data-component-id="erp.data-table.reset-filter-dialog"
            type="button"
            onClick={() => {
              onReset();
              onClose();
            }}
            className="text-xs font-semibold text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 rounded-[var(--radius-control)] px-2 py-1 cursor-pointer transition-colors"
          >
            Limpar Filtros
          </button>
          <button
            data-component-id="erp.data-table.apply-filter-dialog"
            type="button"
            onClick={onClose}
            className="rounded-[var(--radius-control)] bg-primary px-5 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer shadow-[var(--shadow-control)]"
          >
            Aplicar
          </button>
        </div>
      </div>
    </div>
  );
}
