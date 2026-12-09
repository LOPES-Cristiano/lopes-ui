"use client";

import * as Popover from "@radix-ui/react-popover";
import { Check, Copy, Palette, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useTheme } from "@/components/ThemeContext";
import { toast } from "@/components/Toast";
import { cn } from "@/utils/cn";

type ColorTokens = {
  brand: string;
  brandForeground: string;
  brandHover: string;
  brandSoft: string;
  brandSoftForeground: string;
  brandBorder: string;
  ring: string;
};

type ColorPresetId = "indigo" | "zinc" | "emerald" | "sky" | "rose" | "amber";

type ColorPreset = {
  id: ColorPresetId;
  label: string;
  light: ColorTokens;
  dark: ColorTokens;
};

type RadiusPresetId = "0" | "0.375rem" | "0.5rem" | "0.75rem";

type RadiusPreset = {
  id: RadiusPresetId;
  label: string;
  control: string;
  card: string;
};

const STORAGE_KEY = "lopes-docs-theme-customizer";
const DEFAULT_COLOR: ColorPresetId = "indigo";
const DEFAULT_RADIUS: RadiusPresetId = "0.5rem";

const COLOR_PRESETS: ColorPreset[] = [
  {
    id: "indigo",
    label: "Indigo",
    light: {
      brand: "#4f46e5",
      brandForeground: "#ffffff",
      brandHover: "#4338ca",
      brandSoft: "#eef2ff",
      brandSoftForeground: "#4338ca",
      brandBorder: "#c7d2fe",
      ring: "#4f46e5",
    },
    dark: {
      brand: "#6366f1",
      brandForeground: "#ffffff",
      brandHover: "#4f46e5",
      brandSoft: "rgba(99, 102, 241, 0.16)",
      brandSoftForeground: "#a5b4fc",
      brandBorder: "rgba(129, 140, 248, 0.35)",
      ring: "#6366f1",
    },
  },
  {
    id: "zinc",
    label: "Zinc",
    light: {
      brand: "#18181b",
      brandForeground: "#ffffff",
      brandHover: "#27272a",
      brandSoft: "#f4f4f5",
      brandSoftForeground: "#18181b",
      brandBorder: "#d4d4d8",
      ring: "#18181b",
    },
    dark: {
      brand: "#fafafa",
      brandForeground: "#18181b",
      brandHover: "#e4e4e7",
      brandSoft: "rgba(250, 250, 250, 0.12)",
      brandSoftForeground: "#fafafa",
      brandBorder: "rgba(250, 250, 250, 0.25)",
      ring: "#fafafa",
    },
  },
  {
    id: "emerald",
    label: "Emerald",
    light: {
      brand: "#059669",
      brandForeground: "#ffffff",
      brandHover: "#047857",
      brandSoft: "#ecfdf5",
      brandSoftForeground: "#047857",
      brandBorder: "#a7f3d0",
      ring: "#059669",
    },
    dark: {
      brand: "#10b981",
      brandForeground: "#022c22",
      brandHover: "#34d399",
      brandSoft: "rgba(16, 185, 129, 0.16)",
      brandSoftForeground: "#6ee7b7",
      brandBorder: "rgba(52, 211, 153, 0.35)",
      ring: "#10b981",
    },
  },
  {
    id: "sky",
    label: "Sky",
    light: {
      brand: "#0284c7",
      brandForeground: "#ffffff",
      brandHover: "#0369a1",
      brandSoft: "#f0f9ff",
      brandSoftForeground: "#0369a1",
      brandBorder: "#bae6fd",
      ring: "#0284c7",
    },
    dark: {
      brand: "#38bdf8",
      brandForeground: "#082f49",
      brandHover: "#7dd3fc",
      brandSoft: "rgba(56, 189, 248, 0.16)",
      brandSoftForeground: "#7dd3fc",
      brandBorder: "rgba(56, 189, 248, 0.35)",
      ring: "#38bdf8",
    },
  },
  {
    id: "rose",
    label: "Rose",
    light: {
      brand: "#e11d48",
      brandForeground: "#ffffff",
      brandHover: "#be123c",
      brandSoft: "#fff1f2",
      brandSoftForeground: "#be123c",
      brandBorder: "#fecdd3",
      ring: "#e11d48",
    },
    dark: {
      brand: "#fb7185",
      brandForeground: "#4c0519",
      brandHover: "#fda4af",
      brandSoft: "rgba(251, 113, 133, 0.16)",
      brandSoftForeground: "#fda4af",
      brandBorder: "rgba(251, 113, 133, 0.35)",
      ring: "#fb7185",
    },
  },
  {
    id: "amber",
    label: "Amber",
    light: {
      brand: "#d97706",
      brandForeground: "#ffffff",
      brandHover: "#b45309",
      brandSoft: "#fffbeb",
      brandSoftForeground: "#b45309",
      brandBorder: "#fde68a",
      ring: "#d97706",
    },
    dark: {
      brand: "#f59e0b",
      brandForeground: "#1e1e1e",
      brandHover: "#fbbf24",
      brandSoft: "rgba(245, 158, 11, 0.16)",
      brandSoftForeground: "#fcd34d",
      brandBorder: "rgba(251, 191, 36, 0.35)",
      ring: "#f59e0b",
    },
  },
];

