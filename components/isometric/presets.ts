/**
 * Biblioteca de objetos isométricos prontos (Prefabs / Presets) para `lopes-ui/isometric`.
 * Cada preset retorna `{ parts, pose, partIds }` para compor cenas em segundos.
 */
import { BOUNCY, BZ, sinkTo, type Group, type PartDef, type PartTone } from "./scene";

export interface PresetBaseOptions {
  /** Prefixo único dos IDs das peças na cena */
  id: string;
  /** Posição X base na bancada */
  x?: number;
  /** Posição Y base na bancada */
  y?: number;
  /** Altura Z base (default: BZ) */
  z?: number;
  /** Cor/material principal de destaque (default: "brand") */
  tone?: PartTone;
  /** Rótulo 3D impresso no topo do objeto */
  label?: string;
  /** Rótulo acessível para interação via teclado/leitor de tela */
  ariaLabel?: string;
}

export interface IsometricPreset<TState = Record<string, never>> {
  id: string;
  parts: PartDef[];
  partIds: string[];
  pose: (state?: TState) => Group;
}

/** Junta `parts` de múltiplos presets em uma única lista pronta para `makeScene`. */
export function combinePresets(...presets: Array<{ parts: PartDef[] }>): PartDef[] {
  return presets.flatMap((p) => p.parts);
}

/* ── 1. Terminal PDV / Console ────────────────────────────────────────────── */

export function createTerminalPreset(
  opts: PresetBaseOptions,
): IsometricPreset<{ typed?: boolean; delay?: number }> {
  const { id, x = 150, y = 36, z = BZ, tone = "brand", label, ariaLabel = "Terminal PDV" } = opts;
  const lineWidths = [44, 30, 50, 26];

  const parts: PartDef[] = [
    { id: `${id}-body`, kind: "slab", tone: "ink", r: 8, bevel: 1.4, ariaLabel, tooltip: `${ariaLabel} · online`, enter: () => ({ h: 0 }) },
    { id: `${id}-screen`, kind: "slab", tone: "screen", r: 3.5, steps: 4, bevel: 0.4, enter: sinkTo(z) },
    {
      id: `${id}-hdr`,
      kind: "slab",
      tone,
      r: 1.5,
      steps: 3,
      label: label ?? "PDV",
      labelSize: 7.5,
      enter: () => ({ w: 0 }),
    },
    { id: `${id}-slot`, kind: "slab", tone: "mid", r: 2.5, steps: 3, bevel: 0.6, enter: sinkTo(z) },
    {
      id: `${id}-card`,
      kind: "slab",
      tone,
      r: 2,
      steps: 3,
      bevel: 0.7,
      hatch: true,
      ariaLabel,
      enter: (p) => ({ z: p.z + 44 }),
    },
    { id: `${id}-led`, kind: "cyl", tone: "ok", steps: 20, glow: true, pulse: true, enter: sinkTo(z) },
    ...lineWidths.map(
      (_, k): PartDef => ({
        id: `${id}-ln${k}`,
        kind: "slab",
        tone: k === 3 ? "ok" : k % 2 ? "mid" : "base",
        r: 1,
        steps: 2,
        enter: () => ({ w: 0 }),
      }),
    ),
    { id: `${id}-cursor`, kind: "slab", tone: "ok", r: 0.6, steps: 2, blink: true, enter: () => ({ w: 0 }) },
  ];

  return {
    id,
    parts,
    partIds: parts.map((p) => p.id),
    pose: ({ typed = true, delay = 0 } = {}) => {
      const g: Group = {
        [`${id}-body`]: { x, y, w: 120, d: 94, z, h: 20, delay },
        [`${id}-screen`]: { x: x + 10, y: y + 10, w: 74, d: 74, z: z + 20, h: 1.4, delay: delay + 60 },
        [`${id}-hdr`]: { x: x + 16, y: y + 15, w: 62, d: 13, z: z + 21.4, h: 0.9, delay: delay + 110 },
        [`${id}-slot`]: { x: x + 92, y: y + 14, w: 20, d: 48, z: z + 20, h: 3.2, delay: delay + 70 },
        [`${id}-card`]: { x: x + 96, y: y + 22, w: 12, d: 30, z: z + 23.2, h: 18, delay: delay + (typed ? 0 : 220) },
        [`${id}-led`]: { x: x + 98, y: y + 72, w: 8, d: 8, z: z + 20, h: 2.4, g: 1, delay: delay + 180 },
      };
      lineWidths.forEach((w, k) => {
        g[`${id}-ln${k}`] = {
          x: x + 17,
          y: y + 35 + k * 11,
          w,
          d: 4.5,
          z: z + 21.4,
          h: 0.9,
          delay: delay + (typed ? 0 : 340 + k * 85),
        };
      });
      g[`${id}-cursor`] = {
        x: x + 17 + lineWidths[3]! + 4,
        y: y + 35 + 3 * 11,
        w: 3.5,
        d: 4.5,
        z: z + 21.4,
        h: 0.9,
        delay: delay + (typed ? 0 : 720),
      };
      return g;
    },
  };
}

