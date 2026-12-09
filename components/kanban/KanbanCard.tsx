"use client";

import React from "react";
import {
  GripVertical,
  Calendar,
  CheckSquare,
  Paperclip,
  MessageSquare,
  Clock,
  AlertTriangle,
  Flame,
  ArrowUp,
  Minus,
  ArrowDown,
  Play,
  Pause,
  Square,
  Lock,
  CheckCircle2,
} from "lucide-react";
import { twMerge } from "tailwind-merge";
import { clsx } from "clsx";
import { formatDateBR } from "../../utils/date";
import { sanitizeCssColor } from "../../utils/sanitize";
import {
  colorBorder,
  DEFAULT_TAG_COLORS,
  formatClock,
  formatDuration,
  type KanbanAssignee,
  type KanbanCard,
  type KanbanColumn,
  type KanbanTag,
} from "./types";

// ── Priority Badge Helper ─────────────────────────────────────────────────────

export function PriorityBadge({ priority }: { priority?: string }) {
  if (!priority) return null;
  const p = priority.toUpperCase();

  if (p === "URGENTE" || p === "CRITICA") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-bold bg-danger text-danger-foreground shadow-2xs">
        <Flame className="w-2.5 h-2.5" />
        Urgente
      </span>
    );
  }
  if (p === "ALTA") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-bold bg-warning text-warning-foreground shadow-2xs">
        <ArrowUp className="w-2.5 h-2.5" />
        Alta
      </span>
    );
  }
  if (p === "MEDIA") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-bold bg-info text-info-foreground shadow-2xs">
        <Minus className="w-2.5 h-2.5" />
        Média
      </span>
    );
  }
  if (p === "BAIXA") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-bold bg-secondary text-secondary-foreground shadow-2xs">
        <ArrowDown className="w-2.5 h-2.5" />
        Baixa
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-medium bg-muted text-muted-foreground">
      {priority}
    </span>
  );
}

// ── Tag Badge Helper ──────────────────────────────────────────────────────────

export function TagBadge({ tag, index = 0 }: { tag: KanbanTag | string; index?: number }) {
  const isObj = typeof tag === "object" && tag !== null;
  const name = isObj ? tag.name : tag;
  const safeBg = isObj ? sanitizeCssColor(tag.corFundo || tag.color) : undefined;
  const safeText = isObj ? sanitizeCssColor(tag.corTexto) : undefined;

  if (safeBg) {
    return (
      <span
        className="text-[9px] rounded-md px-1.5 py-0.5 font-bold uppercase tracking-wider shadow-2xs"
        style={{
          backgroundColor: safeBg,
          color: safeText || "#FFFFFF",
        }}
      >
        {name}
      </span>
    );
  }

  return (
    <span
      className={clsx(
        "text-[9px] rounded-md px-1.5 py-0.5 font-bold uppercase tracking-wider shadow-2xs",
        DEFAULT_TAG_COLORS[index % DEFAULT_TAG_COLORS.length],
      )}
    >
      {name}
    </span>
  );
}

// ── Multi-Assignee Avatars Stack ──────────────────────────────────────────────

export function AssigneesStack({ assignees }: { assignees: KanbanAssignee[] }) {
  if (!assignees || assignees.length === 0) return null;
  const visible = assignees.slice(0, 3);
  const remaining = assignees.length - 3;

  return (
    <div className="flex items-center -space-x-1.5 overflow-hidden shrink-0">
      {visible.map((a, i) => (
        <div
          key={a.id ?? i}
          aria-label={a.name}
          className="w-5 h-5 rounded-full ring-2 ring-surface bg-muted flex items-center justify-center text-[9px] font-bold text-foreground overflow-hidden shrink-0 shadow-2xs"
        >
          {a.avatarUrl ? (
            <img src={a.avatarUrl} alt={a.name} className="w-full h-full object-cover" />
          ) : (
            <span>
              {a.initials ||
                a.name
                  .split(" ")
                  .slice(0, 2)
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()}
            </span>
          )}
        </div>
      ))}
      {remaining > 0 && (
        <div className="w-5 h-5 rounded-full ring-2 ring-surface bg-muted flex items-center justify-center text-[9px] font-bold text-muted-foreground shrink-0 tabular-nums">
          +{remaining}
        </div>
      )}
    </div>
  );
}

