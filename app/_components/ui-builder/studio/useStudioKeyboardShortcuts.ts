import { useEffect } from "react";
import toast from "@/components/Toast";
import { deepClone } from "../canvas-actions";
import type { UICanvasConfig, UICanvasElement, UIComponentType } from "../types";
import type { ContextMenuState } from "./constants";

export interface UseStudioKeyboardShortcutsParams {
  config: UICanvasConfig;
  selectedIds: string[];
  activeTool: "select" | "pan" | "draw";
  clipboard: UICanvasElement[];
  inlineEditId: string | null;
  showJsonModal: boolean;
  spacePressed: boolean;
  setSpacePressed: React.Dispatch<React.SetStateAction<boolean>>;
  setShowShortcutsModal: React.Dispatch<React.SetStateAction<boolean>>;
  setActiveTool: React.Dispatch<React.SetStateAction<"select" | "pan" | "draw">>;
  setDrawToolType: React.Dispatch<React.SetStateAction<UIComponentType | null>>;
  setDrawRect: React.Dispatch<React.SetStateAction<{ x: number; y: number; width: number; height: number } | null>>;
  setContextMenu: React.Dispatch<React.SetStateAction<ContextMenuState | null>>;
  setPresetsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  setClipboard: React.Dispatch<React.SetStateAction<UICanvasElement[]>>;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  updateConfig: (updater: (prev: UICanvasConfig) => UICanvasConfig, commitHistory?: boolean) => void;
  handleUndo: () => void;
  handleRedo: () => void;
  handleDuplicateSelected: () => void;
  handleDeleteSelected: () => void;
  handleGroup: () => void;
  handleUngroup: () => void;
  handleMoveLayer: (dir: "UP" | "DOWN", extreme?: boolean) => void;
  handlePasteAt: (x?: number, y?: number) => void;
  fitZoomToViewport: () => void;
}