/* ── 2. Servidor / Rack Modular (Cloud / SEFAZ) ───────────────────────────── */

export function createServerRackPreset(
  opts: PresetBaseOptions,
): IsometricPreset<{ active?: boolean; delay?: number }> {
  const { id, x = 30, y = 32, z = BZ, tone = "mid", label = "SRV", ariaLabel = "Servidor" } = opts;

  const parts: PartDef[] = [
    { id: `${id}-chassis`, kind: "slab", tone: "ink", r: 6, bevel: 1, ariaLabel, enter: () => ({ h: 0 }) },
    { id: `${id}-blade1`, kind: "slab", tone: "base", r: 5, bevel: 0.9, ariaLabel, enter: (p) => ({ z: p.z + 24 }) },
    {
      id: `${id}-blade2`,
      kind: "slab",
      tone,
      r: 5,
      bevel: 1.1,
      label,
      labelSize: 9.5,
      ariaLabel,
      tooltip: `${ariaLabel} (${label}) · 3 blades`,
      enter: (p) => ({ z: p.z + 32 }),
    },
    {
      id: `${id}-vent`,
      kind: "slab",
      tone: "screen",
      r: 1.5,
      steps: 3,
      dots: { cols: 4, rows: 1, gap: 11, glow: true },
      enter: sinkTo(z),
    },
    ...[0, 1].map(
      (k): PartDef => ({
        id: `${id}-lamp${k}`,
        kind: "cyl",
        tone: "ok",
        steps: 24,
        bevel: 0.5,
        knurl: 14,
        glow: true,
        pulse: true,
        ariaLabel,
        enter: sinkTo(z),
      }),
    ),
  ];

  return {
    id,
    parts,
    partIds: parts.map((p) => p.id),
    pose: ({ active = true, delay = 0 } = {}) => ({
      [`${id}-chassis`]: { x, y, w: 80, d: 80, z, h: 16, delay },
      [`${id}-blade1`]: { x: x + 1, y: y + 1, w: 78, d: 78, z: z + 18, h: 16, delay: delay + 70 },
      [`${id}-blade2`]: { x: x + 1, y: y + 1, w: 78, d: 78, z: z + 36, h: 16, delay: delay + 140 },
      [`${id}-vent`]: { x: x + 14, y: y + 58, w: 52, d: 12, z: z + 52, h: 1.4, delay: delay + 210 },
      [`${id}-lamp0`]: { x: x + 14, y: y + 12, w: 13, d: 13, z: z + 52, h: 4.5, g: active ? 1 : 0, delays: { g: delay + 320 } },
      [`${id}-lamp1`]: { x: x + 53, y: y + 12, w: 13, d: 13, z: z + 52, h: 4.5, g: active ? 1 : 0, delays: { g: delay + 460 } },
    }),
  };
}

