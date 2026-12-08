"use client";

import React, { useEffect, useId, useMemo, useRef } from "react";
import {
  AZIMUTH,
  ELEVATION,
  corners,
  cylinder,
  depthOf,
  dotGrid,
  insetPlan,
  iso,
  knurl,
  pathOf,
  planOutline,
  pointsAt,
  sideMatrix,
  slabOf,
  topMatrix,
  topTicks,
  type Flat,
  type Projection,
  type SolidPaths,
} from "./iso-kit";
import { useInView, useLoop, type Spring } from "./live";
import { KEYS, initialPose, springOf, targetOf, type Key, type PartDef, type Pose, type Scene } from "./scene";

/* ------------------------------------------------------------------ */
/* Geometria                                                           */
/* ------------------------------------------------------------------ */

function solidOf(def: PartDef, p: Pose, P: Projection): SolidPaths | null {
  if (p.o < 0.01 || p.w < 0.25 || p.d < 0.25 || p.h < 0.02) return null;
  if (def.kind === "cyl") {
    const r = Math.min(p.w, p.d) / 2;
    return cylinder(p.x + p.w / 2, p.y + p.d / 2, r, p.z, p.h, P, def.steps ?? 32, def.bevel ?? 0);
  }
  const r = Math.max(0, Math.min(def.r ?? 0, p.w / 2 - 0.05, p.d / 2 - 0.05));
  return slabOf({ x: p.x, y: p.y, w: p.w, d: p.d, r }, p.z, p.h, P, def.steps ?? 8, def.bevel ?? 0);
}

function knurlOf(def: PartDef, p: Pose, P: Projection): string {
  if (def.kind !== "cyl" || !def.knurl || p.h < 1.2) return "";
  const r = Math.min(p.w, p.d) / 2;
  return knurl(p.x + p.w / 2, p.y + p.d / 2, r, p.z, p.z + p.h, def.knurl, P, Math.min(0.8, p.h * 0.15));
}

function dotsOf(def: PartDef, p: Pose, P: Projection): Array<[number, number]> {
  if (!def.dots) return [];
  const { cols, rows } = def.dots;
  const gap = def.dots.gap ?? Math.min(p.w / (cols + 1), p.d / (rows + 1));
  const totalW = (cols - 1) * gap;
  const totalD = (rows - 1) * gap;
  const startX = p.x + (p.w - totalW) / 2;
  const startY = p.y + (p.d - totalD) / 2;
  return dotGrid(startX, startY, cols, rows, gap, p.z + p.h, P);
}

function labelMatrixOf(p: Pose, P: Projection): string {
  return topMatrix([p.x + p.w / 2, p.y + p.d / 2], p.z + p.h + 0.1, P, "x");
}

function sideLabelMatrixOf(def: PartDef, p: Pose, P: Projection): string {
  const face = def.sideLabelFace ?? "left";
  if (face === "right") {
    return sideMatrix([p.x + p.w, p.y + p.d / 2], p.z + p.h / 2, P, "right");
  }
  return sideMatrix([p.x + p.w / 2, p.y + p.d], p.z + p.h / 2, P, "left");
}

/** Polilinha 2D com cantos suavizados (fillet quadrático) para cabos isométricos. */
function wirePathOf(pts: Flat[], radius = 8): string {
  if (pts.length === 0) return "";
  if (pts.length < 3 || radius <= 0) return pathOf(pts);

  // Remove pontos consecutivos duplicados
  const clean: Flat[] = [pts[0]!];
  for (let i = 1; i < pts.length; i++) {
    const prev = clean[clean.length - 1]!;
    const cur = pts[i]!;
    if (Math.hypot(cur[0] - prev[0], cur[1] - prev[1]) > 0.5) clean.push(cur);
  }
  if (clean.length < 3) return pathOf(clean);

  const f = (n: number) => (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, "");
  let d = `M${f(clean[0]![0])} ${f(clean[0]![1])}`;
  for (let i = 1; i < clean.length - 1; i++) {
    const p0 = clean[i - 1]!;
    const p1 = clean[i]!;
    const p2 = clean[i + 1]!;
    const v1x = p0[0] - p1[0];
    const v1y = p0[1] - p1[1];
    const v2x = p2[0] - p1[0];
    const v2y = p2[1] - p1[1];
    const l1 = Math.hypot(v1x, v1y);
    const l2 = Math.hypot(v2x, v2y);
    const r = Math.min(radius, l1 * 0.45, l2 * 0.45);
    if (r < 0.5) {
      d += `L${f(p1[0])} ${f(p1[1])}`;
      continue;
    }
    const sx = p1[0] + (v1x / l1) * r;
    const sy = p1[1] + (v1y / l1) * r;
    const ex = p1[0] + (v2x / l2) * r;
    const ey = p1[1] + (v2y / l2) * r;
    d += `L${f(sx)} ${f(sy)}Q${f(p1[0])} ${f(p1[1])} ${f(ex)} ${f(ey)}`;
  }
  const last = clean[clean.length - 1]!;
  d += `L${f(last[0])} ${f(last[1])}`;
  return d;
}

const keyOf = (def: PartDef, p: Pose, P: Projection) =>
  depthOf([p.x + p.w / 2, p.y + p.d / 2, p.z + p.h / 2], P) + (def.bias ?? 0);

const topCenter = (p: Pose, P: Projection) => iso([p.x + p.w / 2, p.y + p.d / 2, p.z + p.h], P);

