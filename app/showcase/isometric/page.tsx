"use client";

import React, { useMemo, useState } from "react";
import { DemoCard, HR, PropsTable } from "@/app/showcase/_shared";
import CodeBlock from "@/components/CodeBlock";
import {
  BOUNCY,
  BZ,
  IsometricBench,
  IsometricShowcase,
  SOFT,
  StaticSolid,
  boxCorners,
  coil,
  combinePresets,
  createCardReaderPreset,
  createCertificatePreset,
  createCoinStackPreset,
  createDatabasePreset,
  createMonitorPreset,
  createPalletBoxesPreset,
  createPrinterPreset,
  createServerRackPreset,
  createShieldPreset,
  createTerminalPreset,
  createTruckPreset,
  cylinder,
  dotGrid,
  iso,
  knurl,
  makeScene,
  ring,
  sinkTo,
  slabOf,
  type Group,
  type IsometricShowcaseStep,
  type PartDef,
  type PartTone,
  type Projection,
} from "@/components/isometric";

/* ═══════════════════════════════════════════════════════════════════════════
   1. Cena do Demo 1 — IsometricShowcase (4 etapas clicáveis em bancada ampla)
   ═══════════════════════════════════════════════════════════════════════════ */

const DEMO_BENCH = { x: 0, y: 0, w: 380, d: 240, r: 10 };

const STEPS: readonly IsometricShowcaseStep[] = [
  {
    id: "pdv",
    tag: "Vendas",
    title: "Pedido registrado no PDV",
    caption: "Clique nas peças 3D ou nas etapas abaixo — as molas reajustam sem perder a velocidade atual.",
  },
  {
    id: "cd",
    tag: "Estoque",
    title: "Separação e expedição no CD",
    caption: "Palete com caixas semânticas (base, mid, brand, warn) demonstrando reserva e despacho em tempo real.",
  },
  {
    id: "fiscal",
    tag: "Fiscal",
    title: "Validação e autorização via cabo animado",
    caption: "Pacotes fluem pelo cabo isométrico até o servidor SEFAZ enquanto os indicadores acendem com glow.",
  },
  {
    id: "caixa",
    tag: "Financeiro",
    title: "Conciliação com física BOUNCY",
    caption: "Fichas caem com rigidez/amortecimento configuráveis e respeitam prefers-reduced-motion.",
  },
];

function createDemoScene() {
  const terminal = createTerminalPreset({ id: "pdv", x: 224, y: 74, label: "PDV" });
  const pallet = createPalletBoxesPreset({ id: "cd", x: 38, y: 66, label: "CD" });
  const sefaz = createServerRackPreset({ id: "sfz", x: 40, y: 66, label: "SEFAZ" });
  const coins = createCoinStackPreset({ id: "cx", x: 164, y: 94, count: 5, label: "R$" });

  const partToStep: Record<string, number> = {};
  terminal.partIds.forEach((id) => (partToStep[id] = 0));
  pallet.partIds.forEach((id) => (partToStep[id] = 1));
  sefaz.partIds.forEach((id) => (partToStep[id] = 2));
  coins.partIds.forEach((id) => (partToStep[id] = 3));

  const scene = makeScene({
    bench: DEMO_BENCH,
    height: 430,
    headroom: 82,
    parts: combinePresets(terminal, pallet, sefaz, coins),
    poses: [
      terminal.pose({ typed: false }),
      { ...terminal.pose({ typed: true }), ...pallet.pose({ dispatched: true }) },
      { ...terminal.pose({ typed: true }), ...sefaz.pose({ active: true }) },
      coins.pose({ count: 5 }),
    ],
    wires: [
      {
        id: "w-cd",
        points: [
          [224, 128, BZ + 0.6],
          [176, 128, BZ + 0.6],
          [176, 108, BZ + 0.6],
          [122, 108, BZ + 0.6],
        ],
        steps: [1],
        tone: "brand",
      },
      {
        id: "w-fiscal",
        points: [
          [224, 128, BZ + 0.6],
          [176, 128, BZ + 0.6],
          [176, 108, BZ + 0.6],
          [122, 108, BZ + 0.6],
        ],
        steps: [2],
        tone: "ok",
      },
    ],
    callouts: [
      { id: "c0", part: "pdv-card", text: "Pedido #4821", tone: "brand", steps: [0], stem: 28 },
      { id: "c1", part: "cd-box5", text: "Reserva CD Curitiba", tone: "warn", steps: [1], stem: 28 },
      { id: "c2", part: "sfz-lamp1", text: "NF-e autorizada", tone: "ok", steps: [2], stem: 30 },
      { id: "c3", part: "cx-coin4", text: "Caixa conciliado", tone: "ok", steps: [3], stem: 28 },
    ],
  });

  return { scene, partToStep };
}

