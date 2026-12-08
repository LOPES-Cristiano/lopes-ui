"use client";

import React, { useId, useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { twMerge } from "tailwind-merge";
import { ChevronRight, Loader2, X, type LucideIcon } from "lucide-react";
import { useAccessControl } from "./useAccessControl";

// ── Types ─────────────────────────────────────────────────────────────────────

export type StepStatus = "upcoming" | "current" | "completed" | "error" | "loading";
export type StepperOrientation = "horizontal" | "vertical";
export type StepperVariant = "default" | "outlined" | "minimal" | "subtle" | "navigation" | "dot";
export type StepperSize = "sm" | "md" | "lg";

export type StepItem = {
  /** Step title */
  title: string;
  /** Optional sub-label */
  description?: string;
  /** Optional badge or count displayed inline (useful for subtle variant) */
  badge?: React.ReactNode;
  /** Override the auto-computed status */
  status?: StepStatus;
  /** Replace the step number/icon with a custom Lucide icon */
  icon?: LucideIcon;
  /** Optional slot rendered below the description (only visible for active / completed steps in vertical mode) */
  content?: React.ReactNode;
  /** Disable interaction */
  disabled?: boolean;
  /** Access-control identifier for this step */
  componentId?: string;
  /** If true, hides the step when access is denied instead of disabling it (default: false) */
  hideIfDenied?: boolean;
};

export type StepperProps = {
  steps: StepItem[];
  /** Zero-based index of the active step */
  activeStep?: number;
  /** Controlled mode — called when user clicks a step */
  onStepClick?: (index: number) => void;
  orientation?: StepperOrientation;
  variant?: StepperVariant;
  size?: StepperSize;
  /** Make steps clickable (navigate to any previous step) */
  clickable?: boolean;
  /** Show connecting lines between steps */
  connector?: boolean;
  className?: string;
  componentId?: string;
  hideIfDenied?: boolean;
};

// ── Style maps ────────────────────────────────────────────────────────────────

type StepColors = {
  circle: string;
  circleText: string;
  connector: string;
  title: string;
  description: string;
};

const STATUS_COLORS: Record<StepStatus, StepColors> = {
  completed: {
    circle:      "bg-brand border-brand",
    circleText:  "text-brand-foreground",
    connector:   "bg-brand/80",
    title:       "text-foreground/85",
    description: "text-muted-foreground",
  },
  current: {
    circle:      "bg-brand border-brand ring-4 ring-brand/15",
    circleText:  "text-brand-foreground",
    connector:   "bg-border",
    title:       "text-foreground font-semibold",
    description: "text-muted-foreground",
  },
  loading: {
    circle:      "bg-brand border-brand ring-4 ring-brand/15",
    circleText:  "text-brand-foreground",
    connector:   "bg-border",
    title:       "text-foreground font-semibold",
    description: "text-muted-foreground",
  },
  error: {
    circle:      "bg-danger border-danger",
    circleText:  "text-danger-foreground",
    connector:   "bg-border",
    title:       "text-danger",
    description: "text-danger/80",
  },
  upcoming: {
    circle:      "bg-surface border-border-strong",
    circleText:  "text-muted-foreground",
    connector:   "bg-border",
    title:       "text-muted-foreground",
    description: "text-muted-foreground/75",
  },
};

const SIZE_MAP: Record<StepperSize, {
  circle: string;
  icon: number;
  text: string;
  subText: string;
  connH: string;
  connW: string;
}> = {
  sm: { circle: "w-7 h-7",  icon: 13, text: "text-xs",   subText: "text-[11px]", connH: "h-0.5", connW: "w-0.5" },
  md: { circle: "w-9 h-9",  icon: 15, text: "text-sm",   subText: "text-xs",     connH: "h-0.5", connW: "w-0.5" },
  lg: { circle: "w-11 h-11", icon: 18, text: "text-base", subText: "text-sm",    connH: "h-1",   connW: "w-1"   },
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function resolveStatus(step: StepItem, index: number, activeStep: number): StepStatus {
  if (step.status) return step.status;
  if (index < activeStep)  return "completed";
  if (index === activeStep) return "current";
  return "upcoming";
}

// ── Animated Checkmark ────────────────────────────────────────────────────────

function AnimatedCheck({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 13l4 4L19 7" className="lopes-draw-stroke" />
    </svg>
  );
}

// ── Step circle ───────────────────────────────────────────────────────────────

function StepCircle({
  step,
  index,
  status,
  size,
  variant,
  reducedMotion,
}: {
  step: StepItem;
  index: number;
  status: StepStatus;
  size: StepperSize;
  variant: StepperVariant;
  reducedMotion: boolean;
}) {
  const s  = SIZE_MAP[size];
  const c  = STATUS_COLORS[status];
  const Icon = step.icon;

  const circleCls = twMerge(
    "shrink-0 flex items-center justify-center rounded-full border-2 transition-[color,background-color,border-color,box-shadow,opacity] duration-300 font-semibold",
    s.circle, s.text, c.circleText,
    variant === "outlined" ? "bg-transparent" : c.circle,
    variant === "outlined" && status === "completed" ? "border-brand text-brand" : "",
    variant === "outlined" && (status === "current" || status === "loading") ? "border-brand text-brand" : "",
    variant === "outlined" && status === "error"     ? "border-danger text-danger" : "",
    variant === "outlined" && status === "upcoming"  ? "border-border-strong text-muted-foreground" : "",
  );

  return (
    <motion.div
      initial={false}
      animate={{ scale: status === "current" ? 1.06 : 1 }}
      transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 24 }}
      className={circleCls}
      aria-hidden="true"
    >
      {status === "loading" ? (
        <Loader2 size={s.icon} className="animate-spin" />
      ) : Icon ? (
        <Icon size={s.icon} />
      ) : status === "completed" ? (
        <AnimatedCheck size={s.icon} />
      ) : status === "error" ? (
        <X size={s.icon} strokeWidth={2.5} />
      ) : (
        <span>{index + 1}</span>
      )}
    </motion.div>
  );
}