/** Ordenação topológica exata de AABBs 3D (algoritmo do pintor sem falhas de oclusão). */
function sortPartIds(visible: Array<{ id: string; p: Pose; k: number }>): string[] {
  const n = visible.length;
  if (n <= 1) return visible.map((v) => v.id);

  const EPS = 0.35;
  const adj: number[][] = Array.from({ length: n }, () => []);
  const indeg = new Int32Array(n);

  for (let i = 0; i < n; i++) {
    const a = visible[i]!.p;
    const aMaxX = a.x + a.w;
    const aMaxY = a.y + a.d;
    const aMaxZ = a.z + a.h;
    for (let j = i + 1; j < n; j++) {
      const b = visible[j]!.p;
      const bMaxX = b.x + b.w;
      const bMaxY = b.y + b.d;
      const bMaxZ = b.z + b.h;

      const aBehindB = aMaxX <= b.x + EPS || aMaxY <= b.y + EPS || aMaxZ <= b.z + EPS;
      const bBehindA = bMaxX <= a.x + EPS || bMaxY <= a.y + EPS || bMaxZ <= a.z + EPS;

      if (aBehindB && !bBehindA) {
        adj[i]!.push(j);
        indeg[j]++;
      } else if (bBehindA && !aBehindB) {
        adj[j]!.push(i);
        indeg[i]++;
      }
    }
  }

  const done = new Uint8Array(n);
  const out: string[] = [];

  for (let step = 0; step < n; step++) {
    let pick = -1;
    for (let i = 0; i < n; i++) {
      if (done[i] || indeg[i] !== 0) continue;
      if (pick === -1 || visible[i]!.k < visible[pick]!.k) pick = i;
    }
    if (pick === -1) {
      for (let i = 0; i < n; i++) {
        if (done[i]) continue;
        if (pick === -1 || visible[i]!.k < visible[pick]!.k) pick = i;
      }
    }
    done[pick] = 1;
    out.push(visible[pick]!.id);
    for (const next of adj[pick]!) {
      indeg[next]--;
    }
  }

  return out;
}

/** Sombra de contato projetada no tampo da bancada para ancorar peças ao solo. */
function shadowPathOf(def: PartDef, p: Pose, bz: number, P: Projection): string {
  if (p.o < 0.05 || p.w < 4 || p.d < 4 || p.h < 3) return "";
  const lift = p.z - bz;
  if (lift < -1 || lift > 36) return "";
  const spread = 1.6 + Math.max(0, lift) * 0.1;
  const shift = 2.2 + Math.max(0, lift) * 0.14;
  if (def.kind === "cyl") {
    const r = Math.min(p.w, p.d) / 2 + spread;
    return cylinder(p.x + p.w / 2 + shift, p.y + p.d / 2 + shift, r, bz + 0.05, 0, P, 24).top;
  }
  const r = Math.max(0, Math.min((def.r ?? 0) + 1, p.w / 2, p.d / 2));
  return planOutline(
    { x: p.x + shift - spread, y: p.y + shift - spread, w: p.w + spread * 2, d: p.d + spread * 2, r },
    bz + 0.05,
    P,
    6,
  );
}

/* Bancada estática: tampo, pés, grade técnica sutil, sulco, pinos de canto e régua. */
function benchArt(scene: Scene, proj: Projection = scene.PROJ) {
  const { BENCH, BZ } = scene;
  const P = proj;
  const top = slabOf(BENCH, 0, BZ, P, 10, 1.4);
  const feet = corners(BENCH, 18).map(([x, y]) => cylinder(x, y, 5.5, -7, 7, P, 20));
  const groove = planOutline(insetPlan(BENCH, 6), BZ, P, 10);
  const screws = pointsAt(
    corners(BENCH, 10).map(([x, y]) => [x, y, BZ]),
    P,
  );
  const ticks = topTicks(24, BENCH.w - 24, 6, 5, BENCH.d - 10, BZ, [2.2, 4.4], P, "x");

  const gridLines: string[] = [];
  const step = 28;
  const m = 12;
  for (let gx = BENCH.x + step; gx <= BENCH.x + BENCH.w - m; gx += step) {
    gridLines.push(pathOf([iso([gx, BENCH.y + m, BZ], P), iso([gx, BENCH.y + BENCH.d - m, BZ], P)]));
  }
  for (let gy = BENCH.y + step; gy <= BENCH.y + BENCH.d - m; gy += step) {
    gridLines.push(pathOf([iso([BENCH.x + m, gy, BZ], P), iso([BENCH.x + BENCH.w - m, gy, BZ], P)]));
  }

  const halo = slabOf(BENCH, -8, 8, P).fill;
  return { top, feet, groove, screws, ticks, grid: gridLines.join(""), halo };
}

function updateSolidGroup(g: SVGGElement | null, solid: SolidPaths) {
  if (!g) return;
  g.querySelector('path[data-r="fill"]')?.setAttribute("d", solid.fill);
  for (let i = 0; i < 4; i++) {
    g.querySelector(`path[data-r="s${i}"]`)?.setAttribute("d", solid.shades[i] ?? "");
  }
  g.querySelector('path[data-r="top"]')?.setAttribute("d", solid.top);
  g.querySelector('path[data-r="crease"]')?.setAttribute("d", solid.crease);
  g.querySelector('path[data-r="bevel"]')?.setAttribute("d", solid.bevel ?? "");
  g.querySelector('path[data-r="edge"]')?.setAttribute("d", solid.outline);
}

