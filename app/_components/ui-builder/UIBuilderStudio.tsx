"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Crosshair,
  Lock,
  PanelLeft,
  PanelRight,
  PenTool,
  Play,
  Sparkles,
} from "lucide-react";
import ConfirmDialog from "@/components/confirm/ConfirmDialog";
import toast from "@/components/Toast";
import { cn } from "@/utils/cn";
import {
  alignElements,
  autoArrangeElements,
  cloneElements,
  deepClone,
  distributeElements,
  expandGroups,
  getSelectionBounds,
  groupElements,
  matchElementSize,
  moveLayer,
  normalizeCanvasConfig,
  reorderLayer,
  ungroupElements,
  type AlignMode,
} from "./canvas-actions";
import {
  DND_COMPONENT_MIME,
  UICatalogSidebar,
  UILayersPanel,
  UIShortcutsModal,
} from "./CanvasPanels";
import {
  CATALOG_BY_TYPE,
  COMPOSITE_BLOCKS,
  createCatalogElement,
  resolveIcon,
  STUDIO_PRESETS,
} from "./catalog-and-defaults";
import EasyCatalogSidebar, { DND_COMPOSITE_MIME } from "./EasyCatalogSidebar";
import ElementQuickBar from "./ElementQuickBar";
import ElementRenderer, { getEditablePrimaryPropKey } from "./ElementRenderer";
import { generateTsxCode } from "./tsx-generator";
import type {
  UICanvasConfig,
  UICanvasElement,
  UICodeExportMode,
  UIComponentType,
  UICompositeBlockDefinition,
  UIStudioMode,
} from "./types";
import UIBuilderInspector from "./UIBuilderInspector";
import UIJsonEditorModal from "./UIJsonEditorModal";
import {
  CANVAS_PAD,
  EXPERIENCE_MODE_KEY,
  getFriendlyTypeName,
  loadInitialExperienceMode,
  loadInitialStudioConfig,
  MAX_HISTORY,
  RESIZE_HANDLES,
  RULER_SIZE,
  STORAGE_KEY,
  subscribeNoop,
  type ContextMenuState,
  type InteractionSession,
} from "./studio/constants";
import { CanvasXRuler, CanvasYRuler } from "./studio/CanvasRulers";
import MultiSelectOverlay from "./studio/MultiSelectOverlay";
import StudioCodeMode from "./studio/StudioCodeMode";
import StudioContextMenu from "./studio/StudioContextMenu";
import StudioPreviewMode from "./studio/StudioPreviewMode";
import StudioStatusBar from "./studio/StudioStatusBar";
import StudioSubToolbar from "./studio/StudioSubToolbar";
import StudioTopBar from "./studio/StudioTopBar";
import { useStudioKeyboardShortcuts } from "./studio/useStudioKeyboardShortcuts";