/* ── 3. Palete de Estoque / Expedição (Kardex / CD) ───────────────────────── */

export function createPalletBoxesPreset(
  opts: PresetBaseOptions,
): IsometricPreset<{ dispatched?: boolean; delay?: number }> {
  const { id, x = 24, y = 26, z = BZ, tone = "brand", label = "CD", ariaLabel = "Palete de Estoque" } = opts;

  const boxes = [
    { k: 0, ox: 8, oy: 8, oz: 10, h: 20, t: "base" as PartTone },
    { k: 1, ox: 44, oy: 8, oz: 10, h: 20, t: "mid" as PartTone },
    { k: 2, ox: 8, oy: 44, oz: 10, h: 20, t: "mid" as PartTone },
    { k: 3, ox: 44, oy: 44, oz: 10, h: 20, t: "base" as PartTone },
    { k: 4, ox: 8, oy: 8, oz: 31, h: 18, t: "warn" as PartTone },
    { k: 5, ox: 44, oy: 44, oz: 31, h: 18, t: tone },
  ];

  const parts: PartDef[] = [
    { id: `${id}-slat0`, kind: "slab", tone: "ink", r: 1.5, bevel: 0.4, enter: () => ({ h: 0 }) },
    { id: `${id}-slat1`, kind: "slab", tone: "ink", r: 1.5, bevel: 0.4, enter: () => ({ h: 0 }) },
    { id: `${id}-pallet`, kind: "slab", tone: "mid", r: 4, bevel: 0.9, ariaLabel, enter: () => ({ h: 0 }) },
    ...boxes.map(
      (b): PartDef => ({
        id: `${id}-box${b.k}`,
        kind: "slab",
        tone: b.t,
        r: 2.5,
        steps: 4,
        bevel: 0.7,
        hatch: b.k === 5,
        float: b.k === 5 ? 1.8 : undefined,
        label: b.k === 5 ? label : undefined,
        labelSize: 8.5,
        ariaLabel,
        tooltip: b.k === 5 ? `${ariaLabel} · volume reservado` : undefined,
        enter: (p) => ({ z: p.z + 34 }),
      }),
    ),
  ];

  return {
    id,
    parts,
    partIds: parts.map((p) => p.id),
    pose: ({ dispatched = true, delay = 0 } = {}) => {
      const g: Group = {
        [`${id}-slat0`]: { x: x + 8, y: y + 6, w: 12, d: 70, z, h: 4, delay },
        [`${id}-slat1`]: { x: x + 62, y: y + 6, w: 12, d: 70, z, h: 4, delay },
        [`${id}-pallet`]: { x, y, w: 82, d: 82, z: z + 4, h: 6, delay: delay + 30 },
      };
      boxes.forEach((b, idx) => {
        g[`${id}-box${b.k}`] = {
          x: x + b.ox,
          y: y + b.oy,
          w: 30,
          d: 30,
          z: z + b.oz + (b.k === 5 && dispatched ? 18 : 0),
          h: b.h,
          delay: delay + (b.k === 5 && dispatched ? 340 : 60 + idx * 45),
        };
      });
      return g;
    },
  };
}

/* ── 4. Banco de Dados 3D (3 discos + anéis separadores) ──────────────────── */