/* ═══════════════════════════════════════════════════════════════════════════
   2. Galeria de Objetos Prontos (8 Presets de lopes-ui/isometric)
   ═══════════════════════════════════════════════════════════════════════════ */

type PresetId =
  | "terminal"
  | "server"
  | "pallet"
  | "database"
  | "coins"
  | "certificate"
  | "card-reader"
  | "truck"
  | "monitor"
  | "printer"
  | "shield";

const PRESET_CATALOG: ReadonlyArray<{
  id: PresetId;
  name: string;
  fn: string;
  actionLabel: [string, string];
  snippet: string;
}> = [
  {
    id: "terminal",
    name: "Terminal PDV",
    fn: "createTerminalPreset",
    actionLabel: ["Reproduzir digitação", "Estado completo"],
    snippet: `const pdv = createTerminalPreset({ id: "pdv", x: 90, y: 58, label: "PDV" });`,
  },
  {
    id: "server",
    name: "Servidor / SEFAZ",
    fn: "createServerRackPreset",
    actionLabel: ["Desligar status", "Ativar status"],
    snippet: `const srv = createServerRackPreset({ id: "srv", x: 110, y: 65, label: "SEFAZ" });`,
  },
  {
    id: "pallet",
    name: "Palete de Estoque",
    fn: "createPalletBoxesPreset",
    actionLabel: ["Pousar caixa", "Despachar caixa"],
    snippet: `const cd = createPalletBoxesPreset({ id: "cd", x: 109, y: 64, label: "CD" });`,
  },
  {
    id: "database",
    name: "Banco de Dados",
    fn: "createDatabasePreset",
    actionLabel: ["Modo standby", "Ativar gravação"],
    snippet: `const db = createDatabasePreset({ id: "db", x: 118, y: 73, label: "SQL" });`,
  },
  {
    id: "coins",
    name: "Pilha Financeira",
    fn: "createCoinStackPreset",
    actionLabel: ["Reduzir pilha (3)", "Empilhar tudo (5)"],
    snippet: `const cx = createCoinStackPreset({ id: "cx", x: 124, y: 79, count: 5, label: "R$" });`,
  },
  {
    id: "certificate",
    name: "Certificado / DRE",
    fn: "createCertificatePreset",
    actionLabel: ["Remover selo", "Aplicar selo"],
    snippet: `const dre = createCertificatePreset({ id: "dre", x: 97, y: 83 });`,
  },
  {
    id: "card-reader",
    name: "Maquininha PIX",
    fn: "createCardReaderPreset",
    actionLabel: ["Aguardando PIX", "Aprovar pagamento"],
    snippet: `const pix = createCardReaderPreset({ id: "pix", x: 118, y: 56, label: "PIX" });`,
  },
  {
    id: "truck",
    name: "Caminhão Logística",
    fn: "createTruckPreset",
    actionLabel: ["Avançar rota", "Estacionar"],
    snippet: `const rota = createTruckPreset({ id: "rota", x: 74, y: 78, label: "LOPES" });`,
  },
  {
    id: "monitor",
    name: "Dashboard 3D",
    fn: "createMonitorPreset",
    actionLabel: ["Simular queda", "Meta atingida"],
    snippet: `const bi = createMonitorPreset({ id: "bi", x: 94, y: 76, label: "BI" });`,
  },
  {
    id: "printer",
    name: "Impressora Fiscal",
    fn: "createPrinterPreset",
    actionLabel: ["Recolher cupom", "Emitir NFC-e"],
    snippet: `const ecf = createPrinterPreset({ id: "ecf", x: 108, y: 66, label: "NFC-e" });`,
  },
  {
    id: "shield",
    name: "Segurança RBAC",
    fn: "createShieldPreset",
    actionLabel: ["Desativar glass", "Ativar proteção"],
    snippet: `const sec = createShieldPreset({ id: "sec", x: 106, y: 61, label: "RBAC" });`,
  },
];