const RADIUS_PRESETS: RadiusPreset[] = [
  { id: "0", label: "Reto", control: "0px", card: "0px" },
  { id: "0.375rem", label: "Sutil", control: "0.375rem", card: "0.5rem" },
  { id: "0.5rem", label: "Padrão", control: "0.5rem", card: "0.875rem" },
  { id: "0.75rem", label: "Suave", control: "0.75rem", card: "1.125rem" },
];

const COLOR_CSS_VARS = [
  "--brand",
  "--brand-foreground",
  "--brand-hover",
  "--brand-soft",
  "--brand-soft-foreground",
  "--brand-border",
  "--ring",
] as const;

const RADIUS_CSS_VARS = ["--radius-control", "--radius-card"] as const;

type PersistedState = {
  color: ColorPresetId;
  radius: RadiusPresetId;
};

function isColorPresetId(value: unknown): value is ColorPresetId {
  return COLOR_PRESETS.some((p) => p.id === value);
}

function isRadiusPresetId(value: unknown): value is RadiusPresetId {
  return RADIUS_PRESETS.some((p) => p.id === value);
}

function readPersistedState(): PersistedState {
  if (typeof window === "undefined") {
    return { color: DEFAULT_COLOR, radius: DEFAULT_RADIUS };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { color: DEFAULT_COLOR, radius: DEFAULT_RADIUS };
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return { color: DEFAULT_COLOR, radius: DEFAULT_RADIUS };
    }
    const record = parsed as Record<string, unknown>;
    return {
      color: isColorPresetId(record.color) ? record.color : DEFAULT_COLOR,
      radius: isRadiusPresetId(record.radius) ? record.radius : DEFAULT_RADIUS,
    };
  } catch {
    return { color: DEFAULT_COLOR, radius: DEFAULT_RADIUS };
  }
}

function applyThemeOverrides(colorId: ColorPresetId, radiusId: RadiusPresetId, isDark: boolean) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  if (colorId === DEFAULT_COLOR) {
    for (const cssVar of COLOR_CSS_VARS) {
      root.style.removeProperty(cssVar);
    }
  } else {
    const preset = COLOR_PRESETS.find((p) => p.id === colorId) ?? COLOR_PRESETS[0];
    const tokens = isDark ? preset.dark : preset.light;
    root.style.setProperty("--brand", tokens.brand);
    root.style.setProperty("--brand-foreground", tokens.brandForeground);
    root.style.setProperty("--brand-hover", tokens.brandHover);
    root.style.setProperty("--brand-soft", tokens.brandSoft);
    root.style.setProperty("--brand-soft-foreground", tokens.brandSoftForeground);
    root.style.setProperty("--brand-border", tokens.brandBorder);
    root.style.setProperty("--ring", tokens.ring);
  }

  if (radiusId === DEFAULT_RADIUS) {
    for (const cssVar of RADIUS_CSS_VARS) {
      root.style.removeProperty(cssVar);
    }
  } else {
    const radiusPreset = RADIUS_PRESETS.find((r) => r.id === radiusId) ?? RADIUS_PRESETS[2];
    root.style.setProperty("--radius-control", radiusPreset.control);
    root.style.setProperty("--radius-card", radiusPreset.card);
  }
}

function buildCssSnippet(colorId: ColorPresetId, radiusId: RadiusPresetId): string {
  const color = COLOR_PRESETS.find((p) => p.id === colorId) ?? COLOR_PRESETS[0];
  const radius = RADIUS_PRESETS.find((r) => r.id === radiusId) ?? RADIUS_PRESETS[2];

  return `:root {
  --brand: ${color.light.brand};
  --brand-foreground: ${color.light.brandForeground};
  --brand-hover: ${color.light.brandHover};
  --brand-soft: ${color.light.brandSoft};
  --brand-soft-foreground: ${color.light.brandSoftForeground};
  --brand-border: ${color.light.brandBorder};
  --ring: ${color.light.ring};
  --radius-control: ${radius.control};
  --radius-card: ${radius.card};
}

.dark {
  --brand: ${color.dark.brand};
  --brand-foreground: ${color.dark.brandForeground};
  --brand-hover: ${color.dark.brandHover};
  --brand-soft: ${color.dark.brandSoft};
  --brand-soft-foreground: ${color.dark.brandSoftForeground};
  --brand-border: ${color.dark.brandBorder};
  --ring: ${color.dark.ring};
}`;
}

const THEME_CUSTOMIZER_EVENT = "lopes:theme-customizer";
const SERVER_SNAPSHOT = JSON.stringify({ color: DEFAULT_COLOR, radius: DEFAULT_RADIUS });

function subscribeCustomizer(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(THEME_CUSTOMIZER_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(THEME_CUSTOMIZER_EVENT, cb);
  };
}

