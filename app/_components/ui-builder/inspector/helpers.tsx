"use client";

import React from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import type { UICanvasElement } from "../types";

export function asStr(v: unknown, fallback = ""): string {
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  return fallback;
}

export function asNum(v: unknown, fallback = 0): number {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function asBool(v: unknown, fallback = false): boolean {
  return typeof v === "boolean" ? v : fallback;
}

export interface ElementPropsEditorProps {
  el: UICanvasElement;
  p: Record<string, unknown>;
  updateSingleProp: (key: string, value: unknown) => void;
  renderArrayRowControls: <T>(
    arr: T[],
    index: number,
    propKey: string,
  ) => React.ReactNode;
}

export function createRenderArrayRowControls(
  updateSingleProp: (key: string, value: unknown) => void,
) {
  return function renderArrayRowControls<T>(
    arr: T[],
    index: number,
    propKey: string,
  ): React.ReactNode {
    return (
      <div className="flex items-center gap-0.5 shrink-0">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => {
            const copy = [...arr];
            [copy[index - 1], copy[index]] = [copy[index], copy[index - 1]];
            updateSingleProp(propKey, copy);
          }}
          className="h-5 w-5 rounded flex items-center justify-center text-zinc-400 hover:text-zinc-700 disabled:opacity-30"
        >
          <ArrowUp size={11} />
        </button>
        <button
          type="button"
          disabled={index === arr.length - 1}
          onClick={() => {
            const copy = [...arr];
            [copy[index + 1], copy[index]] = [copy[index], copy[index + 1]];
            updateSingleProp(propKey, copy);
          }}
          className="h-5 w-5 rounded flex items-center justify-center text-zinc-400 hover:text-zinc-700 disabled:opacity-30"
        >
          <ArrowDown size={11} />
        </button>
        <button
          type="button"
          onClick={() => {
            updateSingleProp(
              propKey,
              arr.filter((_, i) => i !== index),
            );
          }}
          className="h-5 w-5 rounded flex items-center justify-center text-zinc-400 hover:text-rose-500"
        >
          <Trash2 size={11} />
        </button>
      </div>
    );
  };
}