function createPresetsGalleryScene(altState: boolean) {
  const terminal = createTerminalPreset({ id: "p-term", x: 90, y: 58, label: "PDV" });
  const server = createServerRackPreset({ id: "p-srv", x: 110, y: 65, label: "SEFAZ" });
  const pallet = createPalletBoxesPreset({ id: "p-cd", x: 109, y: 64, label: "CD" });
  const db = createDatabasePreset({ id: "p-db", x: 118, y: 73, label: "SQL" });
  const coins = createCoinStackPreset({ id: "p-cx", x: 124, y: 79, count: 5, label: "R$" });
  const cert = createCertificatePreset({ id: "p-dre", x: 97, y: 83 });
  const reader = createCardReaderPreset({ id: "p-pix", x: 118, y: 56, label: "PIX" });
  const truck = createTruckPreset({ id: "p-trk", x: 74, y: 78, label: "LOPES" });
  const monitor = createMonitorPreset({ id: "p-bi", x: 94, y: 76, label: "BI" });
  const printer = createPrinterPreset({ id: "p-ecf", x: 108, y: 66, label: "NFC-e" });
  const shield = createShieldPreset({ id: "p-sec", x: 106, y: 61, label: "RBAC" });

  return makeScene({
    height: 410,
    headroom: 78,
    parts: combinePresets(terminal, server, pallet, db, coins, cert, reader, truck, monitor, printer, shield),
    poses: [
      terminal.pose({ typed: altState }),
      server.pose({ active: !altState }),
      pallet.pose({ dispatched: !altState }),
      db.pose({ active: !altState }),
      coins.pose({ count: altState ? 3 : 5 }),
      cert.pose({ sealed: !altState }),
      reader.pose({ approved: !altState }),
      truck.pose({ moving: altState }),
      monitor.pose({ live: !altState }),
      printer.pose({ printed: !altState }),
      shield.pose({ protected: !altState }),
    ],
    callouts: [
      { id: "pc0", part: "p-term-card", text: "createTerminalPreset()", tone: "brand", steps: [0], stem: 28 },
      { id: "pc1", part: "p-srv-lamp1", text: "createServerRackPreset()", tone: "ok", steps: [1], stem: 30 },
      { id: "pc2", part: "p-cd-box5", text: "createPalletBoxesPreset()", tone: "brand", steps: [2], stem: 28 },
      { id: "pc3", part: "p-db-disk2", text: "createDatabasePreset()", tone: "brand", steps: [3], stem: 30 },
      { id: "pc4", part: altState ? "p-cx-coin2" : "p-cx-coin4", text: "createCoinStackPreset()", tone: "ok", steps: [4], stem: 28 },
      { id: "pc5", part: "p-dre-cap", text: "createCertificatePreset()", tone: "brand", steps: [5], stem: 26 },
      { id: "pc6", part: "p-pix-screen", text: "createCardReaderPreset()", tone: "ok", steps: [6], stem: 30 },
      { id: "pc7", part: "p-trk-beacon", text: "createTruckPreset()", tone: "brand", steps: [7], stem: 28 },
      { id: "pc8", part: "p-bi-bar3", text: "createMonitorPreset()", tone: "ok", steps: [8], stem: 28 },
      { id: "pc9", part: "p-ecf-receipt", text: "createPrinterPreset()", tone: "brand", steps: [9], stem: 26 },
      { id: "pc10", part: altState ? "p-sec-core" : "p-sec-dome", text: "createShieldPreset()", tone: "brand", steps: [10], stem: 26 },
    ],
  });
}

/* ═══════════════════════════════════════════════════════════════════════════
   3. Cena do Demo 3 — Simulador Vivo (IsometricBench reativo a estado)
   ═══════════════════════════════════════════════════════════════════════════ */

const SIM_BENCH = { x: 0, y: 0, w: 360, d: 220, r: 10 };
const SIM_FIT = boxCorners(SIM_BENCH, BZ, BZ + 98);