export function createDatabasePreset(
  opts: PresetBaseOptions,
): IsometricPreset<{ active?: boolean; delay?: number }> {
  const { id, x = 44, y = 44, z = BZ, tone = "brand", label = "DB", ariaLabel = "Banco de Dados" } = opts;

  const parts: PartDef[] = [
    { id: `${id}-disk0`, kind: "cyl", tone: "mid", steps: 36, bevel: 0.8, knurl: 24, ariaLabel, enter: (p) => ({ z: p.z + 36 }) },
    { id: `${id}-ring0`, kind: "cyl", tone: "ink", steps: 32, enter: sinkTo(z) },
    { id: `${id}-disk1`, kind: "cyl", tone: "base", steps: 36, bevel: 0.8, knurl: 24, hatch: true, ariaLabel, enter: (p) => ({ z: p.z + 42 }) },
    { id: `${id}-ring1`, kind: "cyl", tone: "ink", steps: 32, enter: sinkTo(z) },
    {
      id: `${id}-disk2`,
      kind: "cyl",
      tone,
      steps: 36,
      bevel: 0.9,
      knurl: 24,
      label,
      labelSize: 10.5,
      ariaLabel,
      enter: (p) => ({ z: p.z + 48 }),
    },
    { id: `${id}-led`, kind: "cyl", tone: "ok", steps: 20, bevel: 0.3, glow: true, pulse: true, enter: sinkTo(z) },
  ];

  return {
    id,
    parts,
    partIds: parts.map((p) => p.id),
    pose: ({ active = true, delay = 0 } = {}) => ({
      [`${id}-disk0`]: { x, y, w: 64, d: 64, z, h: 13, delay },
      [`${id}-ring0`]: { x: x + 4, y: y + 4, w: 56, d: 56, z: z + 13, h: 3.5, delay: delay + 60 },
      [`${id}-disk1`]: { x, y, w: 64, d: 64, z: z + 16.5, h: 13, delay: delay + 110 },
      [`${id}-ring1`]: { x: x + 4, y: y + 4, w: 56, d: 56, z: z + 29.5, h: 3.5, delay: delay + 160 },
      [`${id}-disk2`]: { x, y, w: 64, d: 64, z: z + 33, h: 13, delay: delay + 210 },
      [`${id}-led`]: { x: x + 46, y: y + 46, w: 10, d: 10, z: z + 46, h: 3.2, g: active ? 1 : 0, delay: delay + 310 },
    }),
  };
}

/* ── 5. Pilha de Moedas / Financeiro ──────────────────────────────────────── */

export function createCoinStackPreset(
  opts: PresetBaseOptions & { count?: number },
): IsometricPreset<{ count?: number; delay?: number }> {
  const {
    id,
    x = 46,
    y = 46,
    z = BZ,
    tone = "brand",
    label = "R$",
    ariaLabel = "Pilha Financeira",
    count: maxCount = 5,
  } = opts;

  const parts: PartDef[] = Array.from({ length: maxCount }, (_, k) => ({
    id: `${id}-coin${k}`,
    kind: "cyl",
    tone: k === maxCount - 1 ? "ok" : k % 2 === 1 ? "mid" : tone,
    steps: 40,
    bevel: 0.9,
    knurl: 28,
    hatch: k % 2 === 0 && k < maxCount - 1,
    label: k === maxCount - 1 ? label : undefined,
    labelSize: 11.5,
    ariaLabel,
    spring: BOUNCY,
    enter: (p) => ({ z: p.z + 76 }),
  }));

  return {
    id,
    parts,
    partIds: parts.map((p) => p.id),
    pose: ({ count = maxCount, delay = 0 } = {}) => {
      const g: Group = {};
      const n = Math.max(0, Math.min(maxCount, count));
      for (let k = 0; k < n; k++) {
        g[`${id}-coin${k}`] = {
          x,
          y,
          w: 52,
          d: 52,
          z: z + k * 7.5,
          h: 6.5,
          delay: delay + 70 + k * 95,
        };
      }
      return g;
    },
  };
}

/* ── 6. Placa / Certificado / DRE ─────────────────────────────────────────── */

