"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles, X } from "lucide-react";
import { cn } from "../utils/cn";
import { useAccessControl } from "./useAccessControl";

export interface TourStep {
  id?: string;
  /** Título do passo */
  title: string;
  /** Explicação detalhada do recurso */
  description: React.ReactNode;
  /** Badge opcional (ex: "Novo", "Dica") */
  badge?: string;
  /** Ilustração ou preview opcional */
  media?: React.ReactNode;
}

export interface TourProps {
  componentId?: string;
  hideIfDenied?: boolean;
  /** Lista de passos do tour */
  steps: TourStep[];
  /** Passo inicial (default: 0) */
  defaultStep?: number;
  /** Passo controlado */
  currentStep?: number;
  /** Callback ao mudar de passo */
  onStepChange?: (step: number) => void;
  /** Callback ao concluir o tour */
  onFinish?: () => void;
  /** Callback ao pular/fechar o tour */
  onSkip?: () => void;
  /** Controla visibilidade */
  open?: boolean;
  /** Texto do botão final */
  finishLabel?: string;
  /** Classes adicionais */
  className?: string;
}

export default function Tour({
  steps,
  defaultStep = 0,
  currentStep: controlledStep,
  onStepChange,
  onFinish,
  onSkip,
  open = true,
  finishLabel = "Concluir tour",
  className,
  componentId,
  hideIfDenied = true,
}: TourProps) {
  const [internalStep, setInternalStep] = useState(defaultStep);
  const [dismissed, setDismissed] = useState(false);

  const { canAccess } = useAccessControl();
  const hasAccess = componentId ? canAccess(componentId) : true;

  if (!hasAccess && hideIfDenied) return null;
  if (!open || dismissed || steps.length === 0) return null;

  const activeIdx = Math.min(steps.length - 1, Math.max(0, controlledStep ?? internalStep));
  const step = steps[activeIdx];
  const isFirst = activeIdx === 0;
  const isLast = activeIdx === steps.length - 1;

  const goTo = (nextIdx: number) => {
    const clamped = Math.min(steps.length - 1, Math.max(0, nextIdx));
    if (controlledStep === undefined) setInternalStep(clamped);
    onStepChange?.(clamped);
  };

  const handleClose = () => {
    if (controlledStep === undefined) setDismissed(true);
    onSkip?.();
  };

  const handleFinish = () => {
    if (controlledStep === undefined) setDismissed(true);
    onFinish?.();
  };

  return (
    <div
      role="dialog"
      aria-label={step.title}
      className={cn(
        "relative w-full max-w-md rounded-[var(--radius-overlay)] border border-border bg-surface p-5 shadow-[var(--shadow-overlay)] transition-[color,background-color,border-color,box-shadow,opacity]",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="inline-flex items-center gap-2">
          <span className="inline-flex size-6 items-center justify-center rounded-[var(--radius-control)] bg-brand-soft text-brand-soft-foreground">
            <Sparkles size={13} />
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Passo {activeIdx + 1} de {steps.length}
          </span>
          {step.badge && (
            <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand-soft-foreground">
              {step.badge}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleClose}
          aria-label="Fechar guia"
          className="inline-flex size-7 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <X size={15} />
        </button>
      </div>

      {/* Media preview slot */}
      {step.media && (
        <div className="mb-3.5 overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface-muted p-3">
          {step.media}
        </div>
      )}

      {/* Title & Description */}
      <h4 className="text-base font-bold text-foreground mb-1.5">{step.title}</h4>
      <div className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-5">
        {step.description}
      </div>

      {/* Footer: Progress dots + Navigation */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-border">
        <div className="flex items-center gap-1.5">
          {steps.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Ir para passo ${i + 1}`}
              className={cn(
                "h-1.5 rounded-full transition-[color,background-color,border-color,box-shadow,opacity,width] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                i === activeIdx
                  ? "w-5 bg-brand"
                  : "w-1.5 bg-border hover:bg-border-strong"
              )}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          {!isFirst && (
            <button
              type="button"
              onClick={() => goTo(activeIdx - 1)}
              className="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <ChevronLeft size={14} />
              Anterior
            </button>
          )}
          {isLast ? (
            <button
              type="button"
              onClick={handleFinish}
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] bg-brand px-3.5 py-1.5 text-xs font-semibold text-brand-foreground hover:bg-brand-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              {finishLabel}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => goTo(activeIdx + 1)}
              className="inline-flex items-center gap-1 rounded-[var(--radius-control)] bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              Próximo
              <ChevronRight size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