// ── Card Item ─────────────────────────────────────────────────────────────────

export interface KanbanCardItemProps {
  card: KanbanCard;
  cardIndex: number;
  columnId: string;
  columnTipo?: string;
  column: KanbanColumn;
  onDragStart: (colId: string, cardId: string) => void;
  onDragEnd: () => void;
  onDropAtCard: (targetColId: string, targetIndex: number) => void;
  isDragging: boolean;
  onCardClick?: (card: KanbanCard, columnId: string) => void;
  renderCard?: (card: KanbanCard, column: KanbanColumn) => React.ReactNode;
  onStartTimer?: (card: KanbanCard) => void;
  onPauseTimer?: (card: KanbanCard) => void;
  onResumeTimer?: (card: KanbanCard) => void;
  onStopTimer?: (card: KanbanCard) => void;
  activeTimerCardId?: string | null;
  activeTimerSeconds?: number;
  activeTimerStatus?: "RODANDO" | "PAUSADO" | null;
}

export function KanbanCardItem({
  card,
  cardIndex,
  columnId,
  columnTipo,
  column,
  onDragStart,
  onDragEnd,
  onDropAtCard,
  isDragging,
  onCardClick,
  renderCard,
  onStartTimer,
  onPauseTimer,
  onResumeTimer,
  onStopTimer,
  activeTimerCardId,
  activeTimerSeconds,
  activeTimerStatus,
}: KanbanCardItemProps) {
  const isCardDraggable = card.draggable !== false;

  if (renderCard) {
    return (
      <div
        draggable={isCardDraggable}
        onDragStart={(e) => {
          if (!isCardDraggable) {
            e.preventDefault();
            return;
          }
          onDragStart(columnId, card.id);
        }}
        onDragEnd={onDragEnd}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.stopPropagation();
          onDropAtCard(columnId, cardIndex);
        }}
        className={twMerge(
          "transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150 cursor-pointer",
          isDragging && "opacity-40 scale-95 ring-2 ring-primary shadow-[var(--shadow-floating)] rounded-[var(--radius-card)]",
        )}
      >
        {renderCard(card, column)}
      </div>
    );
  }

  const assigneesList: KanbanAssignee[] =
    card.assignees && card.assignees.length > 0
      ? card.assignees
      : card.assignee
        ? [card.assignee]
        : [];

  const displayCode = card.codigo ?? card.code;
  const isBlocked = Boolean(card.blocked ?? card.bloqueada);
  const isConcluido = columnTipo === "CONCLUIDO" || columnTipo === "DONE";

  const isTimerActive = activeTimerCardId === card.id;
  const resolvedTimerStatus = isTimerActive
    ? (activeTimerStatus ?? card.timerStatus ?? "RODANDO")
    : (card.timerStatus ?? null);
  const hasTimerControls = Boolean(onStartTimer || onPauseTimer || onResumeTimer || onStopTimer);

  const baseSpentSeconds = card.spentSeconds ?? (card.spentHours ? card.spentHours * 3600 : 0);
  const totalSpentSeconds =
    baseSpentSeconds + (isTimerActive ? Math.max(0, activeTimerSeconds ?? 0) : 0);
  const estSec = card.estimatedHours ? card.estimatedHours * 3600 : 0;
  const isTimeExceeded = estSec > 0 && totalSpentSeconds > estSec;
  const showTimeChip =
    totalSpentSeconds > 0 ||
    estSec > 0 ||
    card.spentSeconds !== undefined ||
    card.spentHours !== undefined;

  return (
    <div
      draggable={isCardDraggable}
      onDragStart={(e) => {
        if (!isCardDraggable) {
          e.preventDefault();
          return;
        }
        onDragStart(columnId, card.id);
      }}
      onDragEnd={onDragEnd}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.stopPropagation();
        onDropAtCard(columnId, cardIndex);
      }}
      onClick={() => onCardClick?.(card, columnId)}
      aria-grabbed={isDragging}
      className={twMerge(
        "group relative rounded-[var(--radius-card)] bg-surface",
        "border border-border/80",
        "p-3.5 shadow-[var(--shadow-control)] hover:shadow-[var(--shadow-card)] hover:border-border transition-[color,background-color,border-color,box-shadow,opacity] duration-150 ease-out",
        isCardDraggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
        "text-left",
        card.color && `border-l-4 ${colorBorder[card.color]}`,
        isDragging && "opacity-40 scale-98 rotate-1 ring-2 ring-primary shadow-[var(--shadow-floating)]",
        isTimerActive &&
          resolvedTimerStatus === "RODANDO" &&
          "ring-2 ring-success border-success/70 bg-success/5",
        isBlocked && "border-l-4 border-l-danger bg-danger/5",
      )}
    >
      {/* Top row: Code + Priority + Sprint + Status Flags */}
      <div className="flex items-center justify-between gap-1.5 mb-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {displayCode !== undefined && displayCode !== "" && (
            <span className="text-[11px] font-mono font-bold text-muted-foreground tabular-nums">
              #{displayCode}
            </span>
          )}
          <PriorityBadge priority={card.priority} />
          {card.semanaAno && (
            <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-bold bg-primary/10 text-primary border border-primary/25 shadow-2xs tabular-nums">
              <Calendar className="w-2.5 h-2.5" />
              <span>
                SEMANA {card.semanaAno}
                {card.ano ? `/${card.ano}` : ""}
              </span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {card.isOverdue && !isConcluido && (
            <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-extrabold uppercase bg-danger text-danger-foreground shadow-2xs animate-pulse">
              <AlertTriangle className="w-2.5 h-2.5" />
              Atrasada
            </span>
          )}

          {isBlocked && (
            <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-bold bg-danger text-danger-foreground shadow-2xs">
              <Lock className="w-2.5 h-2.5" />
              Bloqueada
            </span>
          )}

          {isConcluido && <CheckCircle2 className="w-4 h-4 text-success shrink-0" />}

          {isCardDraggable && (
            <GripVertical className="w-3.5 h-3.5 text-muted-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
          )}
        </div>
      </div>

      {/* Card Title */}
      <p className="text-xs font-bold text-foreground leading-snug line-clamp-2">{card.title}</p>

      {/* Card Description */}
      {card.description && (
        <p className="mt-1 text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
          {card.description}
        </p>
      )}

      {/* Tags Row */}
      {card.tags && card.tags.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {card.tags.map((tag, i) => (
            <TagBadge key={typeof tag === "string" ? tag : (tag.id ?? i)} tag={tag} index={i} />
          ))}
        </div>
      )}

      {/* Card Footer */}
      <div className="mt-3 pt-2.5 border-t border-border/70 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground flex-wrap tabular-nums">
          {showTimeChip && (
            <div
              className={twMerge(
                "inline-flex items-center gap-1 font-semibold px-1.5 py-0.5 rounded-md text-[10px]",
                isTimeExceeded
                  ? "bg-warning/15 text-warning border border-warning/30"
                  : "text-foreground/80",
              )}
            >
              <Clock
                className={twMerge(
                  "w-3 h-3 shrink-0",
                  isTimeExceeded ? "text-warning" : "text-muted-foreground",
                )}
              />
              <span>
                {isTimerActive && resolvedTimerStatus === "RODANDO"
                  ? formatClock(totalSpentSeconds)
                  : formatDuration(totalSpentSeconds)}
              </span>
              {estSec > 0 && <span> / {formatDuration(estSec)}</span>}
              {isTimeExceeded && (
                <span className="text-[9px] font-black text-warning bg-warning/20 px-1 rounded">
                  +{formatDuration(totalSpentSeconds - estSec)}
                </span>
              )}
            </div>
          )}

          {isTimerActive && resolvedTimerStatus === "RODANDO" && (
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider bg-success text-success-foreground animate-pulse shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              Ativo
            </span>
          )}

          {/* Inline Stopwatch Controls */}
          {hasTimerControls && !isConcluido && (
            <div
              className="inline-flex items-center gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              {resolvedTimerStatus === "RODANDO" ? (
                <>
                  {onPauseTimer && (
                    <button
                      type="button"
                      aria-label="Pausar cronômetro"
                      onClick={() => onPauseTimer(card)}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-warning/30 bg-warning/10 text-warning hover:bg-warning/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer transition-colors"
                    >
                      <Pause className="w-3 h-3" />
                    </button>
                  )}
                  {onStopTimer && (
                    <button
                      type="button"
                      aria-label="Finalizar cronômetro"
                      onClick={() => onStopTimer(card)}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer transition-colors"
                    >
                      <Square className="w-2.5 h-2.5 fill-current" />
                    </button>
                  )}
                </>
              ) : resolvedTimerStatus === "PAUSADO" ? (
                <>
                  {(onResumeTimer || onStartTimer) && (
                    <button
                      type="button"
                      aria-label="Retomar cronômetro"
                      onClick={() => (onResumeTimer ? onResumeTimer(card) : onStartTimer?.(card))}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-success/30 bg-success/10 text-success hover:bg-success/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer transition-colors"
                    >
                      <Play className="w-3 h-3 fill-current" />
                    </button>
                  )}
                  {onStopTimer && (
                    <button
                      type="button"
                      aria-label="Finalizar cronômetro"
                      onClick={() => onStopTimer(card)}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer transition-colors"
                    >
                      <Square className="w-2.5 h-2.5 fill-current" />
                    </button>
                  )}
                </>
              ) : (
                onStartTimer && (
                  <button
                    type="button"
                    aria-label="Iniciar cronômetro"
                    onClick={() => onStartTimer(card)}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-border bg-muted/40 text-muted-foreground hover:border-success/40 hover:bg-success/10 hover:text-success focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer transition-colors"
                  >
                    <Play className="w-3 h-3" />
                  </button>
                )
              )}
            </div>
          )}

          {card.dueDate && (
            <div
              className={twMerge(
                "inline-flex items-center gap-1 font-medium px-1.5 py-0.5 rounded-md text-[10px]",
                card.isOverdue && !isConcluido
                  ? "bg-danger/10 text-danger font-bold border border-danger/30"
                  : "text-muted-foreground",
              )}
            >
              {card.isOverdue && !isConcluido ? (
                <AlertTriangle className="w-2.5 h-2.5 text-danger shrink-0" />
              ) : (
                <Calendar className="w-3 h-3 text-muted-foreground shrink-0" />
              )}
              <span>{formatDateBR(card.dueDate)}</span>
            </div>
          )}

          {card.checklistTotal !== undefined && card.checklistTotal > 0 && (
            <div className="inline-flex items-center gap-1 font-semibold bg-muted px-1.5 py-0.5 rounded-md border border-border/60">
              <CheckSquare className="w-2.5 h-2.5 text-muted-foreground" />
              <span>
                {card.checklistDone ?? 0}/{card.checklistTotal}
              </span>
            </div>
          )}

          {card.attachmentsCount !== undefined && card.attachmentsCount > 0 && (
            <div className="inline-flex items-center gap-0.5 font-medium text-muted-foreground">
              <Paperclip className="w-2.5 h-2.5" />
              <span>{card.attachmentsCount}</span>
            </div>
          )}

          {card.commentsCount !== undefined && card.commentsCount > 0 && (
            <div className="inline-flex items-center gap-0.5 font-medium text-muted-foreground">
              <MessageSquare className="w-2.5 h-2.5" />
              <span>{card.commentsCount}</span>
            </div>
          )}
        </div>

        <AssigneesStack assignees={assigneesList} />
      </div>
    </div>
  );
}