export function createCertificatePreset(
  opts: PresetBaseOptions,
): IsometricPreset<{ sealed?: boolean; delay?: number }> {
  const { id, x = 160, y = 66, z = BZ, tone = "brand", ariaLabel = "Certificado / DRE" } = opts;

  const parts: PartDef[] = [
    { id: `${id}-stand`, kind: "slab", tone: "base", r: 5, bevel: 1, ariaLabel, enter: () => ({ h: 0 }) },
    {
      id: `${id}-plate`,
      kind: "slab",
      tone,
      r: 2,
      steps: 4,
      bevel: 0.7,
      hatch: true,
      ariaLabel,
      enter: (p) => ({ h: 0, z: p.z }),
    },
    { id: `${id}-cap`, kind: "slab", tone: "ink", r: 1.5, steps: 3, bevel: 0.5, enter: (p) => ({ z: p.z + 24 }) },
    {
      id: `${id}-seal`,
      kind: "cyl",
      tone: "ok",
      steps: 28,
      bevel: 0.6,
      knurl: 18,
      glow: true,
      spring: BOUNCY,
      ariaLabel,
      enter: (p) => ({ z: p.z + 44 }),
    },
  ];

  return {
    id,
    parts,
    partIds: parts.map((p) => p.id),
    pose: ({ sealed = true, delay = 0 } = {}) => {
      const g: Group = {
        [`${id}-stand`]: { x, y, w: 106, d: 44, z, h: 8, delay },
        [`${id}-plate`]: { x: x + 12, y: y + 10, w: 82, d: 6, z: z + 8, h: 60, delay: delay + 120 },
        [`${id}-cap`]: { x: x + 12, y: y + 10, w: 82, d: 6, z: z + 68, h: 5, delay: delay + 210 },
      };
      if (sealed) {
        g[`${id}-seal`] = { x: x + 76, y: y + 21, w: 17, d: 17, z: z + 8, h: 5, g: 0.5, delay: delay + 420 };
      }
      return g;
    },
  };
}

/* ── 7. Maquininha PIX / Cartão ───────────────────────────────────────────── */

export function createCardReaderPreset(
  opts: PresetBaseOptions,
): IsometricPreset<{ approved?: boolean; delay?: number }> {
  const { id, x = 90, y = 46, z = BZ, tone = "brand", label = "PIX", ariaLabel = "Terminal de Pagamento" } = opts;

  const parts: PartDef[] = [
    { id: `${id}-body`, kind: "slab", tone: "ink", r: 7, bevel: 1.2, ariaLabel, enter: () => ({ h: 0 }) },
    { id: `${id}-screen`, kind: "slab", tone: "screen", r: 3, steps: 4, label, labelSize: 9.5, enter: sinkTo(z) },
    {
      id: `${id}-keypad`,
      kind: "slab",
      tone: "mid",
      r: 2.5,
      steps: 3,
      bevel: 0.5,
      dots: { cols: 3, rows: 3, gap: 10 },
      enter: sinkTo(z),
    },
    {
      id: `${id}-chip`,
      kind: "slab",
      tone,
      r: 2,
      steps: 3,
      bevel: 0.6,
      hatch: true,
      enter: (p) => ({ y: p.y - 24 }),
    },
    { id: `${id}-led`, kind: "cyl", tone: "ok", steps: 20, glow: true, pulse: true, enter: sinkTo(z) },
  ];

  return {
    id,
    parts,
    partIds: parts.map((p) => p.id),
    pose: ({ approved = true, delay = 0 } = {}) => ({
      [`${id}-body`]: { x, y, w: 64, d: 98, z, h: 15, delay },
      [`${id}-screen`]: { x: x + 8, y: y + 11, w: 48, d: 31, z: z + 15, h: 1.4, delay: delay + 80 },
      [`${id}-keypad`]: { x: x + 8, y: y + 48, w: 48, d: 40, z: z + 15, h: 2, delay: delay + 140 },
      [`${id}-chip`]: { x: x + 14, y: y - 16, w: 36, d: 20, z: z + 6, h: 2.4, delay: delay + 240 },
      [`${id}-led`]: { x: x + 48, y: y + 4, w: 7, d: 7, z: z + 15, h: 2.2, g: approved ? 1 : 0, delay: delay + 340 },
    }),
  };
}

/* ── 8. Caminhão de Entrega / Logística ───────────────────────────────────── */

