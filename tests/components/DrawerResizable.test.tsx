import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Drawer from "../../components/Drawer";

const RESIZE_HANDLE_TITLE = "Arraste para redimensionar (duplo clique para restaurar)";

describe("Drawer (resizable & keyboard)", () => {
  it("renders dialog when open and defaults to resizable on right and left placements", () => {
    const onClose = vi.fn();

    const { rerender } = render(
      <Drawer open={false} onClose={onClose} title="Detalhes da Entrega">
        <p>Conteúdo inicial</p>
      </Drawer>,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Default side="right" -> resizable by default
    rerender(
      <Drawer open={true} onClose={onClose} side="right" title="Detalhes da Entrega">
        <p>Conteúdo inicial</p>
      </Drawer>,
    );

    const rightDialog = screen.getByRole("dialog");
    expect(rightDialog).toBeInTheDocument();
    expect(rightDialog).toHaveAttribute("aria-modal", "true");

    const rightHandle = rightDialog.querySelector(`[title="${RESIZE_HANDLE_TITLE}"]`);
    expect(rightHandle).toBeInTheDocument();
    expect(rightHandle?.className).toContain("cursor-col-resize");
    expect(rightHandle?.className).toContain("left-0");

    // side="left" -> also resizable by default with handle on right edge
    rerender(
      <Drawer open={true} onClose={onClose} side="left" title="Detalhes da Entrega">
        <p>Conteúdo inicial</p>
      </Drawer>,
    );

    const leftDialog = screen.getByRole("dialog");
    const leftHandle = leftDialog.querySelector(`[title="${RESIZE_HANDLE_TITLE}"]`);
    expect(leftHandle).toBeInTheDocument();
    expect(leftHandle?.className).toContain("right-0");
  });

  it("hides the resize handle when resizable={false}", () => {
    const onClose = vi.fn();

    render(
      <Drawer
        open={true}
        onClose={onClose}
        side="right"
        resizable={false}
        title="Painel Fixo"
      >
        <p>Largura fixa</p>
      </Drawer>,
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog.querySelector(`[title="${RESIZE_HANDLE_TITLE}"]`)).not.toBeInTheDocument();
  });

  it("calls onClose when pressing Escape", () => {
    const onClose = vi.fn();

    render(
      <Drawer open={true} onClose={onClose} title="Resumo do Orçamento">
        <p>Itens selecionados</p>
      </Drawer>,
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