function createLiveSimScene(opts: {
  stackCount: number;
  wireActive: boolean;
  lampsOn: boolean;
  bouncy: boolean;
}) {
  const spring = opts.bouncy ? BOUNCY : SOFT;
  const parts: PartDef[] = [
    { id: "origem", kind: "slab", tone: "ink", r: 7, bevel: 1.2, enter: () => ({ h: 0 }) },
    { id: "destino", kind: "slab", tone: "mid", r: 7, bevel: 1.2, label: "API", labelSize: 9, enter: () => ({ h: 0 }) },
    ...[0, 1, 2, 3].map(
      (i): PartDef => ({
        id: `blk${i}`,
        kind: "slab",
        tone: i === 3 ? "ok" : i % 2 === 0 ? "brand" : "warn",
        r: 2.5,
        steps: 4,
        bevel: 0.7,
        hatch: i % 2 === 1,
        spring,
        enter: (p) => ({ z: p.z + 65 }),
      }),
    ),
    ...[0, 1].map(
      (i): PartDef => ({
        id: `led${i}`,
        kind: "cyl",
        tone: "ok",
        steps: 24,
        bevel: 0.5,
        knurl: 14,
        glow: true,
        enter: sinkTo(BZ),
      }),
    ),
  ];

  const pose: Group = {
    origem: { x: 34, y: 58, w: 94, d: 104, z: BZ, h: 18 },
    destino: { x: 224, y: 52, w: 98, d: 112, z: BZ, h: 42 },
    led0: { x: 242, y: 68, w: 15, d: 15, z: BZ + 42, h: 5, g: opts.lampsOn ? 1 : 0 },
    led1: { x: 288, y: 68, w: 15, d: 15, z: BZ + 42, h: 5, g: opts.lampsOn ? 1 : 0 },
  };

  for (let i = 0; i < opts.stackCount; i++) {
    pose[`blk${i}`] = {
      x: 52,
      y: 80,
      w: 58,
      d: 58,
      z: BZ + 18 + i * 16,
      h: 14,
      delay: i * 45,
    };
  }

  return makeScene({
    bench: SIM_BENCH,
    height: 410,
    headroom: 78,
    parts,
    poses: [pose],
    fit: SIM_FIT,
    wire: [
      [128, 110, BZ + 0.6],
      [176, 110, BZ + 0.6],
      [176, 110, BZ + 0.6],
      [224, 110, BZ + 0.6],
    ],
    wireSteps: opts.wireActive ? [0] : [],
    callouts: [
      {
        id: "sim-stack",
        part: opts.stackCount > 0 ? `blk${opts.stackCount - 1}` : "origem",
        text: `${opts.stackCount} volume${opts.stackCount === 1 ? "" : "s"} na pilha`,
        tone: "brand",
        steps: [0],
        stem: 28,
      },
      {
        id: "sim-dest",
        part: "led1",
        text: opts.lampsOn ? "Online · 200 OK" : "Em espera",
        tone: opts.lampsOn ? "ok" : "ink",
        steps: [0],
        stem: 30,
      },
    ],
  });
}

/* ═══════════════════════════════════════════════════════════════════════════
   4. Cena do Demo 4 — Galeria dos 8 Materiais (data-c em grade espaçada)
   ═══════════════════════════════════════════════════════════════════════════ */

const ALL_TONES: ReadonlyArray<{ tone: PartTone; label: string }> = [
  { tone: "base", label: "base" },
  { tone: "mid", label: "mid" },
  { tone: "ink", label: "ink" },
  { tone: "screen", label: "screen" },
  { tone: "brand", label: "brand" },
  { tone: "ok", label: "ok" },
  { tone: "warn", label: "warn" },
  { tone: "danger", label: "danger" },
  { tone: "glass", label: "glass" },
];

const MAT_BENCH = { x: 0, y: 0, w: 340, d: 310, r: 10 };

