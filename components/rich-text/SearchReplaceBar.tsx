"use client";

import React from "react";
import { twMerge } from "tailwind-merge";
import { ChevronDown, ChevronUp, Replace, Search, X } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../primitives/tooltip";

export function SearchReplaceBar({
  searchQuery,
  onSearchQueryChange,
  replaceText,
  onReplaceTextChange,
  replaceOpen,
  onToggleReplace,
  matchCount,
  activeMatchIdx,
  readOnly,
  onJumpToMatch,
  onReplaceCurrent,
  onReplaceAll,
  onClose,
}: {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  replaceText: string;
  onReplaceTextChange: (value: string) => void;
  replaceOpen: boolean;
  onToggleReplace: () => void;
  matchCount: number;
  activeMatchIdx: number;
  readOnly: boolean;
  onJumpToMatch: (index: number) => void;
  onReplaceCurrent: () => void;
  onReplaceAll: () => void;
  onClose: (refocusEditor?: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5 border-b border-border bg-surface-muted/70 px-3 py-2 animate-in fade-in duration-100">
      <div className="flex items-center gap-1.5">
        <div className="relative flex-1">
          <Search
            size={12}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onJumpToMatch(e.shiftKey ? activeMatchIdx - 1 : activeMatchIdx + 1);
              }
              if (e.key === "Escape") {
                e.preventDefault();
                onClose(true);
              }
            }}
            placeholder="Buscar no documento..."
            className="h-7 w-full rounded-[var(--radius-control)] border border-border bg-surface pl-7 pr-14 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus:border-primary"
          />
          <span className=" absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] text-muted-foreground">
            {matchCount > 0
              ? `${Math.min(activeMatchIdx + 1, matchCount)}/${matchCount}`
              : "0/0"}
          </span>
        </div>
        <Tooltip open={matchCount === 0 ? false : undefined} disableHoverableContent>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Anterior"
              disabled={matchCount === 0}
              onClick={() => onJumpToMatch(activeMatchIdx - 1)}
              className="rounded-[var(--radius-control)] p-1 text-muted-foreground hover:bg-surface-hover hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
            >
              <ChevronUp size={14} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">Anterior</TooltipContent>
        </Tooltip>
        <Tooltip open={matchCount === 0 ? false : undefined} disableHoverableContent>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Próximo"
              disabled={matchCount === 0}
              onClick={() => onJumpToMatch(activeMatchIdx + 1)}
              className="rounded-[var(--radius-control)] p-1 text-muted-foreground hover:bg-surface-hover hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
            >
              <ChevronDown size={14} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">Próximo</TooltipContent>
        </Tooltip>
        {!readOnly && (
          <Tooltip disableHoverableContent>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label="Substituir"
                onClick={onToggleReplace}
                className={twMerge(
                  "rounded-[var(--radius-control)] p-1 text-muted-foreground hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer",
                  replaceOpen && "bg-primary/10 text-primary"
                )}
              >
                <Replace size={13} />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">Substituir (Ctrl+H)</TooltipContent>
          </Tooltip>
        )}
        <button
          type="button"
          aria-label="Fechar busca"
          onClick={() => onClose(false)}
          className="rounded-[var(--radius-control)] p-1 text-muted-foreground hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
        >
          <X size={13} />
        </button>
      </div>

      {replaceOpen && !readOnly && (
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={replaceText}
            onChange={(e) => onReplaceTextChange(e.target.value)}
            placeholder="Substituir por..."
            className="h-7 flex-1 rounded-[var(--radius-control)] border border-border bg-surface px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus:border-primary"
          />
          <button
            type="button"
            disabled={matchCount === 0}
            onClick={onReplaceCurrent}
            className="h-7 rounded-[var(--radius-control)] border border-border bg-surface px-2.5 text-[11px] font-medium text-foreground hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
          >
            Substituir
          </button>
          <button
            type="button"
            disabled={matchCount === 0}
            onClick={onReplaceAll}
            className="h-7 rounded-[var(--radius-control)] bg-primary px-2.5 text-[11px] font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
          >
            Tudo
          </button>
        </div>
      )}
    </div>
  );
}
