"use client";

import React, { useId } from "react";
import { twMerge } from "tailwind-merge";
import { AlertCircle } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { FieldTooltip } from "./FieldWrapper";
import { useAccessControl } from "../useAccessControl";

// ── Types ─────────────────────────────────────────────────────────────────────

export type SwitchProps = {
  id?: string;
  name?: string;
  label?: string;
  /** Label rendered to the right of the toggle (inline). Use instead of `label` for compact rows. */
  inlineLabel?: string;
  /** Description rendered below the label */
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  required?: boolean;
  /** Tooltip shown on hover of the ? icon */
  tooltip?: string;
  /** Validation error */
  error?: string;
  /** Subtle helper text below the toggle */
  helpText?: string;
  size?: "sm" | "md" | "lg";
  /** Color of the track when ON */
  color?: "primary" | "brand" | "indigo" | "emerald" | "sky" | "rose" | "amber" | "zinc";
  /** When true, the label is rendered to the left of the toggle */
  labelLeft?: boolean;
  /** Tailwind width class of the outer wrapper */
  width?: string;
  className?: string;
  /** Access-control identifier — emitted as data-component-id */
  componentId?: string;
  /** If true, hides the component when access is denied instead of disabling it */
  hideIfDenied?: boolean;
};

// ── Constants ─────────────────────────────────────────────────────────────────

const SIZE = {
  sm: { track: "h-4 w-7",   thumb: "h-3 w-3",     travelPx: 12, text: "text-xs",   gap: "gap-2"   },
  md: { track: "h-5 w-9",   thumb: "h-3.5 w-3.5", travelPx: 16, text: "text-sm",   gap: "gap-2.5" },
  lg: { track: "h-6 w-11",  thumb: "h-4.5 w-4.5", travelPx: 20, text: "text-base", gap: "gap-3"   },
} as const;

const TRACK_ON: Record<NonNullable<SwitchProps["color"]>, string> = {
  primary: "bg-primary",
  brand:   "bg-brand",
  indigo:  "bg-primary",
  emerald: "bg-success",
  sky:     "bg-info",
  rose:    "bg-danger",
  amber:   "bg-warning",
  zinc:    "bg-foreground/65",
};

const FOCUS_RING: Record<NonNullable<SwitchProps["color"]>, string> = {
  primary: "peer-focus-visible:ring-ring/40",
  brand:   "peer-focus-visible:ring-brand/45",
  indigo:  "peer-focus-visible:ring-ring/40",
  emerald: "peer-focus-visible:ring-success/45",
  sky:     "peer-focus-visible:ring-info/45",
  rose:    "peer-focus-visible:ring-danger/45",
  amber:   "peer-focus-visible:ring-warning/45",
  zinc:    "peer-focus-visible:ring-ring/40",
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function Switch({
  id: idProp,
  name,
  label,
  inlineLabel,
  description,
  checked,
  defaultChecked,
  onChange,
  disabled = false,
  required = false,
  tooltip,
  error,
  helpText,
  size = "md",
  color = "indigo",
  labelLeft = false,
  width,
  className,
  componentId,
  hideIfDenied = false,
}: SwitchProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const s = SIZE[size];
  const prefersReducedMotion = useReducedMotion();
  const { canAccess } = useAccessControl();
  const hasPermission = !componentId || canAccess(componentId);
  const effectiveDisabled = Boolean(disabled || !hasPermission);

  // Controlled vs uncontrolled
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked ?? false);
  const isChecked = checked !== undefined ? checked : internalChecked;

  if (!hasPermission && hideIfDenied) return null;

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (effectiveDisabled) return;
    const next = e.target.checked;
    if (checked === undefined) setInternalChecked(next);
    onChange?.(next);
  }

  // ── Toggle visual ──────────────────────────────────────────────────────────
  const toggleEl = (
    <label
      htmlFor={id}
      className={twMerge(
        "relative shrink-0 inline-flex cursor-pointer",
        effectiveDisabled && "cursor-not-allowed opacity-50",
      )}
    >
      <input
        id={id}
        name={name}
        type="checkbox"
        role="switch"
        aria-checked={isChecked}
        checked={isChecked}
        onChange={handleChange}
        disabled={effectiveDisabled}
        required={required}
        aria-describedby={error ? `${id}-error` : helpText ? `${id}-help` : undefined}
        className="peer sr-only"
        data-component-id={componentId || (idProp ? `erp.form.switch.${idProp}` : undefined)}
      />
      {/* Track */}
      <span
        className={twMerge(
          "flex items-center rounded-full transition-colors duration-200 ease-in-out ring-1",
          s.track,
          isChecked
            ? twMerge(TRACK_ON[color], "ring-transparent")
            : "bg-surface-muted ring-input-border hover:ring-border-strong",
          "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
          FOCUS_RING[color],
          error && "ring-2 ring-danger",
        )}
        aria-hidden="true"
      >
        {/* Thumb */}
        <motion.span
          initial={false}
          animate={{
            x: isChecked ? s.travelPx : 0,
            scale: 1,
          }}
          whileTap={effectiveDisabled || prefersReducedMotion ? undefined : { scaleX: 1.22, scaleY: 0.92 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { type: "spring", stiffness: 520, damping: 30, mass: 0.65 }
          }
          className={twMerge(
            "ml-0.5 rounded-full shadow-[var(--shadow-control)]",
            isChecked && (color === "indigo" || color === "primary")
              ? "bg-primary-foreground"
              : "bg-brand-foreground",
            s.thumb,
          )}
        />
      </span>
    </label>
  );

  // ── Inline label (right of toggle) ─────────────────────────────────────────
  const inlineLabelEl = inlineLabel ? (
    <label
      htmlFor={id}
      className={twMerge(
        "flex flex-col cursor-pointer select-none leading-snug",
        effectiveDisabled && "cursor-not-allowed opacity-50",
      )}
    >
      <span className={twMerge("font-medium text-surface-foreground", s.text)}>{inlineLabel}</span>
      {description && (
        <span className="text-xs text-muted-foreground text-pretty mt-0.5">{description}</span>
      )}
    </label>
  ) : null;

  // ── Top label (above toggle) ───────────────────────────────────────────────
  const topLabelEl = label ? (
    <div className="flex items-center gap-1">
      <label
        htmlFor={id}
        className={twMerge(
          "block text-sm font-medium leading-none select-none",
          error ? "text-danger" : "text-surface-foreground",
          effectiveDisabled && "opacity-50",
        )}
      >
        {label}
        {required && <span aria-hidden="true" className="ml-0.5 text-danger">*</span>}
      </label>
      {tooltip && <FieldTooltip message={tooltip} />}
    </div>
  ) : null;

  // ── Error / help text ──────────────────────────────────────────────────────
  const subTextEl = error ? (
    <p id={`${id}-error`} className="flex items-center gap-1 text-xs text-danger mt-1">
      <AlertCircle size={11} strokeWidth={2.5} className="shrink-0" />
      {error}
    </p>
  ) : helpText ? (
    <p id={`${id}-help`} className="text-xs text-muted-foreground text-pretty mt-1">{helpText}</p>
  ) : null;

  // ── Layout ─────────────────────────────────────────────────────────────────
  return (
    <div className={twMerge("flex flex-col gap-1", width, className)}>
      {topLabelEl}
      <div className={twMerge("flex items-center", s.gap, labelLeft && "flex-row-reverse justify-end")}>
        {toggleEl}
        {inlineLabelEl}
      </div>
      {subTextEl}
    </div>
  );
}