function createMaterialsScene(useHatch: boolean, useBevel: boolean) {
  const parts: PartDef[] = ALL_TONES.map((item, idx) => ({
    id: `mat-${item.tone}`,
    kind: idx % 2 === 0 ? "slab" : "cyl",
    tone: item.tone,
    r: 5,
    steps: idx % 2 === 0 ? 6 : 36,
    bevel: useBevel ? 1 : 0,
    hatch: useHatch && idx >= 4 && item.tone !== "glass",
    label: item.label.toUpperCase(),
    labelSize: 7.5,
    float: item.tone === "glass" ? 2.2 : undefined,
    tooltip: `tone="${item.label}"`,
    enter: () => ({ h: 0 }),
  }));

  const pose: Group = {};
  ALL_TONES.forEach((item, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    pose[`mat-${item.tone}`] = {
      x: 42 + col * 100,
      y: 36 + row * 94,
      w: 56,
      d: 56,
      z: item.tone === "glass" ? BZ + 8 : BZ,
      h: 28 + (col % 2) * 10,
      delay: idx * 35,
    };
  });

  return makeScene({
    bench: MAT_BENCH,
    height: 430,
    headroom: 48,
    parts,
    poses: [pose],
    callouts: [],
  });
}

/* ═══════════════════════════════════════════════════════════════════════════
   5. Demo 5 — Primitivas Puras do iso-kit + Câmera 3D ao Vivo
   ═══════════════════════════════════════════════════════════════════════════ */

function IsoKitCameraPlayground() {
  const [azimuth, setAzimuth] = useState(45);
  const [elevation, setElevation] = useState(30);

  const svgData = useMemo(() => {
    const proj: Projection = { origin: [300, 190], scale: 1.75, azimuth, elevation };
    const base = slabOf({ x: -88, y: -64, w: 176, d: 128, r: 9 }, 0, 12, proj, 8, 1.3);
    const dial = cylinder(-38, -12, 24, 12, 28, proj, 36, 0.9);
    const dialKnurl = knurl(-38, -12, 24, 13, 39, 26, proj, 1);
    const dialRing = ring(-38, -12, 15, 40, proj, 28);
    const block = slabOf({ x: 18, y: -38, w: 50, d: 50, r: 5 }, 12, 36, proj, 6, 1);
    const dots = dotGrid(27, -29, 4, 4, 10.5, 48, proj);
    const springCoil = coil(-48, 36, [24, 30], 9, 5, "x", proj, 18);
    const originDot = iso([0, 0, 12], proj);
    return { base, dial, dialKnurl, dialRing, block, dots, springCoil, originDot };
  }, [azimuth, elevation]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">
          <span className="flex items-center justify-between font-medium text-foreground">
            <span>Azimute (rotação horizontal)</span>
            <code className="font-mono text-brand">{azimuth}°</code>
          </span>
          <input
            type="range"
            min={15}
            max={75}
            value={azimuth}
            onChange={(e) => setAzimuth(Number(e.target.value))}
            className="accent-[var(--brand)] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">
          <span className="flex items-center justify-between font-medium text-foreground">
            <span>Elevação (inclinação da câmera)</span>
            <code className="font-mono text-brand">{elevation}°</code>
          </span>
          <input
            type="range"
            min={15}
            max={55}
            value={elevation}
            onChange={(e) => setElevation(Number(e.target.value))}
            className="accent-[var(--brand)] cursor-pointer"
          />
        </label>
      </div>

      <div className="isx-canvas flex items-center justify-center rounded-xl border border-border/80 px-4 py-6 sm:px-8 sm:py-8">
        <div className="isx max-w-[640px]" style={{ aspectRatio: "600 / 340" }}>
          <svg
            className="isx-svg"
            viewBox="0 0 600 340"
            role="img"
            aria-label={`Primitivas geométricas iso-kit em azimute ${azimuth} graus e elevação ${elevation} graus`}
          >
            <StaticSolid paths={svgData.base} tone="base" />
            <StaticSolid paths={svgData.dial} tone="brand" />
            <path className="isx-ln isx-faint" d={svgData.dialKnurl} />
            <path className="isx-ln isx-mid" d={svgData.dialRing} />
            <StaticSolid paths={svgData.block} tone="ink" />
            {svgData.dots.map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r={1.8} className="isx-glow" />
            ))}
            <path className="isx-ln isx-faint" d={svgData.springCoil.back} />
            <path className="isx-ln isx-edge" d={svgData.springCoil.front} />
            <circle cx={svgData.originDot[0]} cy={svgData.originDot[1]} r={2.2} className="isx-screw" />
          </svg>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Primitivas exibidas acima: <code className="font-mono text-foreground">slabOf</code> (base + bloco ink),{" "}
        <code className="font-mono text-foreground">cylinder</code> + <code className="font-mono text-foreground">knurl</code> +{" "}
        <code className="font-mono text-foreground">ring</code> (dial brand),{" "}
        <code className="font-mono text-foreground">dotGrid</code> (matriz de LEDs) e{" "}
        <code className="font-mono text-foreground">coil</code> (mola espiral).
      </p>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Página Principal
   ═══════════════════════════════════════════════════════════════════════════ */

