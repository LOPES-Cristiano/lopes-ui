"use client";

import React, { useId, useState } from "react";
import { X } from "lucide-react";
import { cn } from "../../utils/cn";
import FieldWrapper from "./FieldWrapper";
import { useAccessControl } from "../useAccessControl";

export type FilterChipOption = {
  value: string;
  label: React.ReactNode;
  count?: number;
  icon?: React.ReactNode;
  disabled?: boolean;
  /** Access-control identifier for this specific option */
  componentId?: string;
  /** If false, renders the chip disabled instead of hiding it when access is denied (default: true) */
  hideIfDenied?: boolean;
};

export type FilterChipsBaseProps = {
  options: FilterChipOption[];
  /**
   * daisyUI `filter` pattern: when true in single-select mode, selecting an option
   * hides unselected options and reveals a dedicated `×` reset chip (default: false)
   */
  collapseUnselected?: boolean;
  /** Show an "All" / reset chip or clear button when a filter is active (default: true) */
  clearable?: boolean;
  /** Label for the optional "All" chip when nothing is selected */
  allLabel?: React.ReactNode;
  size?: "xs" | "sm" | "md";
  disabled?: boolean;
  /** FieldWrapper props */
  label?: string;
  helpText?: string;
  error?: string;
  required?: boolean;
  tooltip?: string;
  /** Access-control identifier */
  componentId?: string;
  /** If true, hides the entire filter group when access is denied (default: false) */
  hideIfDenied?: boolean;
  className?: string;
};

export type FilterChipsSingleProps = FilterChipsBaseProps & {
  /** Allow selecting multiple chips simultaneously (default: false) */
  multiple?: false;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
};

export type FilterChipsMultipleProps = FilterChipsBaseProps & {
  /** Allow selecting multiple chips simultaneously */
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
};

export type FilterChipsProps = FilterChipsSingleProps | FilterChipsMultipleProps;

const SIZE_CLS = {
  xs: "h-7 px-2.5 text-xs gap-1",
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-9 px-3.5 text-sm gap-1.5",
};

export default function FilterChips({
  options,
  value: controlledValue,
  defaultValue,
  onChange,
  multiple = false,
  collapseUnselected = false,
  clearable = true,
  allLabel,
  size = "sm",
  disabled = false,
  label,
  helpText,
  error,
  required,
  tooltip,
  componentId,
  hideIfDenied = false,
  className,
}: FilterChipsProps) {
  const autoId = useId();
  const { canAccess } = useAccessControl();
  const hasGroupPermission = !componentId || canAccess(componentId);

  const [internalValue, setInternalValue] = useState<string | string[]>(
    defaultValue ?? (multiple ? [] : "")
  );

  if (!hasGroupPermission && hideIfDenied) {
    return null;
  }

  const effectiveDisabled = Boolean(disabled || !hasGroupPermission);
  const currentValue = controlledValue !== undefined ? controlledValue : internalValue;

  const selectedArray: string[] = Array.isArray(currentValue)
    ? currentValue
    : currentValue
      ? [currentValue]
      : [];

  const hasSelection = selectedArray.length > 0;

  const commit = (next: string | string[]) => {
    if (effectiveDisabled) return;
    if (controlledValue === undefined) {
      setInternalValue(next);
    }
    const emit = onChange as ((value: string | string[]) => void) | undefined;
    emit?.(next);
  };

  const toggleOption = (optVal: string) => {
    if (effectiveDisabled) return;
    if (multiple) {
      const exists = selectedArray.includes(optVal);
      const next = exists
        ? selectedArray.filter((v) => v !== optVal)
        : [...selectedArray, optVal];
      commit(next);
    } else {
      const isSame = currentValue === optVal;
      commit(isSame && clearable ? "" : optVal);
    }
  };

  const handleReset = () => {
    commit(multiple ? [] : "");
  };

  const visibleOptions = options.filter((opt) => {
    const allowed = !opt.componentId || canAccess(opt.componentId);
    if (!allowed && opt.hideIfDenied !== false) return false;
    if (collapseUnselected && !multiple && hasSelection) {
      return selectedArray.includes(opt.value);
    }
    return true;
  });

  const chipsContent = (
    <div
      role="group"
      aria-label={label ?? "Filtros"}
      {...(componentId ? { "data-component-id": componentId } : {})}
      className={cn("flex flex-wrap items-center gap-1.5", className)}
    >
      {/* Optional "Todos" chip */}
      {allLabel && (!collapseUnselected || !hasSelection) && (
        <button
          type="button"
          disabled={effectiveDisabled}
          onClick={handleReset}
          className={cn(
            "inline-flex items-center justify-center rounded-full border font-medium transition-[color,background-color,border-color,box-shadow,opacity] duration-150 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
            SIZE_CLS[size],
            !hasSelection
              ? "border-primary bg-primary text-primary-foreground shadow-[var(--shadow-control)]"
              : "border-border bg-surface text-muted-foreground hover:bg-surface-hover",
            effectiveDisabled && "opacity-50"
          )}
        >
          {allLabel}
        </button>
      )}

      {/* DaisyUI filter reset button when collapsed */}
      {collapseUnselected && !multiple && hasSelection && clearable && (
        <button
          type="button"
          aria-label="Limpar filtro"
          disabled={effectiveDisabled}
          onClick={handleReset}
          className={cn(
            "inline-flex items-center justify-center rounded-full border border-border bg-surface-muted text-muted-foreground hover:bg-surface-hover transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
            size === "xs" ? "h-7 w-7" : size === "sm" ? "h-8 w-8" : "h-9 w-9",
            effectiveDisabled && "opacity-50"
          )}
        >
          <X size={14} />
        </button>
      )}

      {visibleOptions.map((opt) => {
        const isAllowed = !opt.componentId || canAccess(opt.componentId);
        const optDisabled = Boolean(effectiveDisabled || opt.disabled || !isAllowed);
        const isSelected = selectedArray.includes(opt.value);

        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={isSelected}
            disabled={optDisabled}
            {...(opt.componentId ? { "data-component-id": opt.componentId } : {})}
            onClick={() => !optDisabled && toggleOption(opt.value)}
            className={cn(
              "inline-flex items-center justify-center rounded-full border font-medium transition-[color,background-color,border-color,box-shadow,opacity] duration-150 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
              SIZE_CLS[size],
              isSelected
                ? "border-primary bg-primary text-primary-foreground shadow-[var(--shadow-control)]"
                : "border-border bg-surface text-surface-foreground hover:bg-surface-hover",
              optDisabled && "opacity-50"
            )}
          >
            {opt.icon && <span className="shrink-0">{opt.icon}</span>}
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={cn(
                  "ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold tabular-nums",
                  isSelected
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-surface-muted text-muted-foreground"
                )}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}

      {/* Reset button for multi-select or non-collapsed mode */}
      {!collapseUnselected && clearable && hasSelection && !allLabel && (
        <button
          type="button"
          disabled={effectiveDisabled}
          onClick={handleReset}
          className={cn(
            "inline-flex items-center rounded-full px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
            size === "xs" ? "h-7" : size === "sm" ? "h-8" : "h-9"
          )}
        >
          <X size={13} className="mr-1" />
          Limpar
        </button>
      )}
    </div>
  );

  if (label || helpText || error) {
    return (
      <FieldWrapper
        id={autoId}
        label={label}
        helpText={helpText}
        error={error}
        required={required}
        tooltip={tooltip}
      >
        {chipsContent}
      </FieldWrapper>
    );
  }

  return chipsContent;
}
