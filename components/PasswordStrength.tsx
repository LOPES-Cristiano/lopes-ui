"use client";

import React, { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { twMerge } from "tailwind-merge";

// ── Types ─────────────────────────────────────────────────────────────────────

export type PasswordStrengthLevel = 0 | 1 | 2 | 3 | 4;

export type PasswordStrengthProps = {
  password: string;
  /** Show hint text below the bar */
  showHint?: boolean;
  className?: string;
  componentId?: string;
};

// ── Scoring logic ─────────────────────────────────────────────────────────────

type ScoreResult = {
  level: PasswordStrengthLevel;
  label: string;
  hint: string;
};

function scorePassword(pw: string): ScoreResult {
  if (!pw) return { level: 0, label: "", hint: "" };

  let score = 0;
  const missing: string[] = [];

  if (pw.length >= 8)  score++; else missing.push("mín. 8 caracteres");
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++; else missing.push("letra maiúscula");
  if (/[0-9]/.test(pw)) score++; else missing.push("número");
  if (/[^A-Za-z0-9]/.test(pw)) score++; else missing.push("símbolo (!@#…)");

  // Clamp 1–4
  const level = Math.max(1, Math.min(4, score)) as PasswordStrengthLevel;

  const labels: Record<PasswordStrengthLevel, string> = {
    0: "",
    1: "Muito fraca",
    2: "Fraca",
    3: "Média",
    4: "Forte",
  };
  // Override to "Muito forte" when all 5 criteria are met
  const label = score >= 5 ? "Muito forte" : labels[level];

  const hint = missing.length
    ? `Adicione: ${missing.slice(0, 2).join(", ")}`
    : score >= 5
    ? "Ótima senha!"
    : "";

  return { level, label, hint };
}

// ── Segment colors ────────────────────────────────────────────────────────────

const SEG_ACTIVE: Record<PasswordStrengthLevel, string> = {
  0: "",
  1: "bg-danger",
  2: "bg-warning",
  3: "bg-info",
  4: "bg-success",
};

const LABEL_CLS: Record<PasswordStrengthLevel, string> = {
  0: "text-muted-foreground",
  1: "text-danger",
  2: "text-warning",
  3: "text-info",
  4: "text-success",
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function PasswordStrength({
  password,
  showHint = true,
  className,
  componentId,
}: PasswordStrengthProps) {
  const { level, label, hint } = useMemo(() => scorePassword(password), [password]);
  const reducedMotion = useReducedMotion();

  // Use 5 segments so "very strong" fills all
  const SEGMENTS = 5;
  // Map level 1–4 → fill 1,2,3,5 segments; "very strong" (score≥5) expressed as label override
  const filledCount = password
    ? level === 4 && password.length >= 12 && /[A-Z]/.test(password) && /[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)
      ? 5
      : level
    : 0;

  const computedColor = filledCount >= 5 ? "bg-success" : SEG_ACTIVE[level as PasswordStrengthLevel];
  const activeColor = computedColor || "bg-danger";

  return (
    <div
      className={twMerge("w-full space-y-1.5", className)}
      data-component-id={componentId}
    >
      {/* Segments */}
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: SEGMENTS }).map((_, i) => {
          const isFilled = i < filledCount;
          return (
            <div
              key={i}
              className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted"
            >
              <motion.div
                initial={false}
                animate={{ scaleX: isFilled ? 1 : 0 }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : {
                        duration: 0.22,
                        ease: [0.22, 1, 0.36, 1],
                        delay: isFilled ? i * 0.02 : 0,
                      }
                }
                className={twMerge(
                  "absolute inset-0 origin-left rounded-full transition-colors duration-200",
                  activeColor,
                )}
              />
            </div>
          );
        })}
      </div>

      {/* Label + hint */}
      <div
        className={twMerge(
          "grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none",
          password ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="flex items-center justify-between pt-0.5">
            <span
              className={twMerge(
                "text-xs font-medium transition-colors",
                filledCount >= 5 ? "text-success" : LABEL_CLS[level]
              )}
            >
              {filledCount >= 5 ? "Muito forte" : label}
            </span>
            {showHint && hint && (
              <span className="text-xs text-muted-foreground text-right max-w-[60%]">
                {hint}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