const USAGE_SNIPPET = `import { useMemo } from "react";
import {
  IsometricShowcase,
  combinePresets,
  createTerminalPreset,
  createServerRackPreset,
  makeScene,
  BZ,
  type IsometricShowcaseStep,
} from "lopes-ui/isometric";

const STEPS: IsometricShowcaseStep[] = [
  { id: "pdv", tag: "Vendas", title: "Pedido registrado", caption: "Integração em tempo real." },
  { id: "sefaz", tag: "Fiscal", title: "NF-e autorizada", caption: "Validação instantânea." },
];

export function MinhaBancada() {
  const scene = useMemo(() => {
    const pdv = createTerminalPreset({ id: "pdv", x: 224, y: 74, label: "PDV" });
    const sfz = createServerRackPreset({ id: "sfz", x: 40, y: 66, label: "SEFAZ" });

    return makeScene({
      bench: { x: 0, y: 0, w: 380, d: 240, r: 10 },
      parts: combinePresets(pdv, sfz),
      poses: [
        pdv.pose({ typed: false }),
        { ...pdv.pose({ typed: true }), ...sfz.pose({ active: true }) },
      ],
      callouts: [{ id: "c1", part: "pdv-card", text: "Pedido #4821", tone: "brand", steps: [0] }],
    });
  }, []);

  return <IsometricShowcase scene={scene} steps={STEPS} />;
}`;