function UIBuilderStudioCore() {
  const [config, setConfig] = useState<UICanvasConfig>(loadInitialStudioConfig);
  const [history, setHistory] = useState<{ past: UICanvasConfig[]; future: UICanvasConfig[] }>({
    past: [],
    future: [],
  });

  const [mode, setMode] = useState<UIStudioMode>("canvas");
  const [codeExportMode, setCodeExportMode] = useState<UICodeExportMode>("responsive");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [inlineEditId, setInlineEditId] = useState<string | null>(null);
  const [clipboard, setClipboard] = useState<UICanvasElement[]>([]);

  // Studio UI Toggles
  const [experienceMode, setExperienceMode] = useState<"easy" | "pro">(loadInitialExperienceMode);
  const [showAllCatalogInEasy, setShowAllCatalogInEasy] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showLeftCatalog, setShowLeftCatalog] = useState(true);
  const [showRightInspector, setShowRightInspector] = useState(true);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  useEffect(() => {
    try {
      window.localStorage.setItem(EXPERIENCE_MODE_KEY, experienceMode);
    } catch {
      // ignore storage errors
    }
  }, [experienceMode]);

  const isEasyMode = experienceMode === "easy";

  const announce = useCallback((msg: string) => {
    setLiveAnnouncement(msg);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      // Viewport-dependent initial state must be read after mount (SSR-safe)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowLeftCatalog(false);
      setShowRightInspector(false);
    }
  }, []);
  const [showFloatingLayers, setShowFloatingLayers] = useState(false);
  const [showWireframe, setShowWireframe] = useState(false);
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [presetsOpen, setPresetsOpen] = useState(false);
  const [presetsPos, setPresetsPos] = useState<{ top: number; left: number } | null>(null);

  // Viewport, Tool & Guides State
  const [activeTool, setActiveTool] = useState<"select" | "pan" | "draw">("select");
  const [drawToolType, setDrawToolType] = useState<UIComponentType | null>(null);
  const [keepDrawTool, setKeepDrawTool] = useState(false);
  const [drawRect, setDrawRect] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [draggingMeta, setDraggingMeta] = useState<{
    width: number;
    height: number;
    label: string;
  } | null>(null);
  const [spacePressed, setSpacePressed] = useState(false);
  const [zoom, setZoom] = useState<number>(0.85);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);
  const [snapGuides, setSnapGuides] = useState<{ x: number[]; y: number[] }>({ x: [], y: [] });
  const [marqueeRect, setMarqueeRect] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [dropPreview, setDropPreview] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
  } | null>(null);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);

  const viewportRef = useRef<HTMLDivElement>(null);
  const artboardRef = useRef<HTMLDivElement>(null);
  const presetsBtnRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sessionRef = useRef<InteractionSession | null>(null);
  const configRef = useRef<UICanvasConfig>(config);

  useEffect(() => {
    configRef.current = config;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota warnings
    }
  }, [config]);

  const updateConfig = useCallback(
    (updater: (prev: UICanvasConfig) => UICanvasConfig, commitHistory = true) => {
      setConfig((prev) => {
        const next = updater(prev);
        if (commitHistory) {
          setHistory((h) => ({
            past: [...h.past.slice(-(MAX_HISTORY - 1)), deepClone(prev)],
            future: [],
          }));
        }
        return next;
      });
    },
    [],
  );

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.past.length === 0) return h;
      const previous = h.past[h.past.length - 1];
      const currentSnapshot = deepClone(configRef.current);
      setConfig(previous);
      setSelectedIds([]);
      return {
        past: h.past.slice(0, -1),
        future: [currentSnapshot, ...h.future.slice(0, MAX_HISTORY - 1)],
      };
    });
  }, []);

  const handleRedo = useCallback(() => {
    setHistory((h) => {
      if (h.future.length === 0) return h;
      const next = h.future[0];
      const currentSnapshot = deepClone(configRef.current);
      setConfig(next);
      setSelectedIds([]);
      return {
        past: [...h.past.slice(-(MAX_HISTORY - 1)), currentSnapshot],
        future: h.future.slice(1),
      };
    });
  }, []);

  // Effective artboard height auto-grows when elements extend past initial fold
  const effectiveHeight = useMemo(() => {
    const maxElBottom = config.elements
      .filter((e) => !e.hidden)
      .reduce((acc, el) => Math.max(acc, el.y + el.height + config.marginBottom + 24), 0);
    return Math.max(config.height, maxElBottom);
  }, [config.elements, config.height, config.marginBottom]);

  const selectionBounds = useMemo(
    () => getSelectionBounds(config.elements, selectedIds),
    [config.elements, selectedIds],
  );

  const clientToCanvas = useCallback(
    (clientX: number, clientY: number): { x: number; y: number } => {
      const rect = artboardRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };
      return {
        x: Math.round((clientX - rect.left) / zoom),
        y: Math.round((clientY - rect.top) / zoom),
      };
    },
    [zoom],
  );

  const snapScalar = useCallback(
    (val: number) => {
      const step = config.snapGrid || 1;
      return step <= 1 ? Math.round(val) : Math.round(val / step) * step;
    },
    [config.snapGrid],
  );

  const fitZoomToViewport = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const horizontalChrome = isEasyMode ? 32 : RULER_SIZE + 32;
    const availW = Math.max(220, vp.clientWidth - horizontalChrome);
    const ratio = Math.min(1.25, Math.max(0.22, Number((availW / config.width).toFixed(2))));
    setZoom(ratio);
  }, [config.width, isEasyMode]);

  // Auto-fit artboard zoom on mobile viewports after mount so the canvas fits the screen
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      const frame = window.requestAnimationFrame(() => {
        fitZoomToViewport();
      });
      return () => window.cancelAnimationFrame(frame);
    }
  }, [fitZoomToViewport]);

  // Smart Magnetic Snap computation for dragging/resizing
  const computeSmartSnap = useCallback(
    (
      box: { x: number; y: number; width: number; height: number },
      ignoreIds: Set<string>,
      altBypass: boolean,
    ): { x: number; y: number; guidesX: number[]; guidesY: number[] } => {
      if (altBypass) {
        return { x: Math.round(box.x), y: Math.round(box.y), guidesX: [], guidesY: [] };
      }

      const threshold = Math.max(5, Math.round(6 / zoom));
      const xTargets: number[] = [
        config.marginLeft,
        Math.round(config.width / 2),
        config.width - config.marginRight,
        ...config.guides.x,
      ];
      const yTargets: number[] = [
        config.marginTop,
        config.height - config.marginBottom,
        ...config.guides.y,
      ];

      for (const other of config.elements) {
        if (other.hidden || ignoreIds.has(other.id)) continue;
        xTargets.push(other.x, Math.round(other.x + other.width / 2), other.x + other.width);
        yTargets.push(other.y, Math.round(other.y + other.height / 2), other.y + other.height);
      }

      let bestDx = Infinity;
      let snappedX = snapScalar(box.x);
      let matchedGuideX: number | null = null;
      const boxXAnchors = [
        { offset: 0, val: box.x },
        { offset: box.width / 2, val: box.x + box.width / 2 },
        { offset: box.width, val: box.x + box.width },
      ];

      for (const anchor of boxXAnchors) {
        for (const target of xTargets) {
          const diff = Math.abs(anchor.val - target);
          if (diff <= threshold && diff < bestDx) {
            bestDx = diff;
            snappedX = Math.round(target - anchor.offset);
            matchedGuideX = target;
          }
        }
      }

      let bestDy = Infinity;
      let snappedY = snapScalar(box.y);
      let matchedGuideY: number | null = null;
      const boxYAnchors = [
        { offset: 0, val: box.y },
        { offset: box.height / 2, val: box.y + box.height / 2 },
        { offset: box.height, val: box.y + box.height },
      ];

      for (const anchor of boxYAnchors) {
        for (const target of yTargets) {
          const diff = Math.abs(anchor.val - target);
          if (diff <= threshold && diff < bestDy) {
            bestDy = diff;
            snappedY = Math.round(target - anchor.offset);
            matchedGuideY = target;
          }
        }
      }

      return {
        x: Math.max(0, snappedX),
        y: Math.max(0, snappedY),
        guidesX: matchedGuideX !== null ? [matchedGuideX] : [],
        guidesY: matchedGuideY !== null ? [matchedGuideY] : [],
      };
    },
    [
      config.elements,
      config.guides.x,
      config.guides.y,
      config.height,
      config.marginBottom,
      config.marginLeft,
      config.marginRight,
      config.marginTop,
      config.width,
      snapScalar,
      zoom,
    ],
  );

  // ── Element Insertion & Actions ────────────────────────────────────────────
  const handleAddComponentAt = useCallback(
    (
      type: UIComponentType,
      targetX?: number,
      targetY?: number,
      targetW?: number,
      targetH?: number,
    ) => {
      const usableW = Math.max(240, config.width - config.marginLeft - config.marginRight);
      let nextX = targetX;
      let nextY = targetY;

      if (nextX === undefined || nextY === undefined) {
        const visible = config.elements.filter((e) => !e.hidden);
        const maxBottom =
          visible.length === 0
            ? config.marginTop
            : Math.max(...visible.map((e) => e.y + e.height)) + 16;
        nextX = config.marginLeft;
        nextY = snapScalar(maxBottom);
      } else {
        nextX = snapScalar(Math.max(0, Math.min(config.width - 80, nextX)));
        nextY = snapScalar(Math.max(0, nextY));
      }

      const created = createCatalogElement(type, nextX, nextY, config.componentIdPrefix);
      const meta = CATALOG_BY_TYPE[type];
      if (targetW !== undefined && targetH !== undefined) {
        created.width = Math.max(meta?.minWidth || 60, snapScalar(targetW));
        created.height = Math.max(meta?.minHeight || 36, snapScalar(targetH));
      } else if (created.width > usableW && targetX === undefined) {
        created.width = usableW;
      }

      updateConfig((prev) => ({
        ...prev,
        elements: [...prev.elements, created],
      }));
      setSelectedIds([created.id]);
      announce(`${getFriendlyTypeName(type)} adicionado à tela.`);
      if (mode !== "canvas") setMode("canvas");
    },
    [
      announce,
      config.componentIdPrefix,
      config.elements,
      config.marginLeft,
      config.marginRight,
      config.marginTop,
      config.width,
      mode,
      snapScalar,
      updateConfig,
    ],
  );

  const handleAddCompositeBlock = useCallback(
    (block: UICompositeBlockDefinition, targetX?: number, targetY?: number) => {
      const usableW = Math.max(320, config.width - config.marginLeft - config.marginRight);
      const visible = config.elements.filter((e) => !e.hidden);
      const startX = targetX !== undefined ? snapScalar(Math.max(0, targetX)) : config.marginLeft;
      const startY =
        targetY !== undefined
          ? snapScalar(Math.max(0, targetY))
          : visible.length === 0
            ? config.marginTop
            : snapScalar(Math.max(...visible.map((e) => e.y + e.height)) + 20);
      const built = block.build(startX, startY, usableW);
      updateConfig((prev) => ({
        ...prev,
        elements: [...prev.elements, ...built],
      }));
      setSelectedIds(built.map((b) => b.id));
      announce(`Seção ${block.name} adicionada à tela.`);
      toast.success(`Seção "${block.name}" adicionada!`);
    },
    [
      announce,
      config.elements,
      config.marginLeft,
      config.marginRight,
      config.marginTop,
      config.width,
      snapScalar,
      updateConfig,
    ],
  );

  const handleSelectDrawTool = useCallback((type: UIComponentType) => {
    setActiveTool((prevTool) => {
      if (prevTool === "draw" && drawToolType === type) {
        setDrawToolType(null);
        return "select";
      }
      setDrawToolType(type);
      return "draw";
    });
    setSelectedIds([]);
    setInlineEditId(null);
  }, [drawToolType]);

  const handleDuplicateSelected = useCallback(() => {
    if (selectedIds.length === 0) return;
    const idSet = new Set(selectedIds);
    const source = config.elements.filter((e) => idSet.has(e.id));
    if (source.length === 0) return;
    const step = Math.max(16, config.snapGrid * 2);
    const clones = cloneElements(source, step, step);
    updateConfig((prev) => ({
      ...prev,
      elements: [...prev.elements, ...clones],
    }));
    setSelectedIds(clones.map((c) => c.id));
  }, [config.elements, config.snapGrid, selectedIds, updateConfig]);

  const handleDeleteSelected = useCallback(() => {
    if (selectedIds.length === 0) return;
    const idSet = new Set(selectedIds);
    const unlockedTargets = config.elements.filter((e) => idSet.has(e.id) && !e.locked);
    if (unlockedTargets.length === 0) {
      toast.warning("Os elementos selecionados estão bloqueados (Ctrl+L para desbloquear).");
      return;
    }
    const removeSet = new Set(unlockedTargets.map((e) => e.id));
    updateConfig((prev) => ({
      ...prev,
      elements: prev.elements.filter((e) => !removeSet.has(e.id)),
    }));
    setSelectedIds((prev) => prev.filter((id) => !removeSet.has(id)));
  }, [config.elements, selectedIds, updateConfig]);

  const handleAlign = useCallback(
    (alignMode: AlignMode, forceArtboard = false) => {
      if (selectedIds.length === 0) return;
      const artboardUsable = {
        left: config.marginLeft,
        top: config.marginTop,
        right: config.width - config.marginRight,
        bottom: effectiveHeight - config.marginBottom,
      };
      updateConfig((prev) => ({
        ...prev,
        elements: alignElements(
          prev.elements,
          selectedIds,
          alignMode,
          artboardUsable,
          forceArtboard,
        ),
      }));
    },
    [
      config.marginBottom,
      config.marginLeft,
      config.marginRight,
      config.marginTop,
      config.width,
      effectiveHeight,
      selectedIds,
      updateConfig,
    ],
  );

  const handleDistribute = useCallback(
    (axis: "H" | "V") => {
      updateConfig((prev) => ({
        ...prev,
        elements: distributeElements(prev.elements, selectedIds, axis),
      }));
    },
    [selectedIds, updateConfig],
  );

  const handleMatchSize = useCallback(
    (dim: "W" | "H" | "BOTH") => {
      updateConfig((prev) => ({
        ...prev,
        elements: matchElementSize(prev.elements, selectedIds, dim),
      }));
    },
    [selectedIds, updateConfig],
  );

  const handleAutoArrange = useCallback(
    (direction: "row" | "column", gap: number, equalizeSize = false) => {
      const usableW = Math.max(240, config.width - config.marginLeft - config.marginRight);
      updateConfig((prev) => ({
        ...prev,
        elements: autoArrangeElements(prev.elements, selectedIds, direction, gap, {
          equalizeSize,
          rowWidth: equalizeSize ? usableW : undefined,
          startX: equalizeSize ? config.marginLeft : undefined,
        }),
      }));
    },
    [config.marginLeft, config.marginRight, config.width, selectedIds, updateConfig],
  );

  const handleGroup = useCallback(() => {
    if (selectedIds.length < 2) return;
    updateConfig((prev) => {
      const res = groupElements(prev.elements, selectedIds);
      return { ...prev, elements: res.elements };
    });
    toast.success(`${selectedIds.length} elementos agrupados!`);
  }, [selectedIds, updateConfig]);

  const handleUngroup = useCallback(() => {
    if (selectedIds.length === 0) return;
    updateConfig((prev) => ({
      ...prev,
      elements: ungroupElements(prev.elements, selectedIds),
    }));
    toast.info("Grupo desfeito.");
  }, [selectedIds, updateConfig]);

  const handleMoveLayer = useCallback(
    (dir: "UP" | "DOWN", extreme = false) => {
      updateConfig((prev) => ({
        ...prev,
        elements: moveLayer(prev.elements, selectedIds, dir, extreme),
      }));
    },
    [selectedIds, updateConfig],
  );

  const handlePasteAt = useCallback(
    (atX?: number, atY?: number) => {
      if (clipboard.length === 0) return;
      let clones: UICanvasElement[];
      if (atX !== undefined && atY !== undefined) {
        const minX = Math.min(...clipboard.map((c) => c.x));
        const minY = Math.min(...clipboard.map((c) => c.y));
        clones = cloneElements(clipboard, snapScalar(atX) - minX, snapScalar(atY) - minY);
      } else {
        clones = cloneElements(clipboard, 20, 20);
      }
      updateConfig((prev) => ({
        ...prev,
        elements: [...prev.elements, ...clones],
      }));
      setSelectedIds(clones.map((c) => c.id));
    },
    [clipboard, snapScalar, updateConfig],
  );

  // ── Global Mouse Move / Mouse Up Interaction Engine ────────────────────────
  useEffect(() => {
    const handleWindowMouseMove = (e: MouseEvent) => {
      const sess = sessionRef.current;
      if (!sess) return;

      const dxClient = e.clientX - sess.startClientX;
      const dyClient = e.clientY - sess.startClientY;
      if (!sess.hasMoved && Math.hypot(dxClient, dyClient) > 2) {
        sess.hasMoved = true;
      }

      if (sess.kind === "pan") {
        const vp = viewportRef.current;
        if (vp && sess.scrollStartLeft !== undefined && sess.scrollStartTop !== undefined) {
          vp.scrollLeft = sess.scrollStartLeft - dxClient;
          vp.scrollTop = sess.scrollStartTop - dyClient;
        }
        return;
      }

      const pt = clientToCanvas(e.clientX, e.clientY);
      setMousePos(pt);

      if (sess.kind === "guide" && sess.guideAxis) {
        const coord = sess.guideAxis === "x" ? Math.max(0, pt.x) : Math.max(0, pt.y);
        setConfig((prev) => {
          const list = [...prev.guides[sess.guideAxis!]];
          if (sess.guideIndex !== undefined && sess.guideIndex < list.length) {
            list[sess.guideIndex] = coord;
          }
          return {
            ...prev,
            guides: {
              ...prev.guides,
              [sess.guideAxis!]: list,
            },
          };
        });
        return;
      }

      if (sess.kind === "draw") {
        const x = snapScalar(Math.max(0, Math.min(sess.startCanvasX, pt.x)));
        const y = snapScalar(Math.max(0, Math.min(sess.startCanvasY, pt.y)));
        const x2 = snapScalar(Math.max(0, Math.max(sess.startCanvasX, pt.x)));
        const y2 = snapScalar(Math.max(0, Math.max(sess.startCanvasY, pt.y)));
        setDrawRect({
          x,
          y,
          width: Math.max(12, x2 - x),
          height: Math.max(12, y2 - y),
        });
        return;
      }

      if (sess.kind === "marquee") {
        const x = Math.min(sess.startCanvasX, pt.x);
        const y = Math.min(sess.startCanvasY, pt.y);
        const width = Math.abs(pt.x - sess.startCanvasX);
        const height = Math.abs(pt.y - sess.startCanvasY);
        setMarqueeRect({ x, y, width, height });

        const hits = sess.initialElements
          .filter(
            (el) =>
              !el.hidden &&
              !(el.locked && el.type === "container_panel") &&
              el.x < x + width &&
              el.x + el.width > x &&
              el.y < y + height &&
              el.y + el.height > y,
          )
          .map((el) => el.id);
        setSelectedIds(expandGroups(sess.initialElements, hits));
        return;
      }

      const dxCanvas = (e.clientX - sess.startClientX) / zoom;
      const dyCanvas = (e.clientY - sess.startClientY) / zoom;

      if (sess.kind === "move" && sess.targetIds && sess.initialBounds) {
        const movingSet = new Set(sess.targetIds);
        const rawGroupBox = {
          x: sess.initialBounds.minX + dxCanvas,
          y: sess.initialBounds.minY + dyCanvas,
          width: sess.initialBounds.width,
          height: sess.initialBounds.height,
        };
        const snapped = computeSmartSnap(rawGroupBox, movingSet, e.altKey);
        setSnapGuides({ x: snapped.guidesX, y: snapped.guidesY });

        const appliedDx = snapped.x - sess.initialBounds.minX;
        const appliedDy = snapped.y - sess.initialBounds.minY;

        setConfig((prev) => ({
          ...prev,
          elements: prev.elements.map((el) => {
            if (!movingSet.has(el.id) || el.locked) return el;
            const orig = sess.initialElements.find((o) => o.id === el.id);
            if (!orig) return el;
            return {
              ...el,
              x: Math.max(0, Math.round(orig.x + appliedDx)),
              y: Math.max(0, Math.round(orig.y + appliedDy)),
            };
          }),
        }));
        return;
      }

      if (sess.kind === "resize" && sess.targetIds?.[0] && sess.resizeDir) {
        const targetId = sess.targetIds[0];
        const orig = sess.initialElements.find((o) => o.id === targetId);
        if (!orig || orig.locked) return;
        const meta = CATALOG_BY_TYPE[orig.type];
        const minW = meta?.minWidth || 40;
        const minH = meta?.minHeight || 28;
        const dir = sess.resizeDir;

        let nextX = orig.x;
        let nextY = orig.y;
        let nextW = orig.width;
        let nextH = orig.height;

        if (dir.includes("e")) {
          nextW = Math.max(minW, e.altKey ? orig.width + dxCanvas : snapScalar(orig.width + dxCanvas));
        }
        if (dir.includes("s")) {
          nextH = Math.max(minH, e.altKey ? orig.height + dyCanvas : snapScalar(orig.height + dyCanvas));
        }
        if (dir.includes("w")) {
          const candX = e.altKey ? orig.x + dxCanvas : snapScalar(orig.x + dxCanvas);
          const maxLeft = orig.x + orig.width - minW;
          nextX = Math.max(0, Math.min(maxLeft, candX));
          nextW = orig.width + (orig.x - nextX);
        }
        if (dir.includes("n")) {
          const candY = e.altKey ? orig.y + dyCanvas : snapScalar(orig.y + dyCanvas);
          const maxTop = orig.y + orig.height - minH;
          nextY = Math.max(0, Math.min(maxTop, candY));
          nextH = orig.height + (orig.y - nextY);
        }

        setConfig((prev) => ({
          ...prev,
          elements: prev.elements.map((el) =>
            el.id === targetId
              ? {
                  ...el,
                  x: Math.round(nextX),
                  y: Math.round(nextY),
                  width: Math.round(nextW),
                  height: Math.round(nextH),
                }
              : el,
          ),
        }));
        return;
      }

      if (
        sess.kind === "group_resize" &&
        sess.targetIds &&
        sess.initialBounds &&
        sess.resizeDir
      ) {
        const movingSet = new Set(sess.targetIds);
        const ib = sess.initialBounds;
        const dir = sess.resizeDir;

        let newLeft = ib.minX;
        let newTop = ib.minY;
        let newRight = ib.minX + ib.width;
        let newBottom = ib.minY + ib.height;

        if (dir.includes("e")) newRight = Math.max(ib.minX + 80, snapScalar(newRight + dxCanvas));
        if (dir.includes("s")) newBottom = Math.max(ib.minY + 60, snapScalar(newBottom + dyCanvas));
        if (dir.includes("w")) newLeft = Math.max(0, Math.min(newRight - 80, snapScalar(newLeft + dxCanvas)));
        if (dir.includes("n")) newTop = Math.max(0, Math.min(newBottom - 60, snapScalar(newTop + dyCanvas)));

        const scaleX = (newRight - newLeft) / Math.max(1, ib.width);
        const scaleY = (newBottom - newTop) / Math.max(1, ib.height);

        setConfig((prev) => ({
          ...prev,
          elements: prev.elements.map((el) => {
            if (!movingSet.has(el.id) || el.locked) return el;
            const orig = sess.initialElements.find((o) => o.id === el.id);
            if (!orig) return el;
            const meta = CATALOG_BY_TYPE[orig.type];
            return {
              ...el,
              x: Math.round(newLeft + (orig.x - ib.minX) * scaleX),
              y: Math.round(newTop + (orig.y - ib.minY) * scaleY),
              width: Math.max(meta?.minWidth || 40, Math.round(orig.width * scaleX)),
              height: Math.max(meta?.minHeight || 28, Math.round(orig.height * scaleY)),
            };
          }),
        }));
      }
    };

    const handleWindowMouseUp = (e: MouseEvent) => {
      const sess = sessionRef.current;
      if (!sess) return;

      if (sess.kind === "draw" && sess.drawType) {
        const pt = clientToCanvas(e.clientX, e.clientY);
        const rawW = Math.abs(pt.x - sess.startCanvasX);
        const rawH = Math.abs(pt.y - sess.startCanvasY);
        if (rawW >= 24 && rawH >= 20) {
          const x = Math.max(0, Math.min(sess.startCanvasX, pt.x));
          const y = Math.max(0, Math.min(sess.startCanvasY, pt.y));
          handleAddComponentAt(sess.drawType, x, y, rawW, rawH);
        } else {
          // Clique rápido sem arrastar: coloca no tamanho padrão centralizado no clique
          const meta = CATALOG_BY_TYPE[sess.drawType];
          const x = Math.max(0, sess.startCanvasX - Math.round((meta?.defaultWidth || 200) / 2));
          const y = Math.max(0, sess.startCanvasY - Math.round((meta?.defaultHeight || 60) / 2));
          handleAddComponentAt(sess.drawType, x, y);
        }
        if (!keepDrawTool) {
          setActiveTool("select");
          setDrawToolType(null);
        }
        sessionRef.current = null;
        setDrawRect(null);
        return;
      }

      if (
        sess.hasMoved &&
        (sess.kind === "move" ||
          sess.kind === "resize" ||
          sess.kind === "group_resize" ||
          sess.kind === "guide")
      ) {
        const snapshotBefore = {
          ...deepClone(configRef.current),
          elements: sess.initialElements,
        };
        setHistory((h) => ({
          past: [...h.past.slice(-(MAX_HISTORY - 1)), snapshotBefore],
          future: [],
        }));
      }

      sessionRef.current = null;
      setMarqueeRect(null);
      setDrawRect(null);
      setSnapGuides({ x: [], y: [] });
    };

    window.addEventListener("mousemove", handleWindowMouseMove);
    window.addEventListener("mouseup", handleWindowMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleWindowMouseMove);
      window.removeEventListener("mouseup", handleWindowMouseUp);
    };
  }, [clientToCanvas, computeSmartSnap, handleAddComponentAt, keepDrawTool, snapScalar, zoom]);

  // ── Ctrl + Wheel Precision Zoom on Viewport ────────────────────────────────
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.1 : 0.9;
        setZoom((z) => Math.min(5, Math.max(0.25, Number((z * factor).toFixed(2)))));
      }
    };
    vp.addEventListener("wheel", onWheel, { passive: false });
    return () => vp.removeEventListener("wheel", onWheel);
  }, [mode]);

  // ── Comprehensive Studio Keyboard Shortcuts ────────────────────────────────
  useStudioKeyboardShortcuts({
    config,
    selectedIds,
    activeTool,
    clipboard,
    inlineEditId,
    showJsonModal,
    spacePressed,
    setSpacePressed,
    setShowShortcutsModal,
    setActiveTool,
    setDrawToolType,
    setDrawRect,
    setContextMenu,
    setPresetsOpen,
    setSelectedIds,
    setClipboard,
    setZoom,
    updateConfig,
    handleUndo,
    handleRedo,
    handleDuplicateSelected,
    handleDeleteSelected,
    handleGroup,
    handleUngroup,
    handleMoveLayer,
    handlePasteAt,
    fitZoomToViewport,
  });

  // ── Export / Import Helpers ────────────────────────────────────────────────
  const generatedTsx = useMemo(
    () => generateTsxCode(config, codeExportMode),
    [config, codeExportMode],
  );

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${config.exportName || "lopes-ui-layout"}.canvas.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Layout JSON exportado!");
  };

  const handleDownloadTsx = () => {
    const blob = new Blob([generatedTsx], { type: "text/typescript" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${config.exportName || "LopesScreenPage"}.tsx`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Componente React (.tsx) baixado!");
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as unknown;
        const normalized = normalizeCanvasConfig(parsed, config);
        updateConfig(() => normalized);
        setSelectedIds([]);
        toast.success(`Layout "${normalized.title}" importado com sucesso!`);
      } catch {
        toast.error("Arquivo JSON inválido.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // ── Ruler Ticks Generator ──────────────────────────────────────────────────
  const xRulerTicks = useMemo(() => {
    const total = config.width + CANVAS_PAD * 2;
    const ticks: { pos: number; major: boolean; medium: boolean }[] = [];
    for (let px = 0; px <= total; px += 10) {
      ticks.push({ pos: px, major: px % 100 === 0, medium: px % 50 === 0 });
    }
    return ticks;
  }, [config.width]);

  const yRulerTicks = useMemo(() => {
    const total = effectiveHeight + CANVAS_PAD * 2;
    const ticks: { pos: number; major: boolean; medium: boolean }[] = [];
    for (let py = 0; py <= total; py += 10) {
      ticks.push({ pos: py, major: py % 100 === 0, medium: py % 50 === 0 });
    }
    return ticks;
  }, [effectiveHeight]);

  const isPanMode = activeTool === "pan" || spacePressed;
  const isDrawMode = activeTool === "draw" && Boolean(drawToolType) && !spacePressed;
  const artboardBgCls =
    config.background === "white"
      ? "bg-surface"
      : config.background === "zinc"
        ? "bg-surface-muted"
        : config.background === "transparent"
          ? "bg-[repeating-conic-gradient(#e4e4e7_0%_25%,transparent_0%_50%)] bg-[length:20px_20px]"
          : "bg-background";

  return (
    <div
      onClick={() => {
        if (contextMenu) setContextMenu(null);
      }}
      className={cn(
        "flex flex-col bg-surface-muted text-foreground overflow-hidden",
        isFullscreen ? "fixed inset-0 z-[500]" : "h-[calc(100dvh-3.5rem)] w-full",
      )}
    >
      {/* Accessible Live Region for Screen Readers */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Hidden JSON File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportJsonFile}
        className="hidden"
      />

      {/* 1. TOP STUDIO HEADER & PRESETS MENU */}
      <StudioTopBar
        config={config}
        mode={mode}
        isEasyMode={isEasyMode}
        presetsOpen={presetsOpen}
        presetsPos={presetsPos}
        presetsBtnRef={presetsBtnRef}
        fileInputRef={fileInputRef}
        showLeftCatalog={showLeftCatalog}
        showRightInspector={showRightInspector}
        isFullscreen={isFullscreen}
        setMode={setMode}
        setPresetsOpen={setPresetsOpen}
        setPresetsPos={setPresetsPos}
        setShowJsonModal={setShowJsonModal}
        setShowLeftCatalog={setShowLeftCatalog}
        setShowRightInspector={setShowRightInspector}
        setIsFullscreen={setIsFullscreen}
        setSelectedIds={setSelectedIds}
        setInlineEditId={setInlineEditId}
        setShowAllCatalogInEasy={setShowAllCatalogInEasy}
        setExperienceMode={setExperienceMode}
        updateConfig={updateConfig}
        handleDownloadJson={handleDownloadJson}
        announce={announce}
      />

      {/* 2. SECONDARY TOOLBAR (PAINT EASY BAR vs PRO CAD TOOLBAR) */}
      <StudioSubToolbar
        mode={mode}
        isEasyMode={isEasyMode}
        config={config}
        history={history}
        activeTool={activeTool}
        drawToolType={drawToolType}
        isDrawMode={isDrawMode}
        keepDrawTool={keepDrawTool}
        spacePressed={spacePressed}
        isPanMode={isPanMode}
        showFloatingLayers={showFloatingLayers}
        selectedIds={selectedIds}
        showWireframe={showWireframe}
        zoom={zoom}
        setActiveTool={setActiveTool}
        setDrawToolType={setDrawToolType}
        setKeepDrawTool={setKeepDrawTool}
        setShowFloatingLayers={setShowFloatingLayers}
        setShowWireframe={setShowWireframe}
        setShowShortcutsModal={setShowShortcutsModal}
        setZoom={setZoom}
        updateConfig={updateConfig}
        handleUndo={handleUndo}
        handleRedo={handleRedo}
        handleSelectDrawTool={handleSelectDrawTool}
        handleAddComponentAt={handleAddComponentAt}
        handleAlign={handleAlign}
        handleDistribute={handleDistribute}
        handleGroup={handleGroup}
        handleDuplicateSelected={handleDuplicateSelected}
        handleDeleteSelected={handleDeleteSelected}
        fitZoomToViewport={fitZoomToViewport}
      />

      {/* ═════════════════════════════════════════════════════════════════════
          3. MAIN WORKSPACE AREA (CANVAS 2D | PREVIEW INTERATIVO | CÓDIGO TSX)
         ═════════════════════════════════════════════════════════════════════ */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        {/* ─── MODE A: CANVAS 2D STUDIO ───────────────────────────────────── */}
        {mode === "canvas" && (
          <>
            {showLeftCatalog && (
              <>
                <div
                  className={cn(
                    "fixed inset-x-0 bottom-0 z-30 bg-black/40 backdrop-blur-[1px] lg:hidden",
                    isFullscreen ? "top-0" : "top-14",
                  )}
                  onClick={() => setShowLeftCatalog(false)}
                  aria-hidden="true"
                />
                <div
                  className={cn(
                    "fixed bottom-0 left-0 z-40 flex max-w-[88vw] lg:static lg:z-auto lg:h-full lg:max-w-none",
                    isFullscreen ? "top-0" : "top-14",
                  )}
                >
                  {isEasyMode && !showAllCatalogInEasy ? (
                    <EasyCatalogSidebar
                      activeDrawType={isDrawMode ? drawToolType : null}
                      onAddComponent={(type) => handleAddComponentAt(type)}
                      onSelectDrawTool={handleSelectDrawTool}
                      onAddCompositeBlock={(blk) => handleAddCompositeBlock(blk)}
                      onDragStartComponent={(type) => {
                        const meta = CATALOG_BY_TYPE[type];
                        setDraggingMeta({
                          width: meta?.defaultWidth || 240,
                          height: meta?.defaultHeight || 68,
                          label: getFriendlyTypeName(type),
                        });
                      }}
                      onDragStartComposite={(blockId) => {
                        const blk = COMPOSITE_BLOCKS.find((b) => b.id === blockId);
                        setDraggingMeta({
                          width: Math.min(680, config.width - config.marginLeft - config.marginRight),
                          height: 140,
                          label: blk ? `Seção: ${blk.name}` : "Seção Pronta",
                        });
                      }}
                      onDragEndCatalog={() => {
                        setDraggingMeta(null);
                        setDropPreview(null);
                      }}
                      onOpenFullCatalog={() => setShowAllCatalogInEasy(true)}
                      onClose={() => setShowLeftCatalog(false)}
                    />
                  ) : (
                    <div className="flex flex-col h-full">
                      {isEasyMode && showAllCatalogInEasy && (
                        <div className="px-2.5 py-1.5 border-r border-b border-brand-border bg-brand-soft flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-brand-soft-foreground">
                            Catálogo completo
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowAllCatalogInEasy(false)}
                            className="text-[11px] font-bold text-brand hover:underline cursor-pointer"
                          >
                            ← Voltar aos essenciais
                          </button>
                        </div>
                      )}
                      <UICatalogSidebar
                        onAddComponent={(type) => handleAddComponentAt(type)}
                        onAddCompositeBlock={(blk) => handleAddCompositeBlock(blk)}
                        onClose={() => setShowLeftCatalog(false)}
                      />
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Center 2D Viewport + Optional Pixel Rulers */}
            <div className="flex-1 min-w-0 flex flex-col relative overflow-hidden">
              {/* Floating Banner when Paint Draw Mode is active */}
              <AnimatePresence>
                {isDrawMode && drawToolType && (
                  <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-3 left-1/2 -translate-x-1/2 z-40 rounded-full bg-brand text-brand-foreground px-4 py-1.5 shadow-[var(--shadow-floating)] flex items-center gap-2.5 text-xs font-semibold select-none"
                  >
                    <PenTool size={13} />
                    <span>
                      Clique e arraste na tela para desenhar{" "}
                      <strong>{getFriendlyTypeName(drawToolType)}</strong> (ou só clique para colocar)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTool("select");
                        setDrawToolType(null);
                      }}
                      className="rounded-full bg-brand-foreground/20 hover:bg-brand-foreground/30 px-2 py-0.5 text-[11px] font-bold cursor-pointer transition-colors duration-150"
                    >
                      Sair (Esc)
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {showFloatingLayers && (
                <UILayersPanel
                  elements={config.elements}
                  selectedIds={selectedIds}
                  onSelect={(id, additive) => {
                    const expanded = expandGroups(config.elements, [id]);
                    if (additive) {
                      setSelectedIds((prev) =>
                        prev.includes(id)
                          ? prev.filter((x) => !expanded.includes(x))
                          : Array.from(new Set([...prev, ...expanded])),
                      );
                    } else {
                      setSelectedIds(expanded);
                    }
                  }}
                  onToggleHidden={(id) =>
                    updateConfig((prev) => ({
                      ...prev,
                      elements: prev.elements.map((e) =>
                        e.id === id ? { ...e, hidden: !e.hidden } : e,
                      ),
                    }))
                  }
                  onToggleLocked={(id) =>
                    updateConfig((prev) => ({
                      ...prev,
                      elements: prev.elements.map((e) =>
                        e.id === id ? { ...e, locked: !e.locked } : e,
                      ),
                    }))
                  }
                  onRename={(id, nextName) =>
                    updateConfig((prev) => ({
                      ...prev,
                      elements: prev.elements.map((e) =>
                        e.id === id ? { ...e, name: nextName } : e,
                      ),
                    }))
                  }
                  onDelete={(id) => {
                    updateConfig((prev) => ({
                      ...prev,
                      elements: prev.elements.filter((e) => e.id !== id),
                    }));
                    setSelectedIds((prev) => prev.filter((x) => x !== id));
                  }}
                  onReorder={(fromIdx, toIdx) =>
                    updateConfig((prev) => ({
                      ...prev,
                      elements: reorderLayer(prev.elements, fromIdx, toIdx),
                    }))
                  }
                  onClose={() => setShowFloatingLayers(false)}
                />
              )}

              {/* Scrollable CAD Surface with Sticky X & Y Pixel Rulers */}
              <div
                ref={viewportRef}
                onMouseDown={(e) => {
                  if (e.button === 1 || (e.button === 0 && isPanMode)) {
                    e.preventDefault();
                    sessionRef.current = {
                      kind: "pan",
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      startCanvasX: 0,
                      startCanvasY: 0,
                      initialElements: config.elements,
                      scrollStartLeft: viewportRef.current?.scrollLeft || 0,
                      scrollStartTop: viewportRef.current?.scrollTop || 0,
                      hasMoved: false,
                    };
                    return;
                  }
                  if (e.target === e.currentTarget) {
                    setSelectedIds([]);
                    setInlineEditId(null);
                  }
                }}
                onMouseLeave={() => setMousePos(null)}
                style={{
                  backgroundImage:
                    "radial-gradient(circle, rgba(161,161,170,0.35) 1px, transparent 1px)",
                  backgroundSize: "18px 18px",
                }}
                className={cn(
                  "flex-1 min-h-0 overflow-auto relative",
                  isPanMode
                    ? "cursor-grab active:cursor-grabbing"
                    : isDrawMode
                      ? "cursor-crosshair"
                      : "cursor-default",
                )}
              >
                {/* Sticky Top Row: Corner 'px' Box + Horizontal X Ruler (Pro mode only) */}
                {!isEasyMode && (
                  <CanvasXRuler
                    config={config}
                    zoom={zoom}
                    xRulerTicks={xRulerTicks}
                    selectionBounds={selectionBounds}
                    mousePos={mousePos}
                    clientToCanvas={clientToCanvas}
                    setConfig={setConfig}
                    sessionRef={sessionRef}
                  />
                )}

                {/* Body Row: Optional Sticky Left Vertical Y Ruler + Scaled Artboard */}
                <div className={cn("flex min-w-fit", isEasyMode && "justify-center")}>
                  {/* Sticky Vertical Y Ruler (Pro mode only) */}
                  {!isEasyMode && (
                    <CanvasYRuler
                      config={config}
                      effectiveHeight={effectiveHeight}
                      zoom={zoom}
                      yRulerTicks={yRulerTicks}
                      selectionBounds={selectionBounds}
                      mousePos={mousePos}
                      clientToCanvas={clientToCanvas}
                      setConfig={setConfig}
                      sessionRef={sessionRef}
                    />
                  )}

                  {/* Scroll-Safe Zoom Sizing Envelope */}
                  <div
                    style={{
                      width: (config.width + CANVAS_PAD * 2) * zoom,
                      height: (effectiveHeight + CANVAS_PAD * 2) * zoom,
                    }}
                    className="relative shrink-0"
                  >
                    <div
                      style={{
                        padding: CANVAS_PAD,
                        transform: `scale(${zoom})`,
                        transformOrigin: "top left",
                        width: config.width + CANVAS_PAD * 2,
                        height: effectiveHeight + CANVAS_PAD * 2,
                      }}
                    >
                      {/* Optional Simulated ERP App Shell Frame */}
                      {config.showShellChrome && (
                        <div
                          style={{ width: config.width }}
                          className="dark mb-1 rounded-t-[var(--radius-card)] border border-border bg-surface text-foreground px-4 py-2 flex items-center justify-between text-xs pointer-events-none"
                        >
                          <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                            <span className="ml-2 font-semibold text-foreground">
                              Lopes UI — Workspace Corporativo
                            </span>
                          </div>
                          <span className="font-mono text-[11px] text-muted-foreground">{config.route}</span>
                        </div>
                      )}

                      {/* ═══ THE 2D ARTBOARD SURFACE ═══ */}
                      <div
                        ref={artboardRef}
                        onMouseMove={(e) => {
                          setMousePos(clientToCanvas(e.clientX, e.clientY));
                        }}
                        onMouseDown={(e) => {
                          if (isPanMode || e.button !== 0) return;
                          if (isDrawMode && drawToolType) {
                            e.stopPropagation();
                            const pt = clientToCanvas(e.clientX, e.clientY);
                            setSelectedIds([]);
                            setInlineEditId(null);
                            setContextMenu(null);
                            setDrawRect({
                              x: snapScalar(Math.max(0, pt.x)),
                              y: snapScalar(Math.max(0, pt.y)),
                              width: 12,
                              height: 12,
                            });
                            sessionRef.current = {
                              kind: "draw",
                              drawType: drawToolType,
                              startClientX: e.clientX,
                              startClientY: e.clientY,
                              startCanvasX: pt.x,
                              startCanvasY: pt.y,
                              initialElements: deepClone(config.elements),
                              hasMoved: false,
                            };
                            return;
                          }
                          if (e.target === e.currentTarget) {
                            const pt = clientToCanvas(e.clientX, e.clientY);
                            if (!e.shiftKey) setSelectedIds([]);
                            setInlineEditId(null);
                            setContextMenu(null);
                            sessionRef.current = {
                              kind: "marquee",
                              startClientX: e.clientX,
                              startClientY: e.clientY,
                              startCanvasX: pt.x,
                              startCanvasY: pt.y,
                              initialElements: deepClone(config.elements),
                              hasMoved: false,
                            };
                          }
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          const pt = clientToCanvas(e.clientX, e.clientY);
                          setContextMenu({
                            clientX: e.clientX,
                            clientY: e.clientY,
                            canvasX: pt.x,
                            canvasY: pt.y,
                            targetId: null,
                          });
                        }}
                        onDragOver={(e) => {
                          const isComp = e.dataTransfer.types.includes(DND_COMPONENT_MIME);
                          const isComposite = e.dataTransfer.types.includes(DND_COMPOSITE_MIME);
                          if (isComp || isComposite) {
                            e.preventDefault();
                            e.dataTransfer.dropEffect = "copy";
                            const pt = clientToCanvas(e.clientX, e.clientY);
                            setMousePos(pt);
                            const previewW = draggingMeta?.width || 240;
                            const previewH = draggingMeta?.height || 68;
                            const dropX = snapScalar(Math.max(0, pt.x - Math.round(previewW / 2)));
                            const dropY = snapScalar(Math.max(0, pt.y - Math.round(previewH / 2)));
                            setDropPreview({
                              x: dropX,
                              y: dropY,
                              width: previewW,
                              height: previewH,
                              label: isEasyMode
                                ? `Soltar ${draggingMeta?.label || "bloco"} aqui`
                                : `Soltar ${draggingMeta?.label || "item"} em (${dropX}, ${dropY})`,
                            });
                          }
                        }}
                        onDragLeave={() => setDropPreview(null)}
                        onDrop={(e) => {
                          const compositeId = e.dataTransfer.getData(DND_COMPOSITE_MIME);
                          if (compositeId) {
                            e.preventDefault();
                            setDropPreview(null);
                            setDraggingMeta(null);
                            const blk = COMPOSITE_BLOCKS.find((b) => b.id === compositeId);
                            if (blk) {
                              const pt = clientToCanvas(e.clientX, e.clientY);
                              handleAddCompositeBlock(blk, config.marginLeft, Math.max(0, pt.y - 32));
                            }
                            return;
                          }
                          const rawType = e.dataTransfer.getData(DND_COMPONENT_MIME) as UIComponentType;
                          setDropPreview(null);
                          setDraggingMeta(null);
                          if (!rawType || !(rawType in CATALOG_BY_TYPE)) return;
                          e.preventDefault();
                          const pt = clientToCanvas(e.clientX, e.clientY);
                          const entry = CATALOG_BY_TYPE[rawType];
                          handleAddComponentAt(
                            rawType,
                            Math.max(0, pt.x - Math.round(entry.defaultWidth / 2)),
                            Math.max(0, pt.y - Math.round(entry.defaultHeight / 2)),
                          );
                        }}
                        style={{
                          width: config.width,
                          height: effectiveHeight,
                        }}
                        className={cn(
                          "relative rounded-[var(--radius-card)] shadow-[var(--shadow-floating)] ring-1 ring-border transition-shadow",
                          isDrawMode && "cursor-crosshair",
                          artboardBgCls,
                        )}
                      >
                        {/* Artboard Dimension Label Above Top-Left */}
                        {!isEasyMode && (
                          <div className="absolute -top-6 left-0 flex items-center gap-2 text-[11px] font-mono text-muted-foreground pointer-events-none select-none">
                            <span className="font-semibold text-foreground">
                              {config.title}
                            </span>
                            <span>·</span>
                            <span>
                              {config.width} × {effectiveHeight} px
                            </span>
                          </div>
                        )}

                        {/* 12-Column Responsive Layout Grid Overlay */}
                        {config.layoutGrid.enabled && (
                          <div
                            style={{
                              left: config.marginLeft,
                              right: config.marginRight,
                              top: 0,
                              bottom: 0,
                              gap: config.layoutGrid.gutter,
                              gridTemplateColumns: `repeat(${config.layoutGrid.columns}, minmax(0, 1fr))`,
                            }}
                            className="absolute grid pointer-events-none z-[1]"
                          >
                            {Array.from({ length: config.layoutGrid.columns }).map((_, colIdx) => (
                              <div
                                key={colIdx}
                                className="h-full bg-rose-500/[0.05] dark:bg-rose-400/[0.06] border-x border-rose-400/20"
                              />
                            ))}
                          </div>
                        )}

                        {/* Dashed Usable Margin Guides (Pro mode only) */}
                        {!isEasyMode &&
                          config.showMargins &&
                          (config.marginLeft > 0 ||
                            config.marginRight > 0 ||
                            config.marginTop > 0 ||
                            config.marginBottom > 0) && (
                            <div
                              style={{
                                left: config.marginLeft,
                                top: config.marginTop,
                                right: config.marginRight,
                                bottom: config.marginBottom,
                              }}
                              className="absolute border border-dashed border-sky-400/50 dark:border-sky-500/35 pointer-events-none z-[2]"
                            />
                          )}

                        {/* Fold Indicator when elements expand past initial artboard height (Pro mode only) */}
                        {!isEasyMode && effectiveHeight > config.height && (
                          <div
                            style={{ top: config.height }}
                            className="absolute inset-x-0 border-t border-dashed border-amber-400/80 pointer-events-none z-[3]"
                          >
                            <span className="absolute right-2 -top-4 rounded bg-warning-soft px-1.5 py-0.5 font-mono text-[9px] text-warning-soft-foreground">
                              Dobra inicial ({config.height}px)
                            </span>
                          </div>
                        )}

                        {/* Empty Artboard Onboarding Prompt */}
                        {config.elements.filter((e) => !e.hidden).length === 0 && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center pointer-events-none">
                            <div className="pointer-events-auto rounded-[var(--radius-overlay)] border-2 border-dashed border-border-strong bg-surface/90 backdrop-blur-xs px-8 py-8 max-w-lg space-y-4 shadow-[var(--shadow-card)]">
                              <div className="h-12 w-12 rounded-[var(--radius-overlay)] bg-brand-soft text-brand-soft-foreground flex items-center justify-center mx-auto">
                                <Sparkles size={24} />
                              </div>
                              <div className="space-y-1.5">
                                <p className="text-base font-bold text-foreground">
                                  Sua tela está prontinha para começar!
                                </p>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                  <strong>Arraste</strong> qualquer bloco da esquerda para cá,{" "}
                                  <strong>escolha uma forma lá em cima e desenhe na tela</strong> (como no Paint), ou escolha um modelo pronto abaixo:
                                </p>
                              </div>
                              <div className="grid grid-cols-2 gap-2 pt-1">
                                {STUDIO_PRESETS.slice(0, 4).map((preset) => {
                                  const PIcon = resolveIcon(preset.iconName);
                                  return (
                                    <button
                                      key={preset.id}
                                      type="button"
                                      onClick={() => {
                                        updateConfig(() => deepClone(preset.config));
                                        setSelectedIds([]);
                                        toast.success(`Modelo "${preset.name}" carregado!`);
                                      }}
                                      className="flex items-center gap-2 rounded-[var(--radius-card)] border border-border bg-surface hover:border-brand-border hover:bg-brand-soft/50 p-2.5 text-left transition-colors duration-150 cursor-pointer active:scale-95"
                                    >
                                      <span className="h-7 w-7 rounded-[var(--radius-control)] bg-brand-soft text-brand-soft-foreground flex items-center justify-center shrink-0">
                                        <PIcon size={14} />
                                      </span>
                                      <span className="text-xs font-semibold text-foreground truncate">
                                        {preset.name}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* ═══ RENDER ALL VISIBLE 2D ELEMENTS ═══ */}
                        {config.elements.map((el, zIdx) => {
                          if (el.hidden) return null;
                          const isSelected = selectedIds.includes(el.id);
                          const isSingleSelected = isSelected && selectedIds.length === 1;
                          const isHovered = hoveredId === el.id && !isSelected;

                          return (
                            <div
                              key={el.id}
                              style={{
                                left: el.x,
                                top: el.y,
                                width: el.width,
                                height: el.height,
                                zIndex: 10 + zIdx,
                              }}
                              onMouseEnter={() => setHoveredId(el.id)}
                              onMouseLeave={() =>
                                setHoveredId((prev) => (prev === el.id ? null : prev))
                              }
                              onTouchStart={(e) => {
                                if (isPanMode || isDrawMode) return;
                                e.stopPropagation();
                                const groupExpanded = expandGroups(config.elements, [el.id]);
                                setSelectedIds(groupExpanded);
                              }}
                              onMouseDown={(e) => {
                                if (isPanMode || e.button !== 0) return;
                                // Allow drawing a new component on top of existing elements (Paint-style!)
                                if (isDrawMode && drawToolType) {
                                  return;
                                }

                                // Locked background container passthrough -> allows marquee selection inside locked frames!
                                if (el.locked && el.type === "container_panel" && !e.shiftKey) {
                                  e.stopPropagation();
                                  const pt = clientToCanvas(e.clientX, e.clientY);
                                  setSelectedIds([]);
                                  sessionRef.current = {
                                    kind: "marquee",
                                    startClientX: e.clientX,
                                    startClientY: e.clientY,
                                    startCanvasX: pt.x,
                                    startCanvasY: pt.y,
                                    initialElements: deepClone(config.elements),
                                    hasMoved: false,
                                  };
                                  return;
                                }

                                e.stopPropagation();
                                setContextMenu(null);
                                if (inlineEditId && inlineEditId !== el.id) {
                                  setInlineEditId(null);
                                }

                                const groupExpanded = expandGroups(config.elements, [el.id]);
                                let nextSelection: string[];

                                if (e.shiftKey) {
                                  nextSelection = isSelected
                                    ? selectedIds.filter((id) => !groupExpanded.includes(id))
                                    : Array.from(new Set([...selectedIds, ...groupExpanded]));
                                  setSelectedIds(nextSelection);
                                  return;
                                }

                                nextSelection = isSelected ? selectedIds : groupExpanded;
                                setSelectedIds(nextSelection);

                                if (el.locked) return;

                                const bounds = getSelectionBounds(config.elements, nextSelection);
                                const pt = clientToCanvas(e.clientX, e.clientY);
                                sessionRef.current = {
                                  kind: "move",
                                  startClientX: e.clientX,
                                  startClientY: e.clientY,
                                  startCanvasX: pt.x,
                                  startCanvasY: pt.y,
                                  targetIds: nextSelection,
                                  initialElements: deepClone(config.elements),
                                  initialBounds: bounds || {
                                    minX: el.x,
                                    minY: el.y,
                                    width: el.width,
                                    height: el.height,
                                  },
                                  hasMoved: false,
                                };
                              }}
                              onDoubleClick={(e) => {
                                e.stopPropagation();
                                if (el.locked) return;
                                if (getEditablePrimaryPropKey(el.type)) {
                                  setInlineEditId(el.id);
                                }
                              }}
                              onContextMenu={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const expanded = expandGroups(config.elements, [el.id]);
                                if (!selectedIds.includes(el.id)) {
                                  setSelectedIds(expanded);
                                }
                                const pt = clientToCanvas(e.clientX, e.clientY);
                                setContextMenu({
                                  clientX: e.clientX,
                                  clientY: e.clientY,
                                  canvasX: pt.x,
                                  canvasY: pt.y,
                                  targetId: el.id,
                                });
                              }}
                              className={cn(
                                "absolute group/el",
                                isDrawMode
                                  ? "cursor-crosshair"
                                  : !isPanMode && (el.locked ? "cursor-default" : "cursor-move"),
                                isSelected &&
                                  (el.locked
                                    ? "ring-2 ring-warning"
                                    : "ring-2 ring-brand"),
                                isHovered && !isDrawMode && "ring-1 ring-brand/80",
                                showWireframe &&
                                  !isSelected &&
                                  "outline-1 outline-dashed outline-brand/60",
                              )}
                            >
                              {/* Render Actual Lopes UI Component */}
                              <ElementRenderer
                                element={el}
                                interactive={false}
                                isInlineEditing={inlineEditId === el.id}
                                onCommitInlineText={(nextVal) => {
                                  const key = getEditablePrimaryPropKey(el.type);
                                  if (key) {
                                    updateConfig((prev) => ({
                                      ...prev,
                                      elements: prev.elements.map((item) =>
                                        item.id === el.id
                                          ? { ...item, props: { ...item.props, [key]: nextVal } }
                                          : item,
                                      ),
                                    }));
                                  }
                                  setInlineEditId(null);
                                }}
                                onCancelInlineEdit={() => setInlineEditId(null)}
                              />

                              {/* X-Ray Wireframe RBAC Tag */}
                              {showWireframe && (
                                <div className="dark absolute left-1 top-1 z-30 rounded bg-surface/90 border border-brand-border px-1.5 py-0.5 font-mono text-[9px] text-brand-soft-foreground pointer-events-none">
                                  {el.componentId || el.type}
                                </div>
                              )}

                              {/* Single Selection Floating Quick Bar (Easy) or Coordinate Pill (Pro) & 8-Way Resize Handles */}
                              {isSingleSelected && (
                                <>
                                  {isEasyMode ? (
                                    <ElementQuickBar
                                      element={el}
                                      friendlyLabel={getFriendlyTypeName(el.type)}
                                      canEditInline={Boolean(getEditablePrimaryPropKey(el.type))}
                                      onStartInlineEdit={() => setInlineEditId(el.id)}
                                      onChangeBackground={(bg) =>
                                        updateConfig((prev) => ({
                                          ...prev,
                                          elements: prev.elements.map((item) =>
                                            item.id === el.id
                                              ? {
                                                  ...item,
                                                  style: { ...(item.style || {}), background: bg },
                                                }
                                              : item,
                                          ),
                                        }))
                                      }
                                      onBringToFront={() => handleMoveLayer("UP", true)}
                                      onSendToBack={() => handleMoveLayer("DOWN", true)}
                                      onDuplicate={handleDuplicateSelected}
                                      onDelete={handleDeleteSelected}
                                    />
                                  ) : (
                                    <div
                                      className={cn(
                                        "absolute -top-6 left-0 z-40 rounded-[var(--radius-control)] px-2 py-0.5 font-mono text-[10px] font-semibold shadow-[var(--shadow-control)] whitespace-nowrap pointer-events-none flex items-center gap-1.5",
                                        el.locked
                                          ? "bg-warning text-warning-foreground"
                                          : "bg-brand text-brand-foreground",
                                      )}
                                    >
                                      {el.locked && <Lock size={9} />}
                                      <span>{el.name}</span>
                                      <span className="opacity-80">
                                        · {el.x},{el.y} · {el.width}×{el.height}
                                      </span>
                                    </div>
                                  )}

                                  {!el.locked &&
                                    RESIZE_HANDLES.map((h) => (
                                      <div
                                        key={h.dir}
                                        style={{ cursor: h.cursor }}
                                        onTouchStart={(e) => {
                                if (isPanMode || isDrawMode) return;
                                e.stopPropagation();
                                const groupExpanded = expandGroups(config.elements, [el.id]);
                                setSelectedIds(groupExpanded);
                              }}
                              onMouseDown={(e) => {
                                          e.stopPropagation();
                                          e.preventDefault();
                                          const pt = clientToCanvas(e.clientX, e.clientY);
                                          sessionRef.current = {
                                            kind: "resize",
                                            resizeDir: h.dir,
                                            startClientX: e.clientX,
                                            startClientY: e.clientY,
                                            startCanvasX: pt.x,
                                            startCanvasY: pt.y,
                                            targetIds: [el.id],
                                            initialElements: deepClone(config.elements),
                                            hasMoved: false,
                                          };
                                        }}
                                        className={cn(
                                          "absolute z-50 border-2 border-brand bg-surface shadow-[var(--shadow-control)] hover:scale-125 transition-transform touch-none select-none",
                                          isEasyMode
                                            ? "h-3.5 w-3.5 rounded-full"
                                            : "h-3 w-3 rounded-xs",
                                          h.posCls,
                                        )}
                                      />
                                    ))}
                                </>
                              )}
                            </div>
                          );
                        })}

                        {/* Multi-Selection Group Bounding Box + Resize + Floating Bar */}
                        <MultiSelectOverlay
                          config={config}
                          selectedIds={selectedIds}
                          selectionBounds={selectionBounds}
                          clientToCanvas={clientToCanvas}
                          sessionRef={sessionRef}
                          handleAlign={handleAlign}
                          handleAutoArrange={handleAutoArrange}
                          handleGroup={handleGroup}
                          handleUngroup={handleUngroup}
                          handleDuplicateSelected={handleDuplicateSelected}
                          handleDeleteSelected={handleDeleteSelected}
                        />

                        {/* Fixed Draggable Cyan Ruler Guides */}
                        {config.guides.x.map((gx, idx) => (
                          <div
                            key={`guide_x_${idx}`}
                            style={{ left: gx }}
                            title={`Guia X = ${gx}px (arraste para mover · duplo-clique para remover)`}
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              const pt = clientToCanvas(e.clientX, e.clientY);
                              sessionRef.current = {
                                kind: "guide",
                                guideAxis: "x",
                                guideIndex: idx,
                                startClientX: e.clientX,
                                startClientY: e.clientY,
                                startCanvasX: pt.x,
                                startCanvasY: pt.y,
                                initialElements: config.elements,
                                hasMoved: false,
                              };
                            }}
                            onDoubleClick={(e) => {
                              e.stopPropagation();
                              updateConfig((prev) => ({
                                ...prev,
                                guides: {
                                  ...prev.guides,
                                  x: prev.guides.x.filter((_, i) => i !== idx),
                                },
                              }));
                            }}
                            className="absolute inset-y-0 z-[960] w-px bg-cyan-500 cursor-col-resize before:absolute before:-inset-x-1.5 before:inset-y-0"
                          >
                            <span className="absolute top-1 left-1 rounded bg-cyan-600 px-1 font-mono text-[9px] text-white pointer-events-none">
                              X:{gx}
                            </span>
                          </div>
                        ))}
                        {config.guides.y.map((gy, idx) => (
                          <div
                            key={`guide_y_${idx}`}
                            style={{ top: gy }}
                            title={`Guia Y = ${gy}px (arraste para mover · duplo-clique para remover)`}
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              const pt = clientToCanvas(e.clientX, e.clientY);
                              sessionRef.current = {
                                kind: "guide",
                                guideAxis: "y",
                                guideIndex: idx,
                                startClientX: e.clientX,
                                startClientY: e.clientY,
                                startCanvasX: pt.x,
                                startCanvasY: pt.y,
                                initialElements: config.elements,
                                hasMoved: false,
                              };
                            }}
                            onDoubleClick={(e) => {
                              e.stopPropagation();
                              updateConfig((prev) => ({
                                ...prev,
                                guides: {
                                  ...prev.guides,
                                  y: prev.guides.y.filter((_, i) => i !== idx),
                                },
                              }));
                            }}
                            className="absolute inset-x-0 z-[960] h-px bg-cyan-500 cursor-row-resize before:absolute before:-inset-y-1.5 before:inset-x-0"
                          >
                            <span className="absolute left-1 -top-4 rounded bg-cyan-600 px-1 font-mono text-[9px] text-white pointer-events-none">
                              Y:{gy}
                            </span>
                          </div>
                        ))}

                        {/* Dynamic Smart Rose Magnetic Snap Guides */}
                        {snapGuides.x.map((sx, i) => (
                          <div
                            key={`snap_x_${i}`}
                            style={{ left: sx }}
                            className="absolute inset-y-0 z-[970] border-l border-dashed border-rose-500 pointer-events-none"
                          />
                        ))}
                        {snapGuides.y.map((sy, i) => (
                          <div
                            key={`snap_y_${i}`}
                            style={{ top: sy }}
                            className="absolute inset-x-0 z-[970] border-t border-dashed border-rose-500 pointer-events-none"
                          />
                        ))}

                        {/* Catalog Drag-and-Drop Ghost Coordinate Preview */}
                        {dropPreview && (
                          <div
                            style={{
                              left: dropPreview.x,
                              top: dropPreview.y,
                              width: dropPreview.width,
                              height: dropPreview.height,
                            }}
                            className="absolute z-[980] rounded-[var(--radius-card)] border-2 border-dashed border-brand bg-brand/10 flex items-center justify-center font-mono text-xs font-semibold text-brand pointer-events-none"
                          >
                            {dropPreview.label}
                          </div>
                        )}

                        {/* Paint-Style Live Draw-to-Create Rectangle Preview */}
                        {drawRect && drawToolType && (
                          <div
                            style={{
                              left: drawRect.x,
                              top: drawRect.y,
                              width: drawRect.width,
                              height: drawRect.height,
                            }}
                            className="absolute z-[985] rounded-[var(--radius-card)] border-2 border-brand bg-brand/15 flex items-center justify-center pointer-events-none shadow-[var(--shadow-control)]"
                          >
                            <span className="rounded-[var(--radius-control)] bg-brand text-brand-foreground px-2.5 py-1 text-xs font-semibold shadow-[var(--shadow-floating)]">
                              {getFriendlyTypeName(drawToolType)}
                            </span>
                          </div>
                        )}

                        {/* Marquee / Lasso Box */}
                        {marqueeRect && (
                          <div
                            style={{
                              left: marqueeRect.x,
                              top: marqueeRect.y,
                              width: marqueeRect.width,
                              height: marqueeRect.height,
                            }}
                            className="absolute z-[990] border border-brand bg-brand/15 pointer-events-none"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Status Bar */}
              <StudioStatusBar
                isEasyMode={isEasyMode}
                isDrawMode={isDrawMode}
                drawToolType={drawToolType}
                isPanMode={isPanMode}
                mousePos={mousePos}
                config={config}
                effectiveHeight={effectiveHeight}
                selectionBounds={selectionBounds}
                zoom={zoom}
              />
            </div>

            {showRightInspector && (
              <>
                <div
                  className={cn(
                    "fixed inset-x-0 bottom-0 z-30 bg-black/40 backdrop-blur-[1px] lg:hidden",
                    isFullscreen ? "top-0" : "top-14",
                  )}
                  onClick={() => setShowRightInspector(false)}
                  aria-hidden="true"
                />
                <div
                  className={cn(
                    "fixed bottom-0 right-0 z-40 flex max-w-[90vw] lg:static lg:z-auto lg:h-full lg:max-w-none",
                    isFullscreen ? "top-0" : "top-14",
                  )}
                >
                  <UIBuilderInspector
                    config={config}
                    selectedIds={selectedIds}
                    experienceMode={experienceMode}
                    onUpdateConfig={updateConfig}
                    onSelectIds={setSelectedIds}
                    onAlign={handleAlign}
                    onDistribute={handleDistribute}
                    onMatchSize={handleMatchSize}
                    onAutoArrange={handleAutoArrange}
                    onGroup={handleGroup}
                    onUngroup={handleUngroup}
                    onDuplicateSelected={handleDuplicateSelected}
                    onDeleteSelected={handleDeleteSelected}
                    onMoveLayer={handleMoveLayer}
                    onClearCanvas={() => setShowClearConfirm(true)}
                    onClose={() => setShowRightInspector(false)}
                  />
                </div>
              </>
            )}
          </>
        )}

        {/* MODE B: INTERACTIVE LIVE PREVIEW */}
        {mode === "preview" && (
          <StudioPreviewMode
            config={config}
            effectiveHeight={effectiveHeight}
            zoom={zoom}
            artboardBgCls={artboardBgCls}
            setZoom={setZoom}
          />
        )}

        {/* MODE C: PRODUCTION TSX CODE GENERATOR */}
        {mode === "code" && (
          <StudioCodeMode
            config={config}
            codeExportMode={codeExportMode}
            generatedTsx={generatedTsx}
            setCodeExportMode={setCodeExportMode}
            handleDownloadTsx={handleDownloadTsx}
          />
        )}
      </div>

      {/* Mobile Studio Bottom Bar (< lg) */}
      <nav
        aria-label="Controles mobile do UI Builder"
        className="shrink-0 border-t border-border bg-surface/95 backdrop-blur-md lg:hidden select-none"
        style={{
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
          paddingLeft: "env(safe-area-inset-left, 0px)",
          paddingRight: "env(safe-area-inset-right, 0px)",
        }}
      >
        <div className="grid h-14 grid-cols-4 items-stretch">
          <button
            type="button"
            onClick={() => {
              if (mode !== "canvas") setMode("canvas");
              setShowRightInspector(false);
              setShowLeftCatalog((v) => !v);
            }}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer",
              showLeftCatalog && mode === "canvas"
                ? "text-brand font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <PanelLeft size={17} aria-hidden="true" />
            <span>Blocos</span>
          </button>

          <button
            type="button"
            onClick={fitZoomToViewport}
            className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <Crosshair size={17} aria-hidden="true" />
            <span>Ajustar ({Math.round(zoom * 100)}%)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowLeftCatalog(false);
              setShowRightInspector(false);
              setMode((m) => (m === "preview" ? "canvas" : "preview"));
            }}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer",
              mode === "preview"
                ? "text-brand font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {mode === "preview" ? (
              <>
                <PenTool size={17} aria-hidden="true" />
                <span>Editar</span>
              </>
            ) : (
              <>
                <Play size={17} aria-hidden="true" />
                <span>Preview</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (mode !== "canvas") setMode("canvas");
              setShowLeftCatalog(false);
              setShowRightInspector((v) => !v);
            }}
            className={cn(
              "relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer",
              showRightInspector && mode === "canvas"
                ? "text-brand font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span className="relative">
              <PanelRight size={17} aria-hidden="true" />
              {selectedIds.length > 0 && (
                <span className="absolute -right-2 -top-1 flex size-4 items-center justify-center rounded-full bg-brand text-[9px] font-bold text-brand-foreground">
                  {selectedIds.length}
                </span>
              )}
            </span>
            <span>Ajustes</span>
          </button>
        </div>
      </nav>

      {/* 4. RIGHT-CLICK CONTEXT MENU PORTAL */}
      <StudioContextMenu
        contextMenu={contextMenu}
        config={config}
        selectedIds={selectedIds}
        clipboard={clipboard}
        setContextMenu={setContextMenu}
        setInlineEditId={setInlineEditId}
        setClipboard={setClipboard}
        setSelectedIds={setSelectedIds}
        updateConfig={updateConfig}
        handleDuplicateSelected={handleDuplicateSelected}
        handleDeleteSelected={handleDeleteSelected}
        handleGroup={handleGroup}
        handleUngroup={handleUngroup}
        handleMoveLayer={handleMoveLayer}
        handlePasteAt={handlePasteAt}
        handleAddComponentAt={handleAddComponentAt}
      />

      {/* ═════════════════════════════════════════════════════════════════════
          5. MODALS: AST JSON EDITOR, SHORTCUTS & CLEAR CONFIRMATION
         ═════════════════════════════════════════════════════════════════════ */}
      <UIJsonEditorModal
        open={showJsonModal}
        onClose={() => setShowJsonModal(false)}
        config={config}
        onApply={(nextCfg) => {
          updateConfig(() => nextCfg);
          setSelectedIds([]);
        }}
      />

      <UIShortcutsModal
        open={showShortcutsModal}
        onClose={() => setShowShortcutsModal(false)}
      />

      <ConfirmDialog
        open={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        variant="danger"
        title="Limpar todos os elementos da prancheta?"
        description="Esta ação removerá os elementos atuais do Canvas 2D (você ainda poderá desfazer com Ctrl+Z)."
        confirmLabel="Sim, limpar prancheta"
        cancelLabel="Cancelar"
        onConfirm={() => {
          updateConfig((prev) => ({ ...prev, elements: [] }));
          setSelectedIds([]);
          setShowClearConfirm(false);
          toast.info("Prancheta limpa (Ctrl+Z para desfazer).");
        }}
      />
    </div>
  );
}

/**
 * Hydration-safe wrapper using useSyncExternalStore so client localStorage state
 * initializes cleanly without SSR mismatches or synchronous setState-in-effect.
 */
export default function UIBuilderStudio() {
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  if (!isClient) {
    return (
      <div className="h-[calc(100dvh-3.5rem)] w-full flex flex-col bg-surface-muted animate-pulse">
        <div className="h-13 border-b border-border bg-surface" />
        <div className="h-10 border-b border-border bg-surface-muted/80" />
        <div className="flex-1 flex">
          <div className="w-72 border-r border-border bg-surface hidden md:block" />
          <div className="flex-1 p-8">
            <div className="h-full w-full rounded-[var(--radius-overlay)] bg-surface/80 border border-border" />
          </div>
          <div className="w-80 border-l border-border bg-surface hidden lg:block" />
        </div>
      </div>
    );
  }

  return <UIBuilderStudioCore />;
}