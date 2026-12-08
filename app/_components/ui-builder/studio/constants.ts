import { deepClone, normalizeCanvasConfig } from "../canvas-actions";
import { CATALOG_BY_TYPE, STUDIO_PRESETS } from "../catalog-and-defaults";
import { EASY_BLOCKS } from "../easy-mode-config";
import type {
  ResizeDirection,
  UICanvasConfig,
  UICanvasElement,
  UIComponentType,
} from "../types";

export const STORAGE_KEY = "lopes_ui_studio_2d_v3";
export const EXPERIENCE_MODE_KEY = "lopes_ui_studio_experience_mode";
export const MAX_HISTORY = 40;
export const RULER_SIZE = 24;
export const CANVAS_PAD = 32;
export const ZOOM_STEPS = [0.25, 0.5, 0.75, 0.9, 1, 1.25, 1.5, 2, 3, 4, 5];

export const EASY_NAME_BY_TYPE: Partial<Record<UIComponentType, string>> = Object.fromEntries(
  EASY_BLOCKS.map((b) => [b.type, b.friendlyName]),
);

export function getFriendlyTypeName(type: UIComponentType): string {
  return EASY_NAME_BY_TYPE[type] || CATALOG_BY_TYPE[type]?.label || type;
}

export function loadInitialExperienceMode(): "easy" | "pro" {
  if (typeof window === "undefined") return "easy";
  try {
    const saved = window.localStorage.getItem(EXPERIENCE_MODE_KEY);
    return saved === "pro" ? "pro" : "easy";
  } catch {
    return "easy";
  }
}

export const subscribeNoop = () => () => {};

export function loadInitialStudioConfig(): UICanvasConfig {
  const defaultPreset = deepClone(STUDIO_PRESETS[0].config);
  if (typeof window === "undefined") return defaultPreset;
  try {
    window.localStorage.removeItem("lopes_ui_studio_2d_v2");
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return defaultPreset;
    const parsed = JSON.parse(saved) as unknown;
    return normalizeCanvasConfig(parsed, defaultPreset);
  } catch {
    return defaultPreset;
  }
}

export interface ContextMenuState {
  clientX: number;
  clientY: number;
  canvasX: number;
  canvasY: number;
  targetId: string | null;
}

export interface InteractionSession {
  kind: "move" | "resize" | "group_resize" | "marquee" | "pan" | "guide" | "draw";
  startClientX: number;
  startClientY: number;
  startCanvasX: number;
  startCanvasY: number;
  resizeDir?: ResizeDirection;
  drawType?: UIComponentType;
  targetIds?: string[];
  initialElements: UICanvasElement[];
  initialBounds?: { minX: number; minY: number; width: number; height: number };
  scrollStartLeft?: number;
  scrollStartTop?: number;
  guideAxis?: "x" | "y";
  guideIndex?: number;
  hasMoved: boolean;
}

export const RESIZE_HANDLES: { dir: ResizeDirection; posCls: string; cursor: string }[] = [
  { dir: "nw", posCls: "-left-1.5 -top-1.5", cursor: "nwse-resize" },
  { dir: "n", posCls: "left-1/2 -translate-x-1/2 -top-1.5", cursor: "ns-resize" },
  { dir: "ne", posCls: "-right-1.5 -top-1.5", cursor: "nesw-resize" },
  { dir: "e", posCls: "-right-1.5 top-1/2 -translate-y-1/2", cursor: "ew-resize" },
  { dir: "se", posCls: "-right-1.5 -bottom-1.5", cursor: "nwse-resize" },
  { dir: "s", posCls: "left-1/2 -translate-x-1/2 -bottom-1.5", cursor: "ns-resize" },
  { dir: "sw", posCls: "-left-1.5 -bottom-1.5", cursor: "nesw-resize" },
  { dir: "w", posCls: "-left-1.5 top-1/2 -translate-y-1/2", cursor: "ew-resize" },
];

export const QUICK_PRIMITIVES: { type: UIComponentType; short: string; icon: string }[] = [
  { type: "container_panel", short: "Seção", icon: "Square" },
  { type: "card", short: "Card", icon: "LayoutTemplate" },
  { type: "typography", short: "Texto", icon: "Heading" },
  { type: "stat_card", short: "KPI", icon: "TrendingUp" },
  { type: "chart", short: "Gráfico", icon: "BarChart3" },
  { type: "table", short: "Tabela", icon: "Table2" },
  { type: "text_field", short: "Input", icon: "Type" },
  { type: "button", short: "Botão", icon: "MousePointerClick" },
];
