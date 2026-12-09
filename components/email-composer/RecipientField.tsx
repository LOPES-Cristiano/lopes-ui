"use client";

import React, { useCallback, useId, useState } from "react";
import { X } from "lucide-react";
import type { EmailRecipient } from "./types";
import { filterRecipientSuggestions, parseRecipientInput } from "./helpers";

function Chip({
  recipient,
  onRemove,
  componentId,
}: {
  recipient: EmailRecipient;
  onRemove: () => void;
  componentId?: string;
}) {
  return (
    <span className="inline-flex max-w-[240px] items-center gap-1 rounded-full border border-border bg-surface-muted pl-2.5 pr-0.5 py-0.5 text-xs font-medium text-foreground">
      <span className="truncate">{recipient.name ?? recipient.email}</span>
      <button
        data-component-id={componentId}
        type="button"
        aria-label={`Remover ${recipient.email}`}
        onClick={onRemove}
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer"
      >
        <X size={11} />
      </button>
    </span>
  );
}

export function RecipientField({
  label,
  recipients,
  onChange,
  suggestions = [],
  endAdornment,
  componentId,
}: {
  label: string;
  recipients: EmailRecipient[];
  onChange: (r: EmailRecipient[]) => void;
  suggestions?: EmailRecipient[];
  endAdornment?: React.ReactNode;
  componentId?: string;
}) {
  const [input, setInput] = useState("");
  const [showSug, setShowSug] = useState(false);
  const inputId = useId();

  const filtered = filterRecipientSuggestions(suggestions, recipients, input);

  const add = useCallback(
    (r: EmailRecipient) => {
      onChange([...recipients, r]);
      setInput("");
      setShowSug(false);
    },
    [recipients, onChange],
  );

  const removeAt = (idx: number) => {
    onChange(recipients.filter((_, i) => i !== idx));
  };

  const commitInput = useCallback(() => {
    const parsed = parseRecipientInput(input);
    if (parsed) add(parsed);
  }, [input, add]);

  const hasFloatingSuggestions = showSug && filtered.length > 0;

  return (
    <div className="flex min-h-8 items-start gap-2 border-b border-border px-4 py-2">
      <label
        htmlFor={inputId}
        className="w-8 shrink-0 pt-1.5 text-xs font-semibold text-muted-foreground"
      >
        {label}
      </label>
      <div className="relative flex flex-1 flex-wrap items-center gap-1.5">
        {recipients.map((r, i) => (
          <Chip
            key={`${r.email}-${i}`}
            recipient={r}
            onRemove={() => removeAt(i)}
            componentId={componentId ? `${componentId}.chip.remove` : undefined}
          />
        ))}
        <input
          data-component-id={componentId ? `${componentId}.input` : undefined}
          id={inputId}
          type="email"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setShowSug(true);
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (
              e.key === "Enter" ||
              e.key === "," ||
              (e.key === "Tab" && !e.shiftKey && input.trim().length > 0)
            ) {
              e.preventDefault();
              commitInput();
            }
            if (e.key === "Backspace" && !input && recipients.length > 0) {
              removeAt(recipients.length - 1);
            }
            if (e.key === "Escape" && showSug) {
              e.stopPropagation();
              setShowSug(false);
            }
          }}
          onBlur={() => {
            commitInput();
            setTimeout(() => setShowSug(false), 150);
          }}
          onFocus={() => {
            if (input) setShowSug(true);
          }}
          placeholder={recipients.length === 0 ? "nome@email.com" : ""}
          className="min-w-[140px] flex-1 bg-transparent py-1 text-xs text-foreground placeholder:text-muted-foreground/60 outline-none"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
        />

        {hasFloatingSuggestions && (
          <div
            data-floating-open="true"
            role="listbox"
            className="absolute left-0 top-full z-[9200] mt-1 max-h-48 w-64 overflow-y-auto overscroll-contain rounded-[var(--radius-card)] border border-border bg-surface py-1 shadow-[var(--shadow-floating)]"
          >
            {filtered.map((s) => (
              <button
                data-component-id={componentId ? `${componentId}.suggestion` : undefined}
                key={s.email}
                type="button"
                role="option"
                aria-selected={false}
                onMouseDown={(e) => {
                  e.preventDefault();
                  add(s);
                }}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-surface-hover focus-visible:outline-none focus-visible:bg-surface-hover transition-colors cursor-pointer"
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                  {(s.name ?? s.email).slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  {s.name && (
                    <p className="truncate text-xs font-medium text-foreground">{s.name}</p>
                  )}
                  <p className="truncate text-[11px] text-muted-foreground">{s.email}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
      {endAdornment}
    </div>
  );
}