export function createTruckPreset(
  opts: PresetBaseOptions,
): IsometricPreset<{ moving?: boolean; delay?: number }> {
  const { id, x = 66, y = 64, z = BZ, tone = "brand", label = "ROTA", ariaLabel = "Caminhão de Entrega" } = opts;

  const parts: PartDef[] = [
    ...[0, 1, 2, 3].map(
      (k): PartDef => ({
        id: `${id}-wheel${k}`,
        kind: "cyl",
        tone: "ink",
        steps: 22,
        knurl: 12,
        enter: sinkTo(z),
      }),
    ),
    { id: `${id}-chassis`, kind: "slab", tone: "ink", r: 3.5, bevel: 0.7, ariaLabel, enter: () => ({ h: 0 }) },
    {
      id: `${id}-cargo`,
      kind: "slab",
      tone,
      r: 3.5,
      steps: 4,
      bevel: 1,
      hatch: true,
      sideLabel: label,
      sideLabelFace: "left",
      sideLabelSize: 10.5,
      ariaLabel,
      tooltip: `${ariaLabel} · frota ${label}`,
      enter: (p) => ({ z: p.z + 26 }),
    },
    { id: `${id}-cab`, kind: "slab", tone: "base", r: 4.5, steps: 4, bevel: 0.9, ariaLabel, enter: () => ({ h: 0 }) },
    { id: `${id}-windshield`, kind: "slab", tone: "screen", r: 1.5, steps: 3, enter: sinkTo(z) },
    { id: `${id}-bumper`, kind: "slab", tone: "mid", r: 1.5, steps: 3, bevel: 0.4, enter: sinkTo(z) },
    { id: `${id}-beacon`, kind: "cyl", tone: "ok", steps: 20, glow: true, pulse: true, enter: sinkTo(z) },
  ];

  return {
    id,
    parts,
    partIds: parts.map((p) => p.id),
    pose: ({ moving = false, delay = 0 } = {}) => {
      const dx = moving ? 22 : 0;
      return {
        [`${id}-wheel0`]: { x: x + dx + 18, y: y + 2, w: 15, d: 15, z, h: 6.5, delay },
        [`${id}-wheel1`]: { x: x + dx + 106, y: y + 2, w: 15, d: 15, z, h: 6.5, delay },
        [`${id}-wheel2`]: { x: x + dx + 18, y: y + 37, w: 15, d: 15, z, h: 6.5, delay },
        [`${id}-wheel3`]: { x: x + dx + 106, y: y + 37, w: 15, d: 15, z, h: 6.5, delay },
        [`${id}-chassis`]: { x: x + dx, y, w: 140, d: 54, z: z + 6.5, h: 5.5, delay: delay + 30 },
        [`${id}-cargo`]: { x: x + dx, y: y + 2, w: 92, d: 50, z: z + 12, h: 42, delay: delay + 90 },
        [`${id}-cab`]: { x: x + dx + 96, y: y + 4, w: 40, d: 46, z: z + 12, h: 32, delay: delay + 140 },
        [`${id}-windshield`]: { x: x + dx + 136, y: y + 9, w: 3.5, d: 36, z: z + 26, h: 13, delay: delay + 200 },
        [`${id}-bumper`]: { x: x + dx + 136, y: y + 4, w: 4, d: 46, z: z + 12, h: 5, delay: delay + 200 },
        [`${id}-beacon`]: { x: x + dx + 111, y: y + 22, w: 10, d: 10, z: z + 44, h: 4.5, g: 1, delay: delay + 300 },
      };
    },
  };
}

/* ── 9. Monitor / Dashboard 3D (gráfico de barras animadas) ───────────────── */

