import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Info,
  type LucideIcon,
} from "lucide-react";
import type {
  RichTextCalloutType,
  RichTextToolbarPreset,
  ToolbarGroup,
} from "./types";

export const PRESET_GROUPS: Record<RichTextToolbarPreset, ToolbarGroup[]> = {
  full: [
    "history",
    "font",
    "block",
    "inline",
    "format",
    "align",
    "list",
    "callout",
    "link",
    "table",
    "media",
    "variables",
    "tools",
  ],
  standard: [
    "history",
    "font",
    "block",
    "inline",
    "format",
    "align",
    "list",
    "callout",
    "link",
    "table",
    "media",
    "variables",
  ],
  compact: ["history", "block", "inline", "list", "link"],
  minimal: ["inline", "list", "link"],
  document: [
    "history",
    "font",
    "block",
    "inline",
    "format",
    "align",
    "list",
    "callout",
    "link",
    "table",
    "media",
    "variables",
    "tools",
  ],
};

export const FONT_OPTIONS = [
  { label: "Padrão", value: "" },
  { label: "Inter / Sans", value: "Inter, system-ui, sans-serif" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Times New Roman", value: "'Times New Roman', serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Courier New", value: "'Courier New', monospace" },
  { label: "Verdana", value: "Verdana, sans-serif" },
];

export const FONT_SIZES = [8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 22, 24, 28, 32, 36, 48, 72];
export const DEFAULT_FONT_SIZE = 14;

export const TEXT_COLORS = [
  { color: "#09090b", label: "Preto" },
  { color: "#3f3f46", label: "Grafite" },
  { color: "#2563eb", label: "Azul" },
  { color: "#0891b2", label: "Ciano" },
  { color: "#16a34a", label: "Verde" },
  { color: "#dc2626", label: "Vermelho" },
  { color: "#d97706", label: "Âmbar" },
  { color: "#db2777", label: "Rosa" },
  { color: "#7c3aed", label: "Roxo" },
  { color: "#71717a", label: "Cinza" },
];

export const HIGHLIGHT_COLORS = [
  { color: "#fef08a", label: "Amarelo" },
  { color: "#bbf7d0", label: "Verde" },
  { color: "#bfdbfe", label: "Azul" },
  { color: "#fecaca", label: "Vermelho" },
  { color: "#fbcfe8", label: "Rosa" },
  { color: "#e9d5ff", label: "Roxo" },
  { color: "#fed7aa", label: "Laranja" },
  { color: "#d1fae5", label: "Menta" },
];

export const CALLOUT_META: Record<
  RichTextCalloutType,
  { label: string; icon: LucideIcon; badgeCls: string; iconCls: string }
> = {
  info: {
    label: "Informação",
    icon: Info,
    badgeCls: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
    iconCls: "text-blue-600 dark:text-blue-400",
  },
  success: {
    label: "Confirmação",
    icon: CheckCircle2,
    badgeCls: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    iconCls: "text-emerald-600 dark:text-emerald-400",
  },
  warning: {
    label: "Atenção",
    icon: AlertTriangle,
    badgeCls: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    iconCls: "text-amber-600 dark:text-amber-400",
  },
  danger: {
    label: "Crítico",
    icon: AlertOctagon,
    badgeCls: "bg-red-500/15 text-red-700 dark:text-red-300",
    iconCls: "text-red-600 dark:text-red-400",
  },
};

export function formatFileSizeShort(raw?: number | string): string {
  if (raw === undefined || raw === null || raw === "") return "";
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed || trimmed === "0") return "";
    if (!/^\d+(\.\d+)?$/.test(trimmed)) return trimmed;
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed <= 0) return "";
    raw = parsed;
  }
  const bytes = raw;
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
