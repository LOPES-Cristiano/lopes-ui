import React from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => "/ui-builder",
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

import UIBuilderStudio from "@/app/_components/ui-builder/UIBuilderStudio";

describe("UI Builder — Easy Mode (Paint-style UX)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    cleanup();
  });

  it("starts in Easy Mode by default with friendly labels and hides technical jargon", () => {
    render(<UIBuilderStudio />);

    // Friendly controls visible
    expect(screen.getByText("Fácil")).toBeInTheDocument();
    expect(screen.getByText("Avançado")).toBeInTheDocument();
    expect(screen.getByText("Adicionar à Tela")).toBeInTheDocument();
    expect(screen.getByText("Ajustes da Tela")).toBeInTheDocument();

    // Technical Pro-only controls hidden in Easy Mode
    expect(screen.queryByText("AST JSON")).not.toBeInTheDocument();
    expect(screen.queryByText("Código TSX")).not.toBeInTheDocument();
    expect(screen.queryByText("Raio-X")).not.toBeInTheDocument();
  });

  it("activates Paint draw mode when clicking a shape tool and allows exiting with Esc", async () => {
    render(<UIBuilderStudio />);

    const drawButton = screen.getByTitle(/Desenhar um botão clicável/i);
    fireEvent.click(drawButton);

    expect(screen.getByText(/Clique e arraste na tela para desenhar/i)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByText(/Clique e arraste na tela para desenhar/i)).not.toBeInTheDocument();
    });
  });

  it("switches cleanly between Easy Mode and Pro Mode", () => {
    render(<UIBuilderStudio />);

    fireEvent.click(screen.getByText("Avançado"));
    expect(screen.getByText("AST JSON")).toBeInTheDocument();
    expect(screen.getByText("Código TSX")).toBeInTheDocument();
    expect(screen.getByText("Raio-X")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Fácil"));
    expect(screen.queryByText("AST JSON")).not.toBeInTheDocument();
    expect(screen.getByText("Adicionar à Tela")).toBeInTheDocument();
  });
});
