"use client";

import React, { useContext, useState } from "react";
import { EditorContent } from "@tiptap/react";
import { twMerge } from "tailwind-merge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../primitives/tooltip";
import { EditorTooltipScopeContext, useRichTextEditorContext } from "./context";
import type { RichTextControlProps } from "./types";

export function RichTextControl({
  icon: Icon,
  label,
  onClick,
  active,
  disabled,
  children,
  className,
}: RichTextControlProps) {
  const hasSharedProvider = useContext(EditorTooltipScopeContext);
  const [tipOpen, setTipOpen] = useState(false);
  const hasChildren = children !== undefined && children !== null && children !== false;

  const btn = (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e) => {
        e.preventDefault();
        setTipOpen(false);
        if (!disabled) onClick();
      }}
      disabled={disabled}
      className={twMerge(
        "inline-flex h-7 min-w-7 items-center justify-center rounded-[var(--radius-control)] text-xs font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        hasChildren ? "gap-1.5 px-2" : "gap-1 px-1.5",
        "text-muted-foreground hover:bg-surface-hover hover:text-foreground",
        "disabled:opacity-30 disabled:cursor-not-allowed disabled:pointer-events-none",
        active &&
          "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground",
        className
      )}
    >
      {Icon ? <Icon size={13} strokeWidth={2} /> : null}
      {children}
    </button>
  );

  const tooltipNode = (
    <Tooltip
      open={!disabled && tipOpen}
      onOpenChange={setTipOpen}
      disableHoverableContent
    >
      <TooltipTrigger asChild>{btn}</TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );

  if (hasSharedProvider) {
    return tooltipNode;
  }

  return <TooltipProvider delayDuration={240}>{tooltipNode}</TooltipProvider>;
}

export function RichTextControlsGroup({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={twMerge(
        "inline-flex items-center gap-0.5 rounded-[var(--radius-control)] border border-border/70 bg-surface p-0.5",
        className
      )}
    >
      {children}
    </div>
  );
}

export function RichTextToolbarContainer({
  sticky = false,
  children,
  className,
}: {
  sticky?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={twMerge(
        "flex flex-wrap items-center gap-1 border-b border-border bg-surface-muted/60 px-2 py-1.5 select-none",
        sticky && "sticky top-0 z-30 backdrop-blur-md bg-surface/90",
        className
      )}
    >
      {children}
    </div>
  );
}

export function RichTextContentArea({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  const { editor } = useRichTextEditorContext();
  if (!editor) return null;
  return (
    <EditorContent
      editor={editor}
      className={twMerge(
        "rte-content flex-1 px-4 py-3 focus:outline-none text-foreground prose prose-sm max-w-none dark:prose-invert overflow-auto",
        className
      )}
      style={style}
    />
  );
}

export function ToolbarSeparator() {
  return <div className="mx-0.5 h-4 w-px bg-border shrink-0" />;
}
