"use client";

import React, { useState, useRef, useCallback } from "react";
import {
  Plus,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  Columns,
} from "lucide-react";
import { twMerge } from "tailwind-merge";
import { useAccessControl } from "../useAccessControl";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../primitives/dropdown-menu";
import {
  formatDuration,
  type KanbanBoardProps,
  type KanbanColumn,
} from "./types";
import { KanbanCardItem } from "./KanbanCard";

export default function KanbanBoard({
  componentId,
  hideIfDenied = true,
  columns: initialColumns,
  onChange,
  onAddCard,
  onCardClick,
  onMoveCard,
  onAddColumn,
  onEditColumn,
  onDeleteColumn,
  onReorderColumns,
  onStartTimer,
  onPauseTimer,
  onResumeTimer,
  onStopTimer,
  activeTimerCardId,
  activeTimerSeconds,
  activeTimerStatus,
  showColumnActions = true,
  renderCard,
  renderColumnHeader,
  emptyColumnLabel = "Nenhum item nesta etapa",
  addCardLabel = "Adicionar item",
  className,
}: KanbanBoardProps) {
  const { canAccess } = useAccessControl();
  const hasAccess = componentId ? canAccess(componentId) : true;

  const [columns, setColumns] = useState<KanbanColumn[]>(initialColumns);
  const [prevInitialColumns, setPrevInitialColumns] = useState<KanbanColumn[]>(initialColumns);
  const dragRef = useRef<{ sourceColId: string; cardId: string } | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverColId, setDragOverColId] = useState<string | null>(null);

  if (prevInitialColumns !== initialColumns) {
    setPrevInitialColumns(initialColumns);
    setColumns(initialColumns);
  }

  const handleDragStart = useCallback((colId: string, cardId: string) => {
    dragRef.current = { sourceColId: colId, cardId };
    setDraggingId(cardId);
  }, []);

  const handleDragEnd = useCallback(() => {
    dragRef.current = null;
    setDraggingId(null);
    setDragOverColId(null);
  }, []);

  const handleDropAt = useCallback(
    (targetColId: string, targetIndex?: number) => {
      if (!dragRef.current) return;
      const { sourceColId, cardId } = dragRef.current;
      dragRef.current = null;
      setDraggingId(null);
      setDragOverColId(null);

      const sourceCol = columns.find((col) => col.id === sourceColId);
      const targetCol = columns.find((col) => col.id === targetColId);
      if (!sourceCol || !targetCol) return;

      const sourceIdx = sourceCol.cards.findIndex((c) => c.id === cardId);
      if (sourceIdx === -1) return;
      const draggedCard = sourceCol.cards[sourceIdx];

      // Intra-column vertical reorder
      if (sourceColId === targetColId) {
        const destIdx = targetIndex ?? sourceCol.cards.length - 1;
        if (destIdx === sourceIdx) return;
        const nextCards = [...sourceCol.cards];
        nextCards.splice(sourceIdx, 1);
        nextCards.splice(destIdx, 0, draggedCard);
        const finalCols = columns.map((col) =>
          col.id === sourceColId ? { ...col, cards: nextCards } : col,
        );
        setColumns(finalCols);
        onChange?.(finalCols);
        onMoveCard?.(cardId, sourceColId, targetColId, destIdx);
        return;
      }

      // Cross-column move
      const insertionIndex = targetIndex ?? targetCol.cards.length;
      const finalCols = columns.map((col) => {
        if (col.id === sourceColId) {
          return { ...col, cards: col.cards.filter((c) => c.id !== cardId) };
        }
        if (col.id === targetColId) {
          const nextCards = [...col.cards];
          nextCards.splice(insertionIndex, 0, draggedCard);
          return { ...col, cards: nextCards };
        }
        return col;
      });

      setColumns(finalCols);
      onChange?.(finalCols);
      onMoveCard?.(cardId, sourceColId, targetColId, insertionIndex);
    },
    [columns, onChange, onMoveCard],
  );

  const moveColumnPosition = useCallback(
    (colIndex: number, direction: "left" | "right") => {
      const newIdx = direction === "left" ? colIndex - 1 : colIndex + 1;
      if (newIdx < 0 || newIdx >= columns.length) return;
      const copy = [...columns];
      const [item] = copy.splice(colIndex, 1);
      copy.splice(newIdx, 0, item);
      setColumns(copy);
      onChange?.(copy);
      onReorderColumns?.(copy);
    },
    [columns, onChange, onReorderColumns],
  );

  if (!hasAccess && hideIfDenied) {
    return null;
  }

  return (
    <div
      data-component-id={componentId}
      className={twMerge(
        "flex flex-col h-full min-h-0 w-full gap-2",
        !hasAccess && "opacity-50 pointer-events-none",
      )}
    >
      {/* Mobile/Tablet Quick Column Switcher */}
      {columns.length > 0 && (
        <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-1 -mx-0.5 px-0.5 no-scrollbar shrink-0">
          {columns.map((col) => (
            <button
              data-component-id={`erp.kanban.col-scroll-${col.id}`}
              key={col.id}
              type="button"
              onClick={() => {
                const el = document.getElementById(`kanban-col-${col.id}`);
                el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
              }}
              className="inline-flex min-h-7 items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-control)] text-xs font-semibold whitespace-nowrap bg-surface text-foreground border border-border shadow-[var(--shadow-control)] hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 shrink-0 cursor-pointer active:scale-95 transition-[color,background-color,border-color,box-shadow,transform,opacity]"
            >
              <span>{col.title}</span>
              <span className="text-[10px] font-bold font-mono tabular-nums px-1 rounded bg-muted text-muted-foreground">
                {col.cards.length}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Main Board */}
      <div
        className={twMerge(
          "flex gap-2.5 sm:gap-3.5 xl:gap-4 overflow-x-auto pb-2 pt-0.5 items-stretch h-full min-h-0 w-full snap-x snap-mandatory md:snap-none scroll-smooth",
          className,
        )}
      >
        {columns.length === 0 && (
          <div className="flex flex-col items-center justify-center w-full py-16 text-center border-2 border-dashed border-border rounded-[var(--radius-card)] bg-muted/20">
            <div className="p-3 rounded-full bg-primary/10 text-primary mb-3">
              <Columns className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-foreground">
              Este quadro ainda não possui colunas
            </h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm">
              Crie as etapas do seu fluxo de trabalho (ex: Backlog, Em Andamento, Revisão, Concluído).
            </p>
            {onAddColumn && (
              <button
                data-component-id="erp.kanban.create-first-col"
                type="button"
                onClick={onAddColumn}
                className="mt-4 inline-flex items-center gap-1.5 rounded-[var(--radius-control)] bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors shadow-[var(--shadow-control)] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Criar Primeira Coluna</span>
              </button>
            )}
          </div>
        )}

        {columns.map((column, colIndex) => {
          const isTarget = dragOverColId === column.id;
          const wipExceeded = column.limit !== undefined && column.cards.length > column.limit;
          const wipAtLimit = column.limit !== undefined && column.cards.length === column.limit;
          const canReorder = Boolean(onReorderColumns && columns.length > 1);
          const hasColMenu =
            showColumnActions && Boolean(onEditColumn || onDeleteColumn || canReorder);

          const totalEstimatedSeconds = column.cards.reduce(
            (sum, c) => sum + (c.estimatedHours ? c.estimatedHours * 3600 : 0),
            0,
          );
          const totalSpentSeconds = column.cards.reduce(
            (sum, c) => sum + (c.spentSeconds ?? (c.spentHours ? c.spentHours * 3600 : 0)),
            0,
          );
          const hasTimeRollup = totalEstimatedSeconds > 0 || totalSpentSeconds > 0;

          return (
            <div
              key={column.id}
              id={`kanban-col-${column.id}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverColId(column.id);
              }}
              onDragLeave={() => setDragOverColId(null)}
              onDrop={() => handleDropAt(column.id)}
              className={twMerge(
                "flex flex-col w-[86vw] sm:w-[300px] lg:w-[320px] 2xl:flex-1 2xl:w-auto 2xl:min-w-[280px] shrink-0 snap-center snap-always md:snap-none rounded-[var(--radius-card)] bg-muted/35 border border-border/80 p-3 transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150 h-full max-h-full min-h-0",
                isTarget && "bg-primary/5 border-primary ring-2 ring-primary/30",
                wipExceeded && "border-danger/50 bg-danger/5",
              )}
            >
              {/* Column Header */}
              <div className="shrink-0">
                {renderColumnHeader ? (
                  renderColumnHeader(column, column.cards)
                ) : (
                  <div className="mb-2 px-0.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-bold text-foreground truncate">
                          {column.title}
                        </span>
                        <span
                          className={twMerge(
                            "inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold border shadow-2xs font-mono tabular-nums",
                            wipExceeded
                              ? "bg-danger/15 text-danger border-danger/40"
                              : wipAtLimit
                                ? "bg-warning/15 text-warning border-warning/40"
                                : "bg-muted text-foreground border-border",
                          )}
                        >
                          {column.limit !== undefined
                            ? `${column.cards.length}/${column.limit}`
                            : column.cards.length}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0 text-muted-foreground">
                        {onAddCard && (
                          <button
                            data-component-id={`erp.kanban.add-card-${column.id}`}
                            type="button"
                            onClick={() => onAddCard(column.id)}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--radius-control)] hover:bg-muted text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer"
                            aria-label={addCardLabel}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {hasColMenu && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button
                                data-component-id={`erp.kanban.col-menu-${column.id}`}
                                type="button"
                                aria-label="Opções da coluna"
                                className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--radius-control)] hover:bg-muted text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer"
                              >
                                <MoreVertical className="w-3.5 h-3.5" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {onEditColumn && (
                                <DropdownMenuItem onClick={() => onEditColumn(column)}>
                                  <Pencil className="w-3.5 h-3.5 mr-2" />
                                  Editar coluna
                                </DropdownMenuItem>
                              )}
                              {canReorder && colIndex > 0 && (
                                <DropdownMenuItem
                                  onClick={() => moveColumnPosition(colIndex, "left")}
                                >
                                  <ChevronLeft className="w-3.5 h-3.5 mr-2" />
                                  Mover para esquerda
                                </DropdownMenuItem>
                              )}
                              {canReorder && colIndex < columns.length - 1 && (
                                <DropdownMenuItem
                                  onClick={() => moveColumnPosition(colIndex, "right")}
                                >
                                  <ChevronRight className="w-3.5 h-3.5 mr-2" />
                                  Mover para direita
                                </DropdownMenuItem>
                              )}
                              {onDeleteColumn && (
                                <>
                                  {(onEditColumn || canReorder) && <DropdownMenuSeparator />}
                                  <DropdownMenuItem
                                    onClick={() => onDeleteColumn(column.id)}
                                    className="text-danger focus:text-danger"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 mr-2" />
                                    Excluir coluna
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </div>

                    {column.subtitle ? (
                      <p className="text-[11px] text-muted-foreground mt-0.5">{column.subtitle}</p>
                    ) : hasTimeRollup ? (
                      <p className="text-[11px] text-muted-foreground mt-0.5 tabular-nums">
                        {totalEstimatedSeconds > 0
                          ? `${formatDuration(totalEstimatedSeconds)} estimadas`
                          : "Sem estimativa"}
                        {totalSpentSeconds > 0
                          ? ` · ${formatDuration(totalSpentSeconds)} registradas`
                          : ""}
                      </p>
                    ) : null}
                  </div>
                )}
              </div>

              {/* Cards List */}
              <div className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-y-auto pr-1">
                {column.cards.length === 0 ? (
                  <div className="flex flex-col items-center justify-center flex-1 py-8 text-center text-xs text-muted-foreground">
                    <span>{emptyColumnLabel}</span>
                  </div>
                ) : (
                  column.cards.map((card, cardIdx) => (
                    <KanbanCardItem
                      key={`${column.id}-${card.id}`}
                      card={card}
                      cardIndex={cardIdx}
                      columnId={column.id}
                      columnTipo={column.tipo}
                      column={column}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                      onDropAtCard={handleDropAt}
                      isDragging={draggingId === card.id}
                      onCardClick={onCardClick}
                      renderCard={renderCard}
                      onStartTimer={onStartTimer}
                      onPauseTimer={onPauseTimer}
                      onResumeTimer={onResumeTimer}
                      onStopTimer={onStopTimer}
                      activeTimerCardId={activeTimerCardId}
                      activeTimerSeconds={activeTimerSeconds}
                      activeTimerStatus={activeTimerStatus}
                    />
                  ))
                )}
              </div>

              {/* Add Card Footer Button */}
              {onAddCard && (
                <button
                  data-component-id={`erp.kanban.add-card-footer-${column.id}`}
                  type="button"
                  onClick={() => onAddCard(column.id)}
                  className="shrink-0 mt-2.5 flex min-h-8 w-full items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-dashed border-border py-2 text-xs font-medium text-muted-foreground hover:border-primary/50 hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{addCardLabel}</span>
                </button>
              )}
            </div>
          );
        })}

        {columns.length > 0 && onAddColumn && (
          <button
            data-component-id="erp.kanban.add-col-trailing"
            type="button"
            onClick={onAddColumn}
            className="flex h-12 w-60 shrink-0 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-dashed border-border bg-surface/50 px-4 text-xs font-semibold text-muted-foreground hover:border-primary/50 hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Coluna</span>
          </button>
        )}
      </div>
    </div>
  );
}