export default function IsometricShowcasePage() {
  const { scene: demoScene, partToStep } = useMemo(() => createDemoScene(), []);
  const [presetIdx, setPresetIdx] = useState(0);
  const [presetAlt, setPresetAlt] = useState(false);
  const presetsScene = useMemo(() => createPresetsGalleryScene(presetAlt), [presetAlt]);

  const [showBench, setShowBench] = useState(true);
  const [tilt, setTilt] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [orbit, setOrbit] = useState(false);
  const [presetExploded, setPresetExploded] = useState(false);
  const [presetOrbit, setPresetOrbit] = useState(false);
  const [lastClicked, setLastClicked] = useState<string | null>(null);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);

  // Estado do Simulador Vivo (Demo 3)
  const [stackCount, setStackCount] = useState(2);
  const [wireActive, setWireActive] = useState(true);
  const [lampsOn, setLampsOn] = useState(true);
  const [bouncy, setBouncy] = useState(false);

  const liveSimScene = useMemo(
    () => createLiveSimScene({ stackCount, wireActive, lampsOn, bouncy }),
    [stackCount, wireActive, lampsOn, bouncy],
  );

  // Estado da Galeria de Materiais (Demo 4)
  const [matHatch, setMatHatch] = useState(true);
  const [matBevel, setMatBevel] = useState(true);

  const materialsScene = useMemo(
    () => createMaterialsScene(matHatch, matBevel),
    [matHatch, matBevel],
  );

  const activePreset = PRESET_CATALOG[presetIdx]!;

  return (
    <div className="space-y-6 min-w-0">
      {/* Demo 1: IsometricShowcase */}
        <DemoCard id="isometric-showcase" title="1. IsometricShowcase — Palco Completo (hover-lift 240Hz, tilt 3D, clique e ← / →)">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={showBench}
                  onChange={(e) => setShowBench(e.target.checked)}
                  className="accent-[var(--brand)]"
                />
                Bancada (<code className="font-mono">showBench</code>)
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={tilt}
                  onChange={(e) => setTilt(e.target.checked)}
                  className="accent-[var(--brand)]"
                />
                Tilt 3D (<code className="font-mono">tilt</code>)
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={exploded}
                  onChange={(e) => setExploded(e.target.checked)}
                  className="accent-[var(--brand)]"
                />
                Explodir (<code className="font-mono">exploded</code>)
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={orbit}
                  onChange={(e) => setOrbit(e.target.checked)}
                  className="accent-[var(--brand)]"
                />
                Rotacionar (<code className="font-mono">orbit</code>)
              </label>
            </div>
            <span className="font-mono text-[11px] text-brand">
              {orbit
                ? "Arraste para girar · duplo clique reseta"
                : hoveredPart
                  ? `Hover: ${hoveredPart}`
                  : lastClicked
                    ? `Última peça clicada: ${lastClicked}`
                    : "Passe o mouse ou clique nas peças 3D"}
            </span>
          </div>

          <IsometricShowcase
            scene={demoScene}
            steps={STEPS}
            showBench={showBench}
            tilt={tilt}
            exploded={exploded}
            orbit={orbit}
            figureClassName="max-w-[680px]"
            ariaLabelPrefix="Demonstração Lopes UI Isometric"
            onPartHover={setHoveredPart}
            onPartClick={(partId, go) => {
              setLastClicked(partId);
              const next = partToStep[partId];
              if (next !== undefined) go(next);
            }}
          />
        </DemoCard>

        <HR />

        {/* Demo 2: Catálogo dos 11 Objetos Prontos (Presets) */}
        <DemoCard id="isometric-presets" title="2. Objetos Prontos (11 Presets composáveis via combinePresets)">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
              {PRESET_CATALOG.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPresetIdx(idx);
                    setPresetAlt(false);
                  }}
                  aria-pressed={presetIdx === idx}
                  className={`min-h-9 shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    presetIdx === idx
                      ? "border-brand-border bg-brand-soft text-brand-soft-foreground"
                      : "border-border bg-surface text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPresetAlt((v) => !v)}
                aria-pressed={presetAlt}
                className="min-h-9 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {presetAlt ? activePreset.actionLabel[1] : activePreset.actionLabel[0]}
              </button>
              <button
                type="button"
                onClick={() => setPresetExploded((v) => !v)}
                aria-pressed={presetExploded}
                className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  presetExploded
                    ? "border-brand-border bg-brand-soft text-brand-soft-foreground"
                    : "border-border bg-surface text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                }`}
              >
                Explodir camadas
              </button>
              <button
                type="button"
                onClick={() => setPresetOrbit((v) => !v)}
                aria-pressed={presetOrbit}
                className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  presetOrbit
                    ? "border-brand-border bg-brand-soft text-brand-soft-foreground"
                    : "border-border bg-surface text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                }`}
              >
                Orbit 3D
              </button>
            </div>
          </div>

          <div className="isx-canvas flex items-center justify-center rounded-xl border border-border/80 px-4 py-6 sm:px-8 sm:py-8">
            <IsometricBench
              scene={presetsScene}
              step={presetIdx}
              tilt={!presetOrbit}
              exploded={presetExploded}
              orbit={presetOrbit}
              className="max-w-[640px]"
              label={`Objeto pronto: ${activePreset.name}`}
            />
          </div>

          <div className="mt-4 rounded-lg border border-border bg-surface-muted/60 px-3.5 py-2.5 font-mono text-xs text-foreground overflow-x-auto">
            {activePreset.snippet}
          </div>
        </DemoCard>

        <HR />

        {/* Demo 3: IsometricBench controlado ao vivo */}
        <DemoCard id="isometric-bench" title="3. IsometricBench — Simulador Reativo (estado vivo + física interruptível)">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStackCount((n) => Math.min(4, n + 1))}
              disabled={stackCount >= 4}
              className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              + Empilhar volume ({stackCount}/4)
            </button>
            <button
              type="button"
              onClick={() => setStackCount((n) => Math.max(0, n - 1))}
              disabled={stackCount <= 0}
              className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              − Retirar volume
            </button>
            <button
              type="button"
              onClick={() => setWireActive((w) => !w)}
              aria-pressed={wireActive}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                wireActive
                  ? "border-brand-border bg-brand-soft text-brand-soft-foreground"
                  : "border-border bg-surface text-muted-foreground hover:bg-surface-hover"
              }`}
            >
              Cabo: {wireActive ? "Transmitindo" : "Desligado"}
            </button>
            <button
              type="button"
              onClick={() => setLampsOn((l) => !l)}
              aria-pressed={lampsOn}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                lampsOn
                  ? "border-success-border bg-success-soft text-success-soft-foreground"
                  : "border-border bg-surface text-muted-foreground hover:bg-surface-hover"
              }`}
            >
              LEDs: {lampsOn ? "Acesos" : "Apagados"}
            </button>
            <button
              type="button"
              onClick={() => setBouncy((b) => !b)}
              aria-pressed={bouncy}
              className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Mola: {bouncy ? "BOUNCY" : "SOFT"}
            </button>
          </div>

          <div className="isx-canvas flex items-center justify-center rounded-xl border border-border/80 px-4 py-6 sm:px-8 sm:py-8">
            <IsometricBench
              scene={liveSimScene}
              step={0}
              className="max-w-[660px]"
              label={`Simulador ao vivo com ${stackCount} volumes empilhados`}
            />
          </div>
        </DemoCard>

        <HR />

        {/* Demo 4: Paleta dos 9 Materiais */}
        <DemoCard id="isometric-materials" title="4. Materiais Semânticos (9 tons data-c incluindo glass: Light & Dark automáticos)">
          <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={matHatch}
                onChange={(e) => setMatHatch(e.target.checked)}
                className="accent-[var(--brand)]"
              />
              Hachura diagonal (<code className="font-mono">hatch</code>)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={matBevel}
                onChange={(e) => setMatBevel(e.target.checked)}
                className="accent-[var(--brand)]"
              />
              Chanfro superior (<code className="font-mono">bevel</code>)
            </label>
          </div>

          <div className="isx-canvas flex items-center justify-center rounded-xl border border-border/80 px-4 py-6 sm:px-8 sm:py-8">
            <IsometricBench
              key={`${matHatch}-${matBevel}`}
              scene={materialsScene}
              step={0}
              className="max-w-[680px]"
              label="Galeria dos 9 materiais isométricos: base, mid, ink, screen, brand, ok, warn, danger e glass"
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {ALL_TONES.map((t) => (
              <span
                key={t.tone}
                className="rounded-md border border-border bg-surface-muted px-2.5 py-1 font-mono text-[11px] text-foreground"
              >
                tone=&quot;{t.label}&quot;
              </span>
            ))}
          </div>
        </DemoCard>

        <HR />

        {/* Demo 5: Primitivas iso-kit + Câmera 3D */}
        <DemoCard id="isometric-primitives" title="5. Primitivas Puras do iso-kit + Câmera 3D ao Vivo">
          <IsoKitCameraPlayground />
        </DemoCard>

        <HR />

        {/* Demo 6: Código de Uso + Props */}
        <DemoCard id="isometric-usage" title="6. Exemplo de Uso">
          <CodeBlock code={USAGE_SNIPPET} language="tsx" filename="MinhaBancada.tsx" />
        </DemoCard>

        <HR />

        <PropsTable
          rows={[
            ["IsometricShowcase", "scene, steps, stepMs, autoPlay, showBench, tilt, exploded, orbit, onPartClick", "Palco completo com barra de progresso lopes-grow-x, play/pause, setas do teclado e prefers-reduced-motion."],
            ["IsometricBench / BenchFigure", "scene, step, label, showBench, tilt, exploded, orbit, onPartClick, interactiveParts", "Renderizador SVG imperativo com física de molas em 8 canais, ordenação topológica AABB, sombras de contato, câmera orbit e modo explodido."],
            ["PartDef", "tone (9 tons + glass), label, sideLabel, float, pulse, tooltip, dots, knurl, hatch, bevel", "Definição declarativa de peças com rótulos no topo ou lateral, flutuação/pulso ambiente e tooltip no hover."],
            ["makeScene", "parts, poses, callouts, wire, wireSteps, fit, bench, bz, height", "Construtor declarativo com auto-enquadramento (fitProjection) e cálculo de estados de entrada/saída."],
            ["iso-kit", "iso, slabOf, cylinder, extrude, knurl, coil, dotGrid, topTicks, faceTextSvg", "Primitivas geométricas 3D puras (77 exports) para ilustrações técnicas e câmeras customizadas."],
          ]}
        />
    </div>
  );
}