function getCustomizerSnapshot(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? SERVER_SNAPSHOT;
  } catch {
    return SERVER_SNAPSHOT;
  }
}

function writePersistedState(color: ColorPresetId, radius: RadiusPresetId) {
  try {
    if (color === DEFAULT_COLOR && radius === DEFAULT_RADIUS) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ color, radius }));
    }
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new Event(THEME_CUSTOMIZER_EVENT));
}

export default function ThemeCustomizer() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const rawSnapshot = useSyncExternalStore(
    subscribeCustomizer,
    getCustomizerSnapshot,
    () => SERVER_SNAPSHOT,
  );
  const { color: colorId, radius: radiusId } = (() => {
    try {
      const parsed = JSON.parse(rawSnapshot) as { color?: string; radius?: string };
      const color = COLOR_PRESETS.some((p) => p.id === parsed.color)
        ? (parsed.color as ColorPresetId)
        : DEFAULT_COLOR;
      const radius = RADIUS_PRESETS.some((p) => p.id === parsed.radius)
        ? (parsed.radius as RadiusPresetId)
        : DEFAULT_RADIUS;
      return { color, radius };
    } catch {
      return readPersistedState();
    }
  })();

  const setColorId = useCallback(
    (nextColor: ColorPresetId) => {
      writePersistedState(nextColor, radiusId);
    },
    [radiusId],
  );

  const setRadiusId = useCallback(
    (nextRadius: RadiusPresetId) => {
      writePersistedState(colorId, nextRadius);
    },
    [colorId],
  );

  // Apply DOM CSS variable overrides whenever selection or light/dark mode changes
  useEffect(() => {
    applyThemeOverrides(colorId, radiusId, isDark);
  }, [colorId, radiusId, isDark]);

  const isCustomized = colorId !== DEFAULT_COLOR || radiusId !== DEFAULT_RADIUS;

  const handleReset = useCallback(() => {
    writePersistedState(DEFAULT_COLOR, DEFAULT_RADIUS);
  }, []);

  const handleCopyCss = useCallback(async () => {
    const css = buildCssSnippet(colorId, radiusId);
    try {
      await navigator.clipboard.writeText(css);
      toast.success("CSS do tema copiado!");
    } catch {
      toast.error("Não foi possível copiar o CSS.");
    }
  }, [colorId, radiusId]);

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label="Personalizar tema"
          title="Personalizar tema"
          className="relative inline-flex size-10 sm:size-8 cursor-pointer items-center justify-center rounded-md bg-transparent text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <Palette className="size-4" aria-hidden="true" />
          {isCustomized && (
            <span
              aria-hidden="true"
              className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-brand"
            />
          )}
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-[60] w-72 rounded-[var(--radius-card)] border border-border bg-surface p-4 text-surface-foreground shadow-[var(--shadow-floating)] outline-none animate-in fade-in-0 zoom-in-95 animate-duration-150"
        >
          <div className="mb-3.5">
            <h3 className="text-sm font-semibold tracking-tight text-foreground">Personalizar tema</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Ajuste a cor de destaque e o raio de borda em tempo real.
            </p>
          </div>

          {/* Cor de destaque */}
          <div className="mb-4">
            <span className="mb-2 block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Cor de destaque
            </span>
            <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Cor de destaque">
              {COLOR_PRESETS.map((preset) => {
                const active = colorId === preset.id;
                const swatch = isDark ? preset.dark.brand : preset.light.brand;
                const checkColor = isDark ? preset.dark.brandForeground : preset.light.brandForeground;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setColorId(preset.id)}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-[var(--radius-control)] border px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                      active
                        ? "border-brand bg-brand-soft text-brand-soft-foreground"
                        : "border-border bg-background text-foreground hover:bg-muted",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-3.5 shrink-0 items-center justify-center rounded-full border border-black/10 dark:border-white/15"
                      style={{ backgroundColor: swatch }}
                    >
                      {active && <Check className="size-2.5" style={{ color: checkColor }} strokeWidth={3} />}
                    </span>
                    <span className="truncate">{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Raio de borda */}
          <div className="mb-4">
            <span className="mb-2 block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Raio de borda
            </span>
            <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Raio de borda">
              {RADIUS_PRESETS.map((preset) => {
                const active = radiusId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setRadiusId(preset.id)}
                    className={cn(
                      "cursor-pointer rounded-[var(--radius-control)] border px-2 py-1.5 text-center text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                      active
                        ? "border-brand bg-brand-soft text-brand-soft-foreground"
                        : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rodapé */}
          <div className="flex items-center gap-2 border-t border-border pt-3">
            <button
              type="button"
              onClick={handleReset}
              disabled={!isCustomized}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Resetar
            </button>
            <button
              type="button"
              onClick={handleCopyCss}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-control)] bg-brand px-2.5 py-1.5 text-xs font-medium text-brand-foreground transition-colors hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <Copy className="size-3.5" aria-hidden="true" />
              Copiar CSS
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