export function createMonitorPreset(
  opts: PresetBaseOptions,
): IsometricPreset<{ live?: boolean; delay?: number }> {
  const { id, x = 94, y = 76, z = BZ, tone = "brand", label = "BI", ariaLabel = "Dashboard 3D" } = opts;

  const barTones: PartTone[] = ["mid", "mid", tone, "ok"];

  const parts: PartDef[] = [
    { id: `${id}-stand`, kind: "slab", tone: "ink", r: 5, bevel: 1, ariaLabel, tooltip: `${ariaLabel} · painel executivo`, enter: () => ({ h: 0 }) },
    { id: `${id}-frame`, kind: "slab", tone: "ink", r: 4, steps: 4, bevel: 1, ariaLabel, enter: () => ({ h: 0 }) },
    {
      id: `${id}-screen`,
      kind: "slab",
      tone: "screen",
      r: 1.5,
      steps: 3,
      sideLabel: label,
      sideLabelFace: "left",
      sideLabelSize: 10,
      enter: () => ({ h: 0 }),
    },
    ...barTones.map(
      (bt, k): PartDef => ({
        id: `${id}-bar${k}`,
        kind: "slab",
        tone: bt,
        r: 2,
        steps: 3,
        bevel: 0.6,
        hatch: k === 2,
        ariaLabel,
        tooltip: `${ariaLabel} · KPI ${k + 1}`,
        enter: () => ({ h: 0 }),
      }),
    ),
    { id: `${id}-led`, kind: "cyl", tone: "ok", steps: 20, glow: true, pulse: true, enter: sinkTo(z) },
  ];

  return {
    id,
    parts,
    partIds: parts.map((p) => p.id),
    pose: ({ live = true, delay = 0 } = {}) => {
      const heights = live ? [18, 30, 42, 52] : [14, 18, 24, 20];
      const g: Group = {
        [`${id}-stand`]: { x, y, w: 112, d: 52, z, h: 8, delay },
        [`${id}-frame`]: { x: x + 6, y: y + 6, w: 100, d: 10, z: z + 8, h: 60, delay: delay + 60 },
        [`${id}-screen`]: { x: x + 12, y: y + 16, w: 88, d: 2, z: z + 14, h: 48, delay: delay + 110 },
        [`${id}-led`]: { x: x + 96, y: y + 38, w: 7, d: 7, z: z + 8, h: 2.5, g: live ? 1 : 0.25, delay: delay + 260 },
      };
      heights.forEach((h, k) => {
        g[`${id}-bar${k}`] = {
          x: x + 16 + k * 21,
          y: y + 26,
          w: 15,
          d: 15,
          z: z + 8,
          h,
          delay: delay + 150 + k * 75,
        };
      });
      return g;
    },
  };
}

/* ── 10. Impressora Fiscal / Cupom Térmico ────────────────────────────────── */

export function createPrinterPreset(
  opts: PresetBaseOptions,
): IsometricPreset<{ printed?: boolean; delay?: number }> {
  const { id, x = 108, y = 66, z = BZ, tone = "brand", label = "NFC-e", ariaLabel = "Impressora Fiscal" } = opts;

  const parts: PartDef[] = [
    { id: `${id}-body`, kind: "slab", tone: "base", r: 6, bevel: 1.2, ariaLabel, tooltip: `${ariaLabel} · térmica 80mm`, enter: () => ({ h: 0 }) },
    {
      id: `${id}-hood`,
      kind: "slab",
      tone: "ink",
      r: 4,
      steps: 4,
      bevel: 0.8,
      label,
      labelSize: 8.5,
      ariaLabel,
      enter: (p) => ({ z: p.z + 18 }),
    },
    { id: `${id}-slot`, kind: "slab", tone: "screen", r: 1.5, steps: 3, enter: sinkTo(z) },
    {
      id: `${id}-receipt`,
      kind: "slab",
      tone: "base",
      r: 1,
      steps: 2,
      bevel: 0.3,
      sideLabel: "CUPOM",
      sideLabelFace: "left",
      sideLabelSize: 7.5,
      spring: BOUNCY,
      ariaLabel,
      tooltip: "Cupom fiscal emitido",
      enter: () => ({ h: 0 }),
    },
    { id: `${id}-accent`, kind: "slab", tone, r: 1.5, steps: 3, enter: sinkTo(z) },
    { id: `${id}-led`, kind: "cyl", tone: "ok", steps: 20, glow: true, pulse: true, enter: sinkTo(z) },
  ];

  return {
    id,
    parts,
    partIds: parts.map((p) => p.id),
    pose: ({ printed = true, delay = 0 } = {}) => ({
      [`${id}-body`]: { x, y, w: 84, d: 78, z, h: 28, delay },
      [`${id}-hood`]: { x: x + 6, y: y + 6, w: 72, d: 42, z: z + 28, h: 7, delay: delay + 70 },
      [`${id}-slot`]: { x: x + 14, y: y + 54, w: 56, d: 10, z: z + 28, h: 2, delay: delay + 110 },
      [`${id}-receipt`]: {
        x: x + 18,
        y: y + 56,
        w: 48,
        d: 3.5,
        z: z + 30,
        h: printed ? 34 : 6,
        delay: delay + 180,
      },
      [`${id}-accent`]: { x: x + 12, y: y + 68, w: 34, d: 5, z: z + 28, h: 2, delay: delay + 140 },
      [`${id}-led`]: { x: x + 66, y: y + 66, w: 8, d: 8, z: z + 28, h: 2.5, g: printed ? 1 : 0.3, delay: delay + 220 },
    }),
  };
}

