"use client";

import React, { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Sparkles, X } from "lucide-react";
import { cn } from "../utils/cn";
import { useAccessControl } from "./useAccessControl";

export interface TourStep {
  id?: string;
  /** Título do passo */
  title: string;
  /** Explicação detalhada do recurso */
  description: React.ReactNode;
  /** Seletor CSS do elemento alvo para destacar em spotlight (ex: "#btn-export") */
  target?: string;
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

type TargetRect = { top: number; left: number; width: number; height: number };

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
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);

  const { canAccess } = useAccessControl();
  const hasAccess = componentId ? canAccess(componentId) : true;

  const isVisible = (hasAccess || !hideIfDenied) && open && !dismissed && steps.length > 0;
  const activeIdx = steps.length > 0 ? Math.min(steps.length - 1, Math.max(0, controlledStep ?? internalStep)) : 0;
  const step = steps[activeIdx];
  const targetSelector = isVisible ? step?.target : undefined;

  const measureTarget = useCallback(() => {
    if (!targetSelector || typeof document === "undefined") {
      setTargetRect(null);
      return;
    }
    const el = document.querySelector<HTMLElement>(targetSelector);
    if (!el) {
      setTargetRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    setTargetRect({ top: r.top, left: r.left, width: r.width, height: r.height });
  }, [targetSelector]);

  useLayoutEffect(() => {
    if (!targetSelector || typeof document === "undefined") {
      return;
    }
    const el = document.querySelector<HTMLElement>(targetSelector);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    }
    const raf = requestAnimationFrame(measureTarget);
    window.addEventListener("resize", measureTarget);
    window.addEventListener("scroll", measureTarget, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("scroll", measureTarget, true);
    };
  }, [targetSelector, measureTarget]);

  const handleClose = useCallback(() => {
    if (controlledStep === undefined) setDismissed(true);
    onSkip?.();
  }, [controlledStep, onSkip]);

  useEffect(() => {
    if (!isVisible || !targetSelector) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        handleClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [isVisible, targetSelector, handleClose]);

  if (!isVisible || !step) return null;

  const isFirst = activeIdx === 0;
  const isLast = activeIdx === steps.length - 1;

  const goTo = (nextIdx: number) => {
    const clamped = Math.min(steps.length - 1, Math.max(0, nextIdx));
    if (controlledStep === undefined) setInternalStep(clamped);
    onStepChange?.(clamped);
  };

  const handleFinish = () => {
    if (controlledStep === undefined) setDismissed(true);
    onFinish?.();
  };

  const card = (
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
            <Sparkles size={13} aria-hidden="true" />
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
          <X size={15} aria-hidden="true" />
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
              <ChevronLeft size={14} aria-hidden="true" />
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
              <ChevronRight size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  // Modo Spotlight ancorado quando o passo define `target` e o elemento existe no DOM
  if (targetSelector && targetRect && typeof document !== "undefined") {
    const pad = 6;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cardW = Math.min(380, vw - 24);
    const estCardH = 220;
    const left = Math.max(12, Math.min(targetRect.left, vw - cardW - 12));
    const placeAbove = vh - (targetRect.top + targetRect.height) < estCardH + 20 && targetRect.top > estCardH + 20;
    const top = placeAbove
      ? Math.max(12, targetRect.top - estCardH - 14)
      : Math.min(vh - estCardH - 12, targetRect.top + targetRect.height + 14);

    return createPortal(
      <>
        {/* Anel de destaque (spotlight) com cutout — permite clicar no elemento destacado */}
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            top: targetRect.top - pad,
            left: targetRect.left - pad,
            width: targetRect.width + pad * 2,
            height: targetRect.height + pad * 2,
            boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.45)",
          }}
          className="pointer-events-none z-[9100] rounded-[var(--radius-card)] ring-2 ring-brand transition-[top,left,width,height] duration-200"
        />
        {/* Popover ancorado ao alvo */}
        <div
          style={{ position: "fixed", top, left, width: cardW }}
          className="z-[9200] animate-in fade-in zoom-in-95 duration-150 motion-reduce:animate-none"
        >
          {card}
        </div>
      </>,
      document.body,
    );
  }

  return card;
}