/* ------------------------------------------------------------------ */
/* Desenho estático                                                    */
/* ------------------------------------------------------------------ */

function SolidMarkup({ paths, hatchId }: { paths: SolidPaths | null; hatchId?: string }) {
  const s = paths;
  return (
    <>
      <path data-r="fill" className="isx-fill" d={s?.fill ?? ""} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} data-r={`s${i}`} className={`isx-s${i}`} d={s?.shades[i] ?? ""} />
      ))}
      {hatchId ? <path data-r="hatch" fill={`url(#${hatchId})`} d={s ? s.shades.join("") : ""} /> : null}
      <path data-r="top" className="isx-top" d={s?.top ?? ""} />
      <path data-r="crease" className="isx-ln isx-crease" d={s?.crease ?? ""} />
      <path data-r="bevel" className="isx-ln isx-bevel" d={s?.bevel ?? ""} />
      <path data-r="edge" className="isx-ln isx-edge" d={s?.outline ?? ""} />
    </>
  );
}

export function StaticSolid({
  paths,
  tone,
  className,
  dataBenchPart,
}: {
  paths: SolidPaths;
  tone: string;
  className?: string;
  dataBenchPart?: string;
}) {
  return (
    <g className={className} data-c={tone} data-bench-part={dataBenchPart}>
      <SolidMarkup paths={paths} />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Figura viva com física de molas                                     */
/* ------------------------------------------------------------------ */

interface PartRefs {
  g: SVGGElement;
  paths: Record<string, SVGPathElement>;
  dots: SVGCircleElement[];
  labelEl: SVGTextElement | null;
  sideLabelEl: SVGTextElement | null;
}

interface PartState {
  springs: Record<Key, Spring>;
  target: Pose;
  goal: Pose;
  pending: Partial<Record<Key, { value: number; at: number }>>;
  shown: boolean;
  phase: number;
}

const spr = (at = 0): Spring => ({ at, rate: 0 });
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export interface IsometricBenchProps {
  scene: Scene;
  step: number;
  className?: string;
  label: string;
  /** Exibe a bancada base sob as peças (default: true) */
  showBench?: boolean;
  /** Callback disparado ao clicar/ativar (Enter/Space) uma peça isométrica */
  onPartClick?: (partId: string) => void;
  /** Callback disparado ao passar o mouse ou focar uma peça */
  onPartHover?: (partId: string | null) => void;
  /** Lista opcional de IDs clicáveis (se omitido e onPartClick estiver definido, todas são clicáveis) */
  interactiveParts?: readonly string[];
  /** ID da peça destacada visualmente */
  activePart?: string | null;
  /** Elevação física em z (unidades de cena) ao passar o mouse/focar uma peça clicável (default: 3.5) */
  hoverLift?: number;
  /** Inclinação 3D sutil (parallax) seguindo o ponteiro (respeita prefers-reduced-motion; default: false) */
  tilt?: boolean;
  /** Separa suavemente as camadas empilhadas no eixo Z para inspeção arquitetural (default: false) */
  exploded?: boolean;
  /** Permite arrastar para rotacionar a câmera 3D (duplo clique reseta; default: false) */
  orbit?: boolean;
}

export function IsometricBench({
  scene,
  step,
  className,
  label,
  showBench = true,
  onPartClick,
  onPartHover,
  interactiveParts,
  activePart = null,
  hoverLift = 3.5,
  tilt = false,
  exploded = false,
  orbit = false,
}: IsometricBenchProps) {
  const { W, H, PROJ: P, PARTS, PART_BY_ID, wires } = scene;
  const uid = useId().replace(/:/g, "");
  const hatchId = `isx-hatch-${uid}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const benchRef = useRef<SVGGElement>(null);
  const layerRef = useRef<SVGGElement>(null);
  const shadowRefs = useRef(new Map<string, SVGPathElement>());
  const wireRefs = useRef(new Map<string, SVGGElement>());
  const pillRefs = useRef(new Map<string, HTMLDivElement>());
  const tooltipRef = useRef<HTMLDivElement>(null);
  const parts = useRef(new Map<string, PartRefs>());
  const order = useRef<string[]>([]);
  const clock = useRef(0);
  const live = useRef(scene);
  const hoveredId = useRef<string | null>(null);
  const hoverLiftRef = useRef(hoverLift);
  const tiltEnabled = useRef(tilt);
  const tiltTarget = useRef({ rx: 0, ry: 0 });
  const tiltSpring = useRef({ rx: spr(), ry: spr() });
  const explodedRef = useRef(exploded);
  const explodedSpring = useRef<Spring>(spr(exploded ? 1 : 0));
  const tooltipSpring = useRef<Spring>(spr(0));
  const lastTooltipText = useRef("");
  const orbitEnabled = useRef(orbit);
  const baseAz = P.azimuth ?? AZIMUTH;
  const baseEl = P.elevation ?? ELEVATION;
  const orbitTarget = useRef({ az: baseAz, el: baseEl });
  const orbitSpring = useRef({ az: spr(baseAz), el: spr(baseEl) });
  const lastOrbit = useRef({ az: baseAz, el: baseEl });
  const dragRef = useRef<{ id: number; x: number; y: number; az: number; el: number } | null>(null);
  const onPartClickRef = useRef(onPartClick);
  const onPartHoverRef = useRef(onPartHover);

  useEffect(() => {
    live.current = scene;
  }, [scene]);

  useEffect(() => {
    onPartClickRef.current = onPartClick;
  }, [onPartClick]);

  useEffect(() => {
    onPartHoverRef.current = onPartHover;
  }, [onPartHover]);

  useEffect(() => {
    hoverLiftRef.current = hoverLift;
  }, [hoverLift]);

  useEffect(() => {
    tiltEnabled.current = tilt;
    if (!tilt) {
      tiltTarget.current = { rx: 0, ry: 0 };
      if (stageRef.current) stageRef.current.style.transform = "";
    }
  }, [tilt]);

  const initialStates = useMemo(
    () =>
      new Map<string, PartState>(
        PARTS.map((def, idx) => {
          const p = initialPose(scene, def, step);
          const springs = Object.fromEntries(
            KEYS.map((k) => [k, { at: p[k], rate: 0 }]),
          ) as Record<Key, Spring>;
          return [def.id, { springs, target: p, goal: { ...p }, pending: {}, shown: p.o > 0.01, phase: idx * 1.1 }];
        }),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const state = useRef<Map<string, PartState>>(initialStates);
  const extra = useRef({
    wires: new Map<string, Spring>(
      wires.map((w) => [w.id, { at: w.steps.includes(step) ? 1 : 0, rate: 0 }]),
    ),
    pills: new Map<string, Spring>(),
    step,
    scene,
  });

  const visible = useInView(rootRef);

  useEffect(() => {
    rootRef.current?.querySelector(".isx-svg")?.setAttribute("aria-label", label);
  }, [label]);

  useEffect(() => {
    if (benchRef.current) benchRef.current.style.display = showBench ? "" : "none";
  }, [showBench]);

  useEffect(() => {
    for (const [id, refs] of parts.current) {
      if (activePart === id) refs.g.setAttribute("data-active", "");
      else refs.g.removeAttribute("data-active");
    }
  }, [activePart]);

  const current = (id: string): Pose => {
    const s = state.current.get(id)!.springs;
    return { x: s.x.at, y: s.y.at, z: s.z.at, w: s.w.at, d: s.d.at, h: s.h.at, o: s.o.at, g: s.g.at };
  };

  function getLiveProj(): Projection {
    const az = orbitSpring.current.az.at;
    const el = orbitSpring.current.el.at;
    if (Math.abs(az - baseAz) < 0.01 && Math.abs(el - baseEl) < 0.01) return P;
    return { ...P, azimuth: az, elevation: el };
  }

  function redrawBenchAndWires(proj: Projection) {
    const sc = live.current;
    const bEl = benchRef.current;
    if (bEl) {
      const a = benchArt(sc, proj);
      bEl.querySelector('path[data-b="halo"]')?.setAttribute("d", a.halo);
      a.feet.forEach((f, i) => updateSolidGroup(bEl.querySelector(`g[data-bench-part="foot-${i}"]`), f));
      updateSolidGroup(bEl.querySelector('g[data-bench-part="top"]'), a.top);
      bEl.querySelector('path[data-b="grid"]')?.setAttribute("d", a.grid);
      bEl.querySelector('path[data-b="groove"]')?.setAttribute("d", a.groove);
      bEl.querySelector('path[data-b="ticks-minor"]')?.setAttribute("d", a.ticks.minor);
      bEl.querySelector('path[data-b="ticks-major"]')?.setAttribute("d", a.ticks.major);
      a.screws.forEach(([x, y], i) => {
        bEl.querySelectorAll<SVGCircleElement>(`g[data-b="screw-${i}"] circle`).forEach((c) => {
          c.setAttribute("cx", x.toFixed(1));
          c.setAttribute("cy", y.toFixed(1));
        });
      });
    }
    for (const w of sc.wires) {
      const wg = wireRefs.current.get(w.id);
      if (!wg) continue;
      const d = wirePathOf(
        w.points.map((pt) => iso(pt, proj)),
        w.smooth ?? 8,
      );
      wg.querySelectorAll<SVGPathElement>("path").forEach((el) => el.setAttribute("d", d));
      wg.querySelector("animateMotion")?.setAttribute("path", d);
      const ends = w.points.length ? [iso(w.points[0]!, proj), iso(w.points[w.points.length - 1]!, proj)] : [];
      wg.querySelectorAll<SVGCircleElement>("circle.isx-wire-end").forEach((c, idx) => {
        const pt = ends[idx];
        if (!pt) return;
        c.setAttribute("cx", pt[0].toFixed(1));
        c.setAttribute("cy", pt[1].toFixed(1));
      });
    }
  }

  function displayPoseOf(def: PartDef, st: PartState, now: number, calm: boolean): Pose {
    const p = current(def.id);
    const sc = live.current;
    let z = p.z;
    let g = p.g;
    const exVal = explodedSpring.current.at;
    if (exVal > 0.001 && st.goal.z > sc.BZ + 0.5) {
      z += (st.goal.z - sc.BZ) * 0.55 * exVal;
    }
    if (!calm && p.o > 0.05) {
      if (def.float) {
        z += Math.sin(now * 0.0024 + st.phase) * def.float;
      }
      if (def.pulse && def.glow && p.g > 0.05) {
        g = p.g * (0.68 + 0.32 * Math.sin(now * 0.0038 + st.phase));
      }
    }
    return z === p.z && g === p.g ? p : { ...p, z, g };
  }

  function drawPart(def: PartDef, p: Pose, st: PartState, proj: Projection) {
    const refs = parts.current.get(def.id);
    if (!refs) return;
    const solid = solidOf(def, p, proj);
    const sh = shadowRefs.current.get(def.id);
    if (!solid) {
      if (st.shown) {
        refs.g.style.display = "none";
        if (sh) sh.style.display = "none";
        st.shown = false;
      }
      return;
    }
    if (!st.shown) {
      refs.g.style.display = "";
      st.shown = true;
    }
    if (sh) {
      const sd = shadowPathOf(def, p, live.current.BZ, proj);
      if (sd) {
        const lift = Math.max(0, p.z - live.current.BZ);
        const so = Math.min(1, p.o) * Math.max(0, 1 - lift / 36);
        sh.style.display = so > 0.02 ? "" : "none";
        sh.setAttribute("d", sd);
        sh.setAttribute("opacity", so.toFixed(3));
      } else {
        sh.style.display = "none";
      }
    }
    refs.g.setAttribute("opacity", Math.min(1, p.o).toFixed(3));
    const r = refs.paths;
    r.fill?.setAttribute("d", solid.fill);
    for (let i = 0; i < 4; i++) r[`s${i}`]?.setAttribute("d", solid.shades[i] ?? "");
    r.hatch?.setAttribute("d", solid.shades.join(""));
    r.top?.setAttribute("d", solid.top);
    r.crease?.setAttribute("d", solid.crease);
    r.bevel?.setAttribute("d", solid.bevel ?? "");
    r.edge?.setAttribute("d", solid.outline);
    if (r.knurl) {
      r.knurl.setAttribute("d", knurlOf(def, p, proj));
    }
    if (r.glow) {
      r.glow.setAttribute("d", solid.top);
      r.glow.setAttribute("opacity", p.g.toFixed(3));
    }
    if (refs.dots.length > 0) {
      const coords = dotsOf(def, p, proj);
      refs.dots.forEach((el, idx) => {
        const pt = coords[idx];
        if (!pt) return;
        el.setAttribute("cx", pt[0].toFixed(1));
        el.setAttribute("cy", pt[1].toFixed(1));
      });
    }
    if (refs.labelEl) {
      refs.labelEl.setAttribute("transform", labelMatrixOf(p, proj));
    }
    if (refs.sideLabelEl) {
      refs.sideLabelEl.setAttribute("transform", sideLabelMatrixOf(def, p, proj));
    }
  }

  function sortParts(posesMap: Map<string, Pose>, proj: Projection) {
    const layer = layerRef.current;
    if (!layer) return;
    const vis = PARTS.filter((d) => state.current.get(d.id)!.shown).map((d) => {
      const p = posesMap.get(d.id) ?? current(d.id);
      return { id: d.id, p, k: keyOf(d, p, proj) };
    });
    const ids = sortPartIds(vis);
    const prev = order.current;
    if (ids.length === prev.length && ids.every((id, i) => id === prev[i])) return;
    order.current = ids;
    const frag = document.createDocumentFragment();
    for (const id of ids) {
      const g = parts.current.get(id)?.g;
      if (g) frag.appendChild(g);
    }
    layer.appendChild(frag);
  }

  const kick = useLoop((dt, calm) => {
    clock.current += dt * 1000;
    const now = clock.current;
    const sc = live.current;
    let moving = false;

    // Modo explodido (mola suave)
    const expMoving = fade(explodedSpring.current, explodedRef.current ? 1 : 0, dt, calm, 140, 20);
    moving = expMoving || moving;

    // Câmera orbit (mola suave)
    const azMoving = fade(orbitSpring.current.az, orbitTarget.current.az, dt, calm, 130, 22);
    const elMoving = fade(orbitSpring.current.el, orbitTarget.current.el, dt, calm, 130, 22);
    moving = azMoving || elMoving || moving;
    const curAz = orbitSpring.current.az.at;
    const curEl = orbitSpring.current.el.at;
    const orbitDirty =
      Math.abs(curAz - lastOrbit.current.az) > 0.005 || Math.abs(curEl - lastOrbit.current.el) > 0.005;
    if (orbitDirty) {
      lastOrbit.current = { az: curAz, el: curEl };
    }
    const proj = getLiveProj();
    if (orbitDirty) {
      redrawBenchAndWires(proj);
    }

    const displayPoses = new Map<string, Pose>();
    let idleActive = false;

    for (const def of PARTS) {
      const st = state.current.get(def.id)!;
      const cfg = springOf(sc, def.id);
      let dirty = expMoving || orbitDirty;
      const isHovered = hoveredId.current === def.id && st.target.o > 0.5;
      for (const k of KEYS) {
        const pend = st.pending[k];
        if (pend) {
          if (now >= pend.at) {
            st.goal[k] = pend.value;
            delete st.pending[k];
          } else moving = true;
        }
        const lift = k === "z" && isHovered && !calm ? hoverLiftRef.current : 0;
        const target = st.goal[k] + lift;
        const sp = st.springs[k];
        if (sp.at === target && sp.rate === 0) continue;
        if (calm) {
          sp.at = target;
          sp.rate = 0;
        } else {
          const isFade = k === "o" || k === "g";
          const kk = isFade ? 170 : isHovered && k === "z" ? 260 : cfg.k;
          const cc = isFade ? 26 : isHovered && k === "z" ? 24 : cfg.c;
          const steps = Math.max(Math.ceil(dt * 240), 1);
          const slice = dt / steps;
          for (let i = 0; i < steps; i++) {
            sp.rate += (target - sp.at) * kk * slice - sp.rate * cc * slice;
            sp.at += sp.rate * slice;
          }
          if (Math.abs(target - sp.at) < 5e-3 && Math.abs(sp.rate) < 5e-3) {
            sp.at = target;
            sp.rate = 0;
          } else moving = true;
        }
        dirty = true;
      }

      const dp = displayPoseOf(def, st, now, calm);
      displayPoses.set(def.id, dp);

      if (!calm && dp.o > 0.05 && (def.float || (def.pulse && def.glow && dp.g > 0.05))) {
        dirty = true;
        idleActive = true;
      }

      if (dirty) drawPart(def, dp, st, proj);
    }

    // Múltiplos cabos animados
    const ex = extra.current;
    for (const w of sc.wires) {
      let sp = ex.wires.get(w.id);
      if (!sp) {
        sp = spr();
        ex.wires.set(w.id, sp);
      }
      const want = w.steps.includes(ex.step) ? 1 : 0;
      moving = fade(sp, want, dt, calm) || moving;
      wireRefs.current.get(w.id)?.setAttribute("opacity", sp.at.toFixed(3));
    }

    // Balões (callouts)
    const ids = new Set<string>();
    for (const c of sc.callouts) {
      ids.add(c.id);
      let sp = ex.pills.get(c.id);
      if (!sp) {
        sp = spr();
        ex.pills.set(c.id, sp);
      }
      const host = displayPoses.get(c.part) ?? current(c.part);
      const want = c.steps.includes(ex.step) && host.o > 0.6 ? 1 : 0;
      moving = fade(sp, want, dt, calm) || moving;
      const el = pillRefs.current.get(c.id);
      if (el) {
        const [sx, sy] = topCenter(host, proj);
        el.style.left = `${(sx / W) * 100}%`;
        el.style.top = `${(sy / H) * 100}%`;
        el.style.opacity = sp.at.toFixed(3);
        el.style.setProperty("--rise", `${((1 - sp.at) * 8).toFixed(2)}px`);
        el.style.visibility = sp.at < 0.01 ? "hidden" : "visible";
      }
    }
    for (const [id, el] of pillRefs.current) {
      if (ids.has(id)) continue;
      const sp = ex.pills.get(id);
      if (sp) moving = fade(sp, 0, dt, calm) || moving;
      el.style.opacity = (sp?.at ?? 0).toFixed(3);
      el.style.visibility = !sp || sp.at < 0.01 ? "hidden" : "visible";
    }

    // Tooltip flutuante no hover
    const tipEl = tooltipRef.current;
    if (tipEl) {
      const hId = hoveredId.current;
      const hDef = hId ? PART_BY_ID.get(hId) : undefined;
      const hPose = hId ? (displayPoses.get(hId) ?? current(hId)) : undefined;
      const tipText = hDef?.tooltip;
      const wantTip = Boolean(tipText && hPose && hPose.o > 0.5) ? 1 : 0;
      moving = fade(tooltipSpring.current, wantTip, dt, calm, 220, 26) || moving;
      if (tipText && tipText !== lastTooltipText.current) {
        lastTooltipText.current = tipText;
        tipEl.textContent = tipText;
      }
      if (hPose && tipText) {
        const [sx, sy] = topCenter(hPose, proj);
        tipEl.style.left = `${(sx / W) * 100}%`;
        tipEl.style.top = `${(sy / H) * 100}%`;
      }
      const tv = tooltipSpring.current.at;
      tipEl.style.opacity = tv.toFixed(3);
      tipEl.style.setProperty("--rise", `${((1 - tv) * 6).toFixed(2)}px`);
      tipEl.style.visibility = tv < 0.01 ? "hidden" : "visible";
    }

    // Tilt 3D suave seguindo ponteiro (desabilitado enquanto arrasta orbit)
    if (tiltEnabled.current && stageRef.current && !dragRef.current) {
      const tx = calm ? 0 : tiltTarget.current.rx;
      const ty = calm ? 0 : tiltTarget.current.ry;
      const m1 = fade(tiltSpring.current.rx, tx, dt, calm, 110, 20);
      const m2 = fade(tiltSpring.current.ry, ty, dt, calm, 110, 20);
      moving = m1 || m2 || moving;
      const rx = tiltSpring.current.rx.at;
      const ry = tiltSpring.current.ry.at;
      stageRef.current.style.transform =
        Math.abs(rx) < 0.01 && Math.abs(ry) < 0.01
          ? ""
          : `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    }

    sortParts(displayPoses, proj);
    return moving || idleActive;
  }, visible);

  useEffect(() => {
    explodedRef.current = exploded;
    kick();
  }, [exploded, kick]);

  useEffect(() => {
    orbitEnabled.current = orbit;
    if (!orbit) {
      orbitTarget.current = { az: baseAz, el: baseEl };
      dragRef.current = null;
      rootRef.current?.removeAttribute("data-dragging");
      kick();
    }
  }, [orbit, baseAz, baseEl, kick]);

  useEffect(() => {
    const ex = extra.current;
    if (ex.step === step && ex.scene === scene) return;
    ex.step = step;
    ex.scene = scene;
    const now = clock.current;
    for (const def of PARTS) {
      const st = state.current.get(def.id)!;
      const { pose, delay } = targetOf(scene, def, step, st.target);
      for (const k of KEYS) {
        if (pose[k] === st.target[k] && !st.pending[k]) continue;
        const wait = delay(k);
        if (wait > 0) st.pending[k] = { value: pose[k], at: now + wait };
        else {
          st.goal[k] = pose[k];
          delete st.pending[k];
        }
      }
      st.target = pose;
    }
    kick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, scene, kick]);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    for (const g of Array.from(layer.querySelectorAll<SVGGElement>(":scope > g[data-part]"))) {
      const paths: Record<string, SVGPathElement> = {};
      g.querySelectorAll<SVGPathElement>("path[data-r]").forEach((p) => (paths[p.dataset.r!] = p));
      const dots = Array.from(g.querySelectorAll<SVGCircleElement>("circle[data-dot]"));
      const labelEl = g.querySelector<SVGTextElement>("text[data-face-label]");
      const sideLabelEl = g.querySelector<SVGTextElement>("text[data-side-label]");
      parts.current.set(g.dataset.part!, { g, paths, dots, labelEl, sideLabelEl });
    }
    const initMap = new Map<string, Pose>(PARTS.map((d) => [d.id, current(d.id)]));
    sortParts(initMap, P);
    kick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const art = useMemo(() => benchArt(scene), [scene]);
  const renderedWires = useMemo(
    () =>
      wires.map((w) => ({
        ...w,
        d: wirePathOf(
          w.points.map((pt) => iso(pt, P)),
          w.smooth ?? 8,
        ),
        ends: w.points.length ? [iso(w.points[0]!, P), iso(w.points[w.points.length - 1]!, P)] : [],
      })),
    [wires, P],
  );

  const interactiveSet = useMemo(
    () => (interactiveParts ? new Set(interactiveParts) : null),
    [interactiveParts],
  );

  const handleHover = (id: string | null) => {
    if (hoveredId.current === id) return;
    hoveredId.current = id;
    onPartHoverRef.current?.(id);
    kick();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!orbitEnabled.current || e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      az: orbitTarget.current.az,
      el: orbitTarget.current.el,
    };
    rootRef.current?.setAttribute("data-dragging", "");
    tiltTarget.current = { rx: 0, ry: 0 };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current && orbitEnabled.current) {
      const dx = e.clientX - dragRef.current.x;
      const dy = e.clientY - dragRef.current.y;
      orbitTarget.current = {
        az: clamp(dragRef.current.az - dx * 0.25, 18, 72),
        el: clamp(dragRef.current.el + dy * 0.2, 16, 52),
      };
      kick();
      return;
    }
    if (!tiltEnabled.current || !rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    tiltTarget.current = { rx: -ny * 3.2, ry: nx * 4.2 };
    kick();
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    try {
      e.currentTarget.releasePointerCapture?.(dragRef.current.id);
    } catch {
      // ignore
    }
    dragRef.current = null;
    rootRef.current?.removeAttribute("data-dragging");
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    endDrag(e);
    handleHover(null);
    if (tiltEnabled.current) {
      tiltTarget.current = { rx: 0, ry: 0 };
      kick();
    }
  };

  const handleDoubleClick = () => {
    if (!orbitEnabled.current) return;
    orbitTarget.current = { az: baseAz, el: baseEl };
    kick();
  };

  const markup = useMemo(
    () => (
      <svg className="isx-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} focusable="false">
        <defs>
          <pattern id={hatchId} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="5" className="isx-hatch" />
          </pattern>
        </defs>

        <g ref={benchRef} style={{ display: showBench ? undefined : "none" }}>
          <path data-b="halo" className="isx-halo" d={art.halo} />
          {art.feet.map((f, i) => (
            <StaticSolid key={i} paths={f} tone="base" dataBenchPart={`foot-${i}`} />
          ))}
          <StaticSolid paths={art.top} tone="base" dataBenchPart="top" />
          <path data-b="grid" className="isx-ln isx-grid" d={art.grid} />
          <path data-b="groove" className="isx-ln isx-faint" d={art.groove} />
          <path data-b="ticks-minor" className="isx-ln isx-faint" d={art.ticks.minor} />
          <path data-b="ticks-major" className="isx-ln isx-mid" d={art.ticks.major} />
          {art.screws.map(([x, y], i) => (
            <g key={i} data-b={`screw-${i}`}>
              <circle className="isx-screw-ring" cx={x} cy={y} r={2.2} />
              <circle className="isx-screw" cx={x} cy={y} r={0.75} />
            </g>
          ))}
          <g className="isx-shadows">
            {PARTS.map((def) => {
              const p = initialPose(scene, def, step);
              const sd = shadowPathOf(def, p, scene.BZ, P);
              const lift = Math.max(0, p.z - scene.BZ);
              const so = Math.min(1, p.o) * Math.max(0, 1 - lift / 36);
              return (
                <path
                  key={def.id}
                  ref={(el) => {
                    if (el) shadowRefs.current.set(def.id, el);
                    else shadowRefs.current.delete(def.id);
                  }}
                  className="isx-contact-shadow"
                  d={sd}
                  opacity={so}
                  style={{ display: sd && so > 0.02 ? undefined : "none" }}
                />
              );
            })}
          </g>
        </g>

        {renderedWires.map((w) => (
          <g
            key={w.id}
            ref={(el) => {
              if (el) wireRefs.current.set(w.id, el);
              else wireRefs.current.delete(w.id);
            }}
            opacity={w.steps.includes(step) ? 1 : 0}
          >
            <path className="isx-ln isx-wire-base" d={w.d} />
            <path
              className="isx-ln isx-wire-flow"
              data-tone={w.tone ?? "brand"}
              data-reverse={w.reverse ? "" : undefined}
              d={w.d}
            />
            {w.packet !== false && w.d ? (
              <circle className="isx-wire-packet" data-tone={w.tone ?? "brand"} r={2.6}>
                <animateMotion
                  dur="1.9s"
                  repeatCount="indefinite"
                  path={w.d}
                  keyPoints={w.reverse ? "1;0" : "0;1"}
                  keyTimes="0;1"
                  calcMode="linear"
                />
              </circle>
            ) : null}
            {w.ends.map(([x, y], i) => (
              <circle key={i} className="isx-wire-end" cx={x} cy={y} r={2.2} />
            ))}
          </g>
        ))}

        <g ref={layerRef}>
          {PARTS.map((def) => {
            const p = initialPose(scene, def, step);
            const solid = solidOf(def, p, P);
            const clickable = Boolean(onPartClick) && (!interactiveSet || interactiveSet.has(def.id));
            const hoverable = clickable || Boolean(def.tooltip);
            const dotCoords = dotsOf(def, p, P);
            return (
              <g
                key={def.id}
                data-part={def.id}
                data-c={def.tone}
                data-blink={def.blink ? "" : undefined}
                data-interactive={clickable ? "" : undefined}
                data-active={activePart === def.id ? "" : undefined}
                className={clickable ? "isx-part-interactive" : undefined}
                role={clickable ? "button" : undefined}
                tabIndex={clickable ? 0 : undefined}
                aria-label={clickable ? (def.ariaLabel ?? def.label ?? def.id) : undefined}
                opacity={p.o}
                style={{ display: solid ? undefined : "none" }}
                onClick={clickable ? () => onPartClickRef.current?.(def.id) : undefined}
                onMouseEnter={hoverable ? () => handleHover(def.id) : undefined}
                onMouseLeave={hoverable ? () => handleHover(null) : undefined}
                onFocus={hoverable ? () => handleHover(def.id) : undefined}
                onBlur={hoverable ? () => handleHover(null) : undefined}
                onKeyDown={
                  clickable
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onPartClickRef.current?.(def.id);
                        }
                      }
                    : undefined
                }
              >
                <SolidMarkup paths={solid} hatchId={def.hatch ? hatchId : undefined} />
                {def.knurl ? (
                  <path data-r="knurl" className="isx-ln isx-faint" d={knurlOf(def, p, P)} />
                ) : null}
                {def.glow ? <path data-r="glow" className="isx-glow" d={solid?.top ?? ""} opacity={p.g} /> : null}
                {dotCoords.map(([cx, cy], idx) => (
                  <circle
                    key={idx}
                    data-dot={idx}
                    cx={cx}
                    cy={cy}
                    r={1.35}
                    className={def.dots?.glow ? "isx-glow" : "isx-dot"}
                  />
                ))}
                {def.label ? (
                  <text
                    data-face-label=""
                    className="isx-face-label"
                    transform={labelMatrixOf(p, P)}
                    fontSize={def.labelSize ?? 8.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {def.label}
                  </text>
                ) : null}
                {def.sideLabel ? (
                  <text
                    data-side-label=""
                    className="isx-side-label"
                    transform={sideLabelMatrixOf(def, p, P)}
                    fontSize={def.sideLabelSize ?? 8.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {def.sideLabel}
                  </text>
                ) : null}
              </g>
            );
          })}
        </g>
      </svg>
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const pills = scene.callouts.map((c) => {
    const host = PART_BY_ID.get(c.part);
    if (!host) return null;
    const [sx, sy] = topCenter(initialPose(scene, host, step), P);
    const on = c.steps.includes(step);
    return (
      <div
        key={c.id}
        ref={(el) => {
          if (el) pillRefs.current.set(c.id, el);
          else pillRefs.current.delete(c.id);
        }}
        className="isx-pill"
        data-tone={c.tone}
        style={
          {
            left: `${(sx / W) * 100}%`,
            top: `${(sy / H) * 100}%`,
            opacity: on ? 1 : 0,
            visibility: on ? "visible" : "hidden",
            "--stem": `${c.stem ?? 30}px`,
          } as React.CSSProperties
        }
      >
        <span>{c.text}</span>
      </div>
    );
  });

  return (
    <div
      ref={rootRef}
      className={`isx ${className ?? ""}`}
      data-orbit={orbit ? "" : undefined}
      style={{ aspectRatio: `${W} / ${H}`, width: `min(100%, calc(72dvh * ${W / H}))` }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={handlePointerLeave}
      onDoubleClick={handleDoubleClick}
    >
      <div ref={stageRef} className="isx-stage">
        {markup}
        <div className="isx-pills" aria-hidden="true">
          {pills}
          <div
            ref={tooltipRef}
            className="isx-tooltip"
            style={{ opacity: 0, visibility: "hidden" }}
          />
        </div>
      </div>
    </div>
  );
}

/** Alias retrocompatível com o nome original do kit */
export const BenchFigure = IsometricBench;

function fade(sp: Spring, target: number, dt: number, calm: boolean, k = 170, c = 26) {
  if (sp.at === target && sp.rate === 0) return false;
  if (calm) {
    sp.at = target;
    sp.rate = 0;
    return false;
  }
  const steps = Math.max(Math.ceil(dt * 240), 1);
  const slice = dt / steps;
  for (let i = 0; i < steps; i++) {
    sp.rate += (target - sp.at) * k * slice - sp.rate * c * slice;
    sp.at += sp.rate * slice;
  }
  if (Math.abs(target - sp.at) < 2e-3 && Math.abs(sp.rate) < 2e-3) {
    sp.at = target;
    sp.rate = 0;
    return false;
  }
  return true;
}