/* ── 11. Módulo Segurança / RBAC (com material glass flutuante) ───────────── */

export function createShieldPreset(
  opts: PresetBaseOptions,
): IsometricPreset<{ protected?: boolean; delay?: number }> {
  const { id, x = 106, y = 61, z = BZ, tone = "brand", label = "RBAC", ariaLabel = "Segurança RBAC" } = opts;

  const parts: PartDef[] = [
    { id: `${id}-pedestal`, kind: "slab", tone: "ink", r: 10, bevel: 1.2, ariaLabel, enter: () => ({ h: 0 }) },
    { id: `${id}-collar`, kind: "slab", tone: "mid", r: 8, bevel: 0.8, ariaLabel, enter: () => ({ h: 0 }) },
    {
      id: `${id}-core`,
      kind: "cyl",
      tone,
      steps: 36,
      bevel: 0.9,
      knurl: 24,
      label,
      labelSize: 8.5,
      ariaLabel,
      tooltip: `${ariaLabel} · núcleo protegido`,
      enter: (p) => ({ z: p.z + 32 }),
    },
    {
      id: `${id}-dome`,
      kind: "slab",
      tone: "glass",
      r: 10,
      steps: 8,
      bevel: 1.2,
      float: 2.6,
      ariaLabel,
      tooltip: "Camada glass · políticas ativas",
      enter: (p) => ({ z: p.z + 44 }),
    },
    ...[0, 1].map(
      (k): PartDef => ({
        id: `${id}-led${k}`,
        kind: "cyl",
        tone: "ok",
        steps: 20,
        glow: true,
        pulse: true,
        enter: sinkTo(z),
      }),
    ),
  ];

  return {
    id,
    parts,
    partIds: parts.map((p) => p.id),
    pose: ({ protected: isProtected = true, delay = 0 } = {}) => {
      const g: Group = {
        [`${id}-pedestal`]: { x, y, w: 88, d: 88, z, h: 12, delay },
        [`${id}-collar`]: { x: x + 10, y: y + 10, w: 68, d: 68, z: z + 12, h: 6, delay: delay + 60 },
        [`${id}-core`]: { x: x + 24, y: y + 24, w: 40, d: 40, z: z + 18, h: 28, delay: delay + 120 },
        [`${id}-led0`]: { x: x + 12, y: y + 70, w: 8, d: 8, z: z + 12, h: 3, g: isProtected ? 1 : 0.2, delay: delay + 220 },
        [`${id}-led1`]: { x: x + 68, y: y + 70, w: 8, d: 8, z: z + 12, h: 3, g: isProtected ? 1 : 0.2, delay: delay + 280 },
      };
      if (isProtected) {
        g[`${id}-dome`] = { x: x + 12, y: y + 12, w: 64, d: 64, z: z + 52, h: 14, delay: delay + 200 };
      }
      return g;
    },
  };
}