export function useStudioKeyboardShortcuts({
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
}: UseStudioKeyboardShortcutsParams) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        Boolean(target) &&
        (target!.tagName === "INPUT" ||
          target!.tagName === "TEXTAREA" ||
          target!.tagName === "SELECT" ||
          target!.isContentEditable);

      if (isTyping || inlineEditId || showJsonModal) return;

      if (e.code === "Space" && !spacePressed) {
        e.preventDefault();
        setSpacePressed(true);
        return;
      }

      if (e.key === "?" || e.key === "F1") {
        e.preventDefault();
        setShowShortcutsModal((v) => !v);
        return;
      }

      const mod = e.ctrlKey || e.metaKey;

      if (!mod && !e.altKey) {
        if (e.key === "v" || e.key === "V") {
          setActiveTool("select");
          setDrawToolType(null);
          return;
        }
        if (e.key === "h" || e.key === "H") {
          setActiveTool("pan");
          setDrawToolType(null);
          return;
        }
        if (e.key === "Escape") {
          if (activeTool === "draw") {
            setActiveTool("select");
            setDrawToolType(null);
            setDrawRect(null);
            return;
          }
          setSelectedIds([]);
          setContextMenu(null);
          setPresetsOpen(false);
          return;
        }
      }

      if (mod && (e.key === "z" || e.key === "Z")) {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if (mod && (e.key === "y" || e.key === "Y")) {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (mod && (e.key === "a" || e.key === "A")) {
        e.preventDefault();
        setSelectedIds(config.elements.filter((el) => !el.hidden).map((el) => el.id));
        return;
      }
      if (mod && e.shiftKey && (e.key === "i" || e.key === "I")) {
        e.preventDefault();
        const cur = new Set(selectedIds);
        setSelectedIds(
          config.elements.filter((el) => !el.hidden && !cur.has(el.id)).map((el) => el.id),
        );
        return;
      }
      if (mod && (e.key === "c" || e.key === "C") && selectedIds.length > 0) {
        e.preventDefault();
        const set = new Set(selectedIds);
        setClipboard(deepClone(config.elements.filter((el) => set.has(el.id))));
        toast.info(`${selectedIds.length} item(ns) copiado(s).`);
        return;
      }
      if (mod && (e.key === "x" || e.key === "X") && selectedIds.length > 0) {
        e.preventDefault();
        const set = new Set(selectedIds);
        setClipboard(deepClone(config.elements.filter((el) => set.has(el.id))));
        handleDeleteSelected();
        return;
      }
      if (mod && (e.key === "v" || e.key === "V") && clipboard.length > 0) {
        e.preventDefault();
        handlePasteAt();
        return;
      }
      if (mod && (e.key === "d" || e.key === "D") && selectedIds.length > 0) {
        e.preventDefault();
        handleDuplicateSelected();
        return;
      }
      if (mod && (e.key === "g" || e.key === "G")) {
        e.preventDefault();
        if (e.shiftKey) handleUngroup();
        else handleGroup();
        return;
      }
      if (mod && (e.key === "l" || e.key === "L") && selectedIds.length > 0) {
        e.preventDefault();
        const idSet = new Set(selectedIds);
        const allLocked = config.elements
          .filter((el) => idSet.has(el.id))
          .every((el) => el.locked);
        updateConfig((prev) => ({
          ...prev,
          elements: prev.elements.map((el) =>
            idSet.has(el.id) ? { ...el, locked: !allLocked } : el,
          ),
        }));
        return;
      }
      if (mod && (e.key === "]" || e.key === "[")) {
        e.preventDefault();
        handleMoveLayer(e.key === "]" ? "UP" : "DOWN", e.altKey);
        return;
      }
      if (mod && e.key === "0") {
        e.preventDefault();
        fitZoomToViewport();
        return;
      }
      if (mod && e.key === "1") {
        e.preventDefault();
        setZoom(1);
        return;
      }
      if (mod && (e.key === "=" || e.key === "+")) {
        e.preventDefault();
        setZoom((z) => Math.min(5, Number((z + 0.15).toFixed(2))));
        return;
      }
      if (mod && e.key === "-") {
        e.preventDefault();
        setZoom((z) => Math.max(0.25, Number((z - 0.15).toFixed(2))));
        return;
      }

      if ((e.key === "Delete" || e.key === "Backspace") && selectedIds.length > 0) {
        e.preventDefault();
        handleDeleteSelected();
        return;
      }

      if (
        selectedIds.length > 0 &&
        (e.key === "ArrowLeft" ||
          e.key === "ArrowRight" ||
          e.key === "ArrowUp" ||
          e.key === "ArrowDown")
      ) {
        e.preventDefault();
        const baseStep = e.altKey ? 1 : e.shiftKey ? (config.snapGrid || 8) * 2 : config.snapGrid || 8;
        const dx = e.key === "ArrowLeft" ? -baseStep : e.key === "ArrowRight" ? baseStep : 0;
        const dy = e.key === "ArrowUp" ? -baseStep : e.key === "ArrowDown" ? baseStep : 0;
        const idSet = new Set(selectedIds);
        updateConfig((prev) => ({
          ...prev,
          elements: prev.elements.map((el) =>
            idSet.has(el.id) && !el.locked
              ? { ...el, x: Math.max(0, el.x + dx), y: Math.max(0, el.y + dy) }
              : el,
          ),
        }));
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") setSpacePressed(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [
    activeTool,
    clipboard.length,
    config.elements,
    config.snapGrid,
    fitZoomToViewport,
    handleDeleteSelected,
    handleDuplicateSelected,
    handleGroup,
    handleMoveLayer,
    handlePasteAt,
    handleRedo,
    handleUndo,
    handleUngroup,
    inlineEditId,
    selectedIds,
    setActiveTool,
    setClipboard,
    setContextMenu,
    setDrawRect,
    setDrawToolType,
    setPresetsOpen,
    setSelectedIds,
    setShowShortcutsModal,
    setSpacePressed,
    setZoom,
    showJsonModal,
    spacePressed,
    updateConfig,
  ]);
}