// ── Connector ─────────────────────────────────────────────────────────────────

function Connector({
  orientation,
  status,
  size,
  reducedMotion,
}: {
  orientation: StepperOrientation;
  status: StepStatus;
  size: StepperSize;
  reducedMotion: boolean;
}) {
  const s = SIZE_MAP[size];
  const isCompleted = status === "completed";

  if (orientation === "horizontal") {
    return (
      <div className={twMerge("relative flex-1 mx-1 rounded-full overflow-hidden bg-border", s.connH)}>
        <motion.div
          initial={false}
          animate={{ scaleX: isCompleted ? 1 : 0 }}
          transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 280, damping: 30, mass: 0.85 }}
          className="absolute inset-0 origin-left bg-brand/80"
        />
      </div>
    );
  }

  return (
    <div className={twMerge("relative my-1 flex-1 min-h-[20px] rounded-full overflow-hidden bg-border", s.connW)}>
      <motion.div
        initial={false}
        animate={{ scaleY: isCompleted ? 1 : 0 }}
        transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 280, damping: 30, mass: 0.85 }}
        className="absolute inset-0 origin-top bg-brand/80"
      />
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function Stepper({
  steps: rawSteps,
  activeStep = 0,
  onStepClick,
  orientation = "horizontal",
  variant = "default",
  size = "md",
  clickable = false,
  connector = true,
  className,
  componentId,
  hideIfDenied = true,
}: StepperProps) {
  const s = SIZE_MAP[size];
  const isHorizontal = orientation === "horizontal";
  const reducedMotion = Boolean(useReducedMotion());
  const indicatorLayoutId = `stepper-indicator-${useId()}`;
  const { canAccess } = useAccessControl();
  const hasRootPermission = !componentId || canAccess(componentId);

  const steps = useMemo(() => {
    return rawSteps
      .filter((step) => {
        const allowed = !step.componentId || canAccess(step.componentId);
        if (!allowed && step.hideIfDenied) return false;
        return true;
      })
      .map((step) => {
        const allowed = !step.componentId || canAccess(step.componentId);
        return {
          ...step,
          disabled: Boolean(step.disabled || !allowed),
        };
      });
  }, [rawSteps, canAccess]);

  if (!hasRootPermission && hideIfDenied) return null;

  const handleStepKeyDown = (e: React.KeyboardEvent<HTMLElement>, index: number) => {
    if (!onStepClick) return;
    const prevKey = isHorizontal ? "ArrowLeft" : "ArrowUp";
    const nextKey = isHorizontal ? "ArrowRight" : "ArrowDown";
    if (e.key === prevKey) {
      e.preventDefault();
      for (let i = index - 1; i >= 0; i--) {
        if (!steps[i]?.disabled) {
          onStepClick(i);
          break;
        }
      }
    } else if (e.key === nextKey) {
      e.preventDefault();
      for (let i = index + 1; i < steps.length; i++) {
        if (!steps[i]?.disabled) {
          onStepClick(i);
          break;
        }
      }
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!steps[index]?.disabled) onStepClick(index);
    }
  };

  // ── MINIMAL PROGRESS BAR VARIANT (Mantine / Linear compact progress stepper) ──
  if (variant === "minimal") {
    const active = steps[Math.min(Math.max(activeStep, 0), Math.max(steps.length - 1, 0))];
    return (
      <div
        role="group"
        aria-label="Progresso das etapas"
        data-component-id={componentId}
        className={twMerge(
          "flex w-full flex-col gap-2 select-none",
          !hasRootPermission && "opacity-50 pointer-events-none",
          className
        )}
      >
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="min-w-0 flex items-center gap-1.5">
            <span className="font-semibold text-foreground truncate">
              {active?.title ?? "Etapa"}
            </span>
            {active?.description && (
              <span className="hidden sm:inline truncate text-muted-foreground">
                · {active.description}
              </span>
            )}
          </div>
          <span className="shrink-0 font-mono text-[11px] font-medium text-muted-foreground">
            {Math.min(activeStep + 1, steps.length)} / {steps.length}
          </span>
        </div>
        <div className="flex w-full items-center gap-1.5" role="tablist">
          {steps.map((step, i) => {
            const status = resolveStatus(step, i, activeStep);
            const isCompleted = status === "completed";
            const isCurrent = i === activeStep || status === "loading";
            const isError = status === "error";
            const canClick = !step.disabled && (clickable || Boolean(onStepClick));
            return (
              <button
                key={i}
                type="button"
                role="tab"
                title={step.title}
                aria-label={`${i + 1}. ${step.title}`}
                aria-selected={isCurrent}
                disabled={!canClick}
                onClick={canClick ? () => onStepClick?.(i) : undefined}
                onKeyDown={canClick ? (e) => handleStepKeyDown(e, i) : undefined}
                className={twMerge(
                  "h-2 flex-1 rounded-full transition-[color,background-color,border-color,box-shadow,opacity] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  canClick ? "cursor-pointer" : "cursor-default",
                  step.disabled && "disabled:cursor-not-allowed",
                  isError
                    ? "bg-danger"
                    : isCurrent
                      ? "bg-primary"
                      : isCompleted
                        ? "bg-primary/65 hover:bg-primary"
                        : "bg-border hover:bg-border-strong"
                )}
              />
            );
          })}
        </div>
      </div>
    );
  }

  // ── SUBTLE / COMPACT INLINE VARIANT (Ideal for headers & drawers) ──
  if (variant === "subtle") {
    return (
      <div
        role="tablist"
        aria-label="Etapas"
        data-component-id={componentId}
        className={twMerge(
          "flex items-center w-full overflow-x-auto no-scrollbar select-none",
          !hasRootPermission && "opacity-50 pointer-events-none",
          className
        )}
      >
        {steps.map((step, i) => {
          const status = resolveStatus(step, i, activeStep);
          const isCurrent = i === activeStep || status === "loading";
          const isCompleted = status === "completed";
          const isError = status === "error";
          const isLast = i === steps.length - 1;
          const Icon = step.icon;
          const canClick = !step.disabled && (clickable || Boolean(onStepClick));

          return (
            <React.Fragment key={i}>
              <button
                type="button"
                role="tab"
                data-component-id={step.componentId ?? (componentId ? `${componentId}.step-${i}` : undefined)}
                aria-selected={isCurrent}
                disabled={!canClick}
                onClick={canClick ? () => onStepClick?.(i) : undefined}
                onKeyDown={canClick ? (e) => handleStepKeyDown(e, i) : undefined}
                className={twMerge(
                  "group relative flex-1 min-w-fit inline-flex items-center justify-between gap-2.5 px-4 py-2.5 text-xs font-semibold transition-[color,background-color,border-color,box-shadow,opacity] whitespace-nowrap border-b-2 -mb-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  canClick ? "cursor-pointer" : "cursor-default",
                  step.disabled && "opacity-40 cursor-not-allowed disabled:cursor-not-allowed",
                  isCurrent
                    ? "border-brand text-brand-soft-foreground bg-brand-soft/60 font-bold"
                    : isError
                    ? "border-transparent hover:border-danger-border text-danger hover:bg-danger-soft/50"
                    : isCompleted
                    ? "border-transparent hover:border-border-strong text-foreground/85 hover:text-foreground"
                    : "border-transparent hover:border-border-strong text-muted-foreground hover:text-foreground"
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={twMerge(
                      "inline-flex items-center justify-center w-6 h-6 rounded-full text-[11px] font-bold transition-colors shrink-0",
                      isCurrent
                        ? "bg-brand text-brand-foreground shadow-[var(--shadow-control)]"
                        : isError
                        ? "bg-danger-soft text-danger-soft-foreground"
                        : isCompleted
                        ? "bg-success-soft text-success-soft-foreground"
                        : "bg-surface-muted text-muted-foreground group-hover:bg-surface-hover"
                    )}
                  >
                    {status === "loading" ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : Icon ? (
                      <Icon size={12} />
                    ) : isCompleted ? (
                      <AnimatedCheck size={12} />
                    ) : (
                      <span>{i + 1}</span>
                    )}
                  </span>

                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="truncate">{step.title}</span>
                    {step.description && (
                      <span className="hidden 2xl:inline text-[11px] font-normal text-muted-foreground truncate">
                        · {step.description}
                      </span>
                    )}
                  </div>
                </div>

                {step.badge !== undefined && step.badge !== null && (
                  <span
                    className={twMerge(
                      "inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold leading-none shrink-0",
                      isCurrent
                        ? "bg-brand-soft text-brand-soft-foreground"
                        : isError
                        ? "bg-danger-soft text-danger-soft-foreground"
                        : isCompleted
                        ? "bg-success-soft text-success-soft-foreground"
                        : "bg-surface-muted text-muted-foreground"
                    )}
                  >
                    {step.badge}
                  </span>
                )}
              </button>

              {!isLast && connector && (
                <ChevronRight
                  size={14}
                  className="text-border-strong shrink-0 mx-0.5"
                  aria-hidden="true"
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  }

  // ── NAVIGATION BAR VARIANT (Ant Design Steps type="navigation") ──
  if (variant === "navigation") {
    return (
      <div
        role="tablist"
        aria-label="Navegação por etapas"
        data-component-id={componentId}
        className={twMerge(
          "flex items-stretch w-full overflow-x-auto no-scrollbar border-b border-border bg-surface select-none",
          !hasRootPermission && "opacity-50 pointer-events-none",
          className
        )}
      >
        {steps.map((step, i) => {
          const status = resolveStatus(step, i, activeStep);
          const isCurrent = i === activeStep || status === "loading";
          const isCompleted = status === "completed";
          const isError = status === "error";
          const isLast = i === steps.length - 1;
          const Icon = step.icon;
          const canClick = !step.disabled && (clickable || Boolean(onStepClick));

          return (
            <React.Fragment key={i}>
              <button
                type="button"
                role="tab"
                data-component-id={step.componentId ?? (componentId ? `${componentId}.step-${i}` : undefined)}
                aria-selected={isCurrent}
                disabled={!canClick}
                onClick={canClick ? () => onStepClick?.(i) : undefined}
                onKeyDown={canClick ? (e) => handleStepKeyDown(e, i) : undefined}
                className={twMerge(
                  "group relative flex-1 min-w-fit inline-flex items-center justify-center gap-3 px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  canClick ? "cursor-pointer hover:bg-surface-hover/60" : "cursor-default",
                  step.disabled && "opacity-40 cursor-not-allowed disabled:cursor-not-allowed",
                )}
              >
                {isCurrent && (
                  <motion.span
                    layoutId={reducedMotion ? undefined : indicatorLayoutId}
                    transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 32 }}
                    className="pointer-events-none absolute inset-x-3 bottom-0 h-0.5 rounded-t-full bg-brand"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={twMerge(
                    "inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold shrink-0 border transition-colors",
                    isCurrent
                      ? "bg-brand border-brand text-brand-foreground shadow-[var(--shadow-control)]"
                      : isError
                        ? "bg-danger border-danger text-danger-foreground"
                        : isCompleted
                          ? "bg-surface border-brand text-brand"
                          : "bg-surface-muted border-border-strong text-muted-foreground"
                  )}
                >
                  {status === "loading" ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : Icon ? (
                    <Icon size={13} />
                  ) : isCompleted ? (
                    <AnimatedCheck size={13} />
                  ) : isError ? (
                    <X size={13} strokeWidth={2.5} />
                  ) : (
                    <span>{i + 1}</span>
                  )}
                </span>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={twMerge(
                        "text-xs sm:text-sm font-semibold truncate",
                        isCurrent
                          ? "text-brand"
                          : isError
                            ? "text-danger"
                            : isCompleted
                              ? "text-foreground"
                              : "text-muted-foreground"
                      )}
                    >
                      {step.title}
                    </span>
                    {step.badge !== undefined && step.badge !== null && (
                      <span className="inline-flex items-center rounded-full bg-surface-muted px-1.5 py-0.5 text-[10px] font-mono font-semibold text-muted-foreground">
                        {step.badge}
                      </span>
                    )}
                  </div>
                  {step.description && (
                    <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                      {step.description}
                    </p>
                  )}
                </div>
              </button>

              {!isLast && (
                <div className="flex items-center shrink-0 text-border-strong px-0.5" aria-hidden="true">
                  <ChevronRight size={16} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  }

  // ── PROGRESS DOT VARIANT (Ant Design Steps progressDot) ──
  if (variant === "dot") {
    return (
      <div
        role="list"
        aria-label="Progresso em pontos"
        data-component-id={componentId}
        className={twMerge(
          isHorizontal ? "flex items-start w-full py-1" : "flex flex-col py-1",
          !hasRootPermission && "opacity-50 pointer-events-none",
          className
        )}
      >
        {steps.map((step, i) => {
          const status = resolveStatus(step, i, activeStep);
          const colors = STATUS_COLORS[status];
          const isCurrent = status === "current" || status === "loading";
          const isCompleted = status === "completed";
          const isError = status === "error";
          const isLast = i === steps.length - 1;
          const canClick = !step.disabled && (clickable || Boolean(onStepClick));

          const dotCls = twMerge(
            "rounded-full shrink-0 transition-[color,background-color,border-color,box-shadow,opacity] duration-200",
            isCurrent
              ? "w-3 h-3 bg-brand ring-4 ring-brand/20"
              : isError
                ? "w-2.5 h-2.5 bg-danger ring-3 ring-danger/20"
                : isCompleted
                  ? "w-2.5 h-2.5 bg-brand"
                  : "w-2.5 h-2.5 bg-border-strong",
            status === "loading" && "animate-pulse"
          );

          if (isHorizontal) {
            return (
              <div
                key={i}
                role="listitem"
                tabIndex={canClick ? 0 : undefined}
                aria-current={isCurrent ? "step" : undefined}
                onClick={canClick ? () => onStepClick?.(i) : undefined}
                onKeyDown={canClick ? (e) => handleStepKeyDown(e, i) : undefined}
                className={twMerge(
                  "flex-1 min-w-0 flex flex-col items-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 rounded-[var(--radius-control)]",
                  canClick && "cursor-pointer",
                  step.disabled && "opacity-45 cursor-not-allowed"
                )}
              >
                <div className="flex items-center w-full">
                  <div
                    className={twMerge(
                      "h-0.5 flex-1 transition-colors",
                      i === 0
                        ? "bg-transparent"
                        : i <= activeStep
                          ? "bg-brand"
                          : "bg-border"
                    )}
                  />
                  <span className={twMerge("mx-2", dotCls)} aria-hidden="true" />
                  <div
                    className={twMerge(
                      "h-0.5 flex-1 transition-colors",
                      isLast
                        ? "bg-transparent"
                        : isCompleted
                          ? "bg-brand"
                          : "bg-border"
                    )}
                  />
                </div>
                <div className="mt-2 px-1.5 min-w-0 w-full">
                  <p className={twMerge("text-xs font-semibold truncate", colors.title)}>
                    {step.title}
                  </p>
                  {step.description && (
                    <p className={twMerge("text-[11px] mt-0.5 line-clamp-2", colors.description)}>
                      {step.description}
                    </p>
                  )}
                </div>
              </div>
            );
          }

          return (
            <div key={i} role="listitem" className="flex gap-3">
              <div className="flex flex-col items-center pt-1.5">
                <button
                  type="button"
                  disabled={!canClick}
                  onClick={canClick ? () => onStepClick?.(i) : undefined}
                  onKeyDown={canClick ? (e) => handleStepKeyDown(e, i) : undefined}
                  aria-label={`${i + 1}. ${step.title}`}
                  className={twMerge(
                    dotCls,
                    canClick ? "cursor-pointer" : "cursor-default",
                    step.disabled && "disabled:cursor-not-allowed",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  )}
                />
                {!isLast && connector && (
                  <div
                    className={twMerge(
                      "w-0.5 flex-1 my-1.5 min-h-[20px] transition-colors",
                      isCompleted ? "bg-brand" : "bg-border"
                    )}
                  />
                )}
              </div>
              <div className={twMerge("pb-5 min-w-0", isLast && "pb-0")}>
                <p className={twMerge("text-xs sm:text-sm font-semibold leading-snug", colors.title)}>
                  {step.title}
                </p>
                {step.description && (
                  <p className={twMerge("text-xs mt-0.5", colors.description)}>
                    {step.description}
                  </p>
                )}
                {step.content && (isCurrent || isCompleted) && (
                  <div className="mt-2.5">{step.content}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  const wrapCls = twMerge(
    isHorizontal ? "flex items-start w-full py-1" : "flex flex-col py-1",
    !hasRootPermission && "opacity-50 pointer-events-none",
    className,
  );

  return (
    <div
      role="list"
      aria-label="Passos"
      data-component-id={componentId}
      className={wrapCls}
    >
      {steps.map((step, i) => {
        const status   = resolveStatus(step, i, activeStep);
        const colors   = STATUS_COLORS[status];
        const isLast   = i === steps.length - 1;
        const isClick  = Boolean(clickable && !step.disabled && (status === "completed" || onStepClick));

        // ── Horizontal layout ────────────────────────────────────────────────
        if (isHorizontal) {
          return (
            <React.Fragment key={i}>
              <div
                role="listitem"
                data-component-id={step.componentId ?? (componentId ? `${componentId}.step-${i}` : undefined)}
                tabIndex={isClick ? 0 : undefined}
                aria-current={status === "current" || status === "loading" ? "step" : undefined}
                data-disabled={step.disabled ? "true" : undefined}
                className={twMerge(
                  "flex flex-col items-center gap-1 sm:gap-2 flex-1 min-w-0 text-center rounded-[var(--radius-control)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  isClick && "cursor-pointer",
                  step.disabled && "opacity-45 cursor-not-allowed",
                )}
                onClick={isClick ? () => onStepClick?.(i) : undefined}
                onKeyDown={isClick ? (e) => handleStepKeyDown(e, i) : undefined}
              >
                <StepCircle step={step} index={i} status={status} size={size} variant={variant} reducedMotion={reducedMotion} />
                <div className="text-center w-full min-w-0 px-0.5">
                  <p className={twMerge(s.text, "leading-tight sm:leading-snug transition-colors duration-200 whitespace-normal break-words line-clamp-2 text-[10.5px] sm:text-xs md:text-sm font-semibold", colors.title)}>
                    {step.title}
                  </p>
                  {step.description && (
                    <p className={twMerge(s.subText, "mt-0.5 transition-colors duration-200 hidden sm:block whitespace-normal break-words line-clamp-2 text-[10px] md:text-[11px]", colors.description)}>
                      {step.description}
                    </p>
                  )}
                </div>
              </div>

              {!isLast && connector && (
                <div className="flex-1 min-w-[6px] max-w-[28px] sm:max-w-none flex items-center mt-3.5 sm:mt-4 mx-0.5 sm:mx-1.5">
                  <Connector orientation="horizontal" status={status} size={size} reducedMotion={reducedMotion} />
                </div>
              )}
            </React.Fragment>
          );
        }

        // ── Vertical layout ──────────────────────────────────────────────────
        return (
          <div
            key={i}
            role="listitem"
            data-component-id={step.componentId ?? (componentId ? `${componentId}.step-${i}` : undefined)}
            className="flex gap-3"
          >
            {/* Left: circle + connector */}
            <div className="flex flex-col items-center">
              <div
                tabIndex={isClick ? 0 : undefined}
                aria-current={status === "current" || status === "loading" ? "step" : undefined}
                className={twMerge(
                  "rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  isClick && "cursor-pointer",
                  step.disabled && "opacity-45 cursor-not-allowed",
                )}
                onClick={isClick ? () => onStepClick?.(i) : undefined}
                onKeyDown={isClick ? (e) => handleStepKeyDown(e, i) : undefined}
              >
                <StepCircle step={step} index={i} status={status} size={size} variant={variant} reducedMotion={reducedMotion} />
              </div>
              {!isLast && connector && (
                <Connector orientation="vertical" status={status} size={size} reducedMotion={reducedMotion} />
              )}
            </div>

            {/* Right: text + content */}
            <div className={twMerge("pb-6", isLast && "pb-0")}>
              <div
                className={twMerge(isClick && "cursor-pointer")}
                onClick={isClick ? () => onStepClick?.(i) : undefined}
              >
                <p className={twMerge(s.text, "leading-snug transition-colors duration-200 pt-1", colors.title)}>
                  {step.title}
                </p>
                {step.description && (
                  <p className={twMerge(s.subText, "mt-0.5 transition-colors duration-200", colors.description)}>
                    {step.description}
                  </p>
                )}
              </div>
              {step.content && (status === "current" || status === "loading" || status === "completed") && (
                <div className="mt-3">{step.content}</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
