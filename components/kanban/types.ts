import type React from "react";

// ── Formatters ────────────────────────────────────────────────────────────────

export function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0 || Number.isNaN(seconds)) return "0m";
  const total = Math.round(seconds);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const s = total % 60;

  if (days > 0) {
    const parts = [`${days}d`];
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0 && days < 3) parts.push(`${minutes}m`);
    return parts.join(" ");
  }
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  if (minutes > 0) {
    return `${minutes}m`;
  }
  return `${s}s`;
}

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  const pad = (n: number) => n.toString().padStart(2, "0");
  if (h > 0) {
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  }
  return `${pad(m)}:${pad(s)}`;
}

// ── Types ─────────────────────────────────────────────────────────────────────

export type KanbanCardColor =
  | "zinc"
  | "indigo"
  | "blue"
  | "emerald"
  | "amber"
  | "red"
  | "violet"
  | "pink"
  | "teal";

export type KanbanAssignee = {
  id?: string;
  name: string;
  initials?: string;
  avatarUrl?: string | null;
};

export type KanbanTag = {
  id?: string;
  name: string;
  color?: string;
  corFundo?: string;
  corTexto?: string;
};

export type KanbanCardPriority = "BAIXA" | "MEDIA" | "ALTA" | "URGENTE";

export type KanbanCard = {
  id: string;
  codigo?: number | string;
  /** Alias em inglês para `codigo` */
  code?: number | string;
  title: string;
  description?: string;
  tags?: Array<KanbanTag | string>;
  color?: KanbanCardColor;
  priority?: KanbanCardPriority | string;
  assignees?: KanbanAssignee[];
  assignee?: KanbanAssignee;
  dueDate?: string;
  isOverdue?: boolean;
  blocked?: boolean;
  bloqueada?: boolean;
  checklistTotal?: number;
  checklistDone?: number;
  attachmentsCount?: number;
  commentsCount?: number;
  estimatedHours?: number;
  spentHours?: number;
  spentSeconds?: number;
  timerStatus?: "RODANDO" | "PAUSADO" | null;
  order?: number;
  ano?: number;
  semanaAno?: number;
  semanaFormatada?: string;
  // Commercial / Financial fields
  monetaryValue?: number;
  entryValue?: number;
  paymentCondition?: string;
  customerName?: string;
  customerDocument?: string;
  sellerName?: string;
  branchName?: string;
  pendingBlocksCount?: number;
  timeInQueue?: string;
  draggable?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rawData?: any;
};

export type KanbanColumn = {
  id: string;
  title: string;
  subtitle?: string;
  cards: KanbanCard[];
  limit?: number; // WIP Limit
  color?: KanbanCardColor;
  tipo?: "BACKLOG" | "A_FAZER" | "EM_ANDAMENTO" | "REVISAO" | "CONCLUIDO" | "CANCELADO" | string;
  collapsed?: boolean;
  totalMonetary?: number;
};

export type KanbanBoardProps = {
  componentId?: string;
  hideIfDenied?: boolean;
  columns: KanbanColumn[];
  onChange?: (columns: KanbanColumn[]) => void;
  onAddCard?: (columnId: string) => void;
  onCardClick?: (card: KanbanCard, columnId: string) => void;
  onMoveCard?: (cardId: string, sourceColId: string, targetColId: string, newIndex: number) => void;
  onAddColumn?: () => void;
  onEditColumn?: (column: KanbanColumn) => void;
  onDeleteColumn?: (columnId: string) => void;
  onReorderColumns?: (columns: KanbanColumn[]) => void;
  onStartTimer?: (card: KanbanCard) => void;
  onPauseTimer?: (card: KanbanCard) => void;
  onResumeTimer?: (card: KanbanCard) => void;
  onStopTimer?: (card: KanbanCard) => void;
  renderCard?: (card: KanbanCard, column: KanbanColumn) => React.ReactNode;
  renderColumnHeader?: (column: KanbanColumn, cards: KanbanCard[]) => React.ReactNode;
  activeTimerCardId?: string | null;
  activeTimerSeconds?: number;
  activeTimerStatus?: "RODANDO" | "PAUSADO" | null;
  currentUserId?: string;
  showColumnActions?: boolean;
  emptyColumnLabel?: string;
  addCardLabel?: string;
  className?: string;
};

// ── Style Maps ────────────────────────────────────────────────────────────────

export const colorBorder: Record<KanbanCardColor, string> = {
  zinc: "border-l-muted-foreground/70",
  indigo: "border-l-brand",
  blue: "border-l-blue-500 dark:border-l-blue-400",
  emerald: "border-l-emerald-500 dark:border-l-emerald-400",
  amber: "border-l-amber-500 dark:border-l-amber-400",
  red: "border-l-red-500 dark:border-l-red-400",
  violet: "border-l-violet-500 dark:border-l-violet-400",
  pink: "border-l-pink-500 dark:border-l-pink-400",
  teal: "border-l-teal-500 dark:border-l-teal-400",
};

export const DEFAULT_TAG_COLORS = [
  "bg-amber-500 text-white",
  "bg-blue-600 text-white",
  "bg-emerald-600 text-white",
  "bg-brand text-brand-foreground",
  "bg-rose-600 text-white",
  "bg-purple-600 text-white",
  "bg-teal-600 text-white",
  "bg-primary text-primary-foreground",
];
