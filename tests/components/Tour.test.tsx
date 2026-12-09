import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import Tour, { type TourStep } from "../../components/Tour";

beforeAll(() => {
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = vi.fn();
  }
});

const STEPS: TourStep[] = [
  {
    id: "step-1",
    title: "Painel de Vendas",
    description: "Acompanhe o desempenho das lojas de Rondônia e Amazonas.",
    badge: "Novo",
  },
  {
    id: "step-2",
    title: "Filtros por Filial",
    description: "Selecione uma unidade específica para detalhar metas.",
  },
  {
    id: "step-3",
    title: "Exportação Rápida",
    description: "Exporte relatórios de móveis e eletrodomésticos em CSV.",
  },
];

describe("Tour", () => {
  it("renders open tour and navigates next, previous, dot jump, and finish", () => {
    const onStepChange = vi.fn();
    const onFinish = vi.fn();

    render(
      <Tour
        open
        steps={STEPS}
        onStepChange={onStepChange}
        onFinish={onFinish}
        finishLabel="Finalizar guia"
      />,
    );

    expect(screen.getByRole("dialog", { name: "Painel de Vendas" })).toBeInTheDocument();
    expect(screen.getByText("Passo 1 de 3")).toBeInTheDocument();
    expect(screen.getByText("Novo")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Anterior/i })).not.toBeInTheDocument();

    // Navigate forward to step 2
    fireEvent.click(screen.getByRole("button", { name: /Próximo/i }));
    expect(onStepChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByRole("dialog", { name: "Filtros por Filial" })).toBeInTheDocument();
    expect(screen.getByText("Passo 2 de 3")).toBeInTheDocument();

    // Navigate backward to step 1
    fireEvent.click(screen.getByRole("button", { name: /Anterior/i }));
    expect(onStepChange).toHaveBeenLastCalledWith(0);
    expect(screen.getByRole("dialog", { name: "Painel de Vendas" })).toBeInTheDocument();

    // Jump directly to last step via progress dot
    fireEvent.click(screen.getByRole("button", { name: "Ir para passo 3" }));
    expect(onStepChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole("dialog", { name: "Exportação Rápida" })).toBeInTheDocument();
    expect(screen.getByText("Passo 3 de 3")).toBeInTheDocument();

    // Finish tour
    fireEvent.click(screen.getByRole("button", { name: "Finalizar guia" }));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("handles spotlight target element in a portal and closes on Escape", async () => {
    const onSkip = vi.fn();
    const rafSpy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation((cb: FrameRequestCallback) => {
        cb(0);
        return 1;
      });

    try {
      const targetEl = document.createElement("button");
      targetEl.id = "btn-export-relatorio";
      targetEl.textContent = "Exportar";
      targetEl.getBoundingClientRect = () => ({
        top: 120,
        left: 80,
        width: 140,
        height: 40,
        bottom: 160,
        right: 220,
        x: 80,
        y: 120,
        toJSON: () => ({}),
      });
      document.body.appendChild(targetEl);

      const spotlightSteps: TourStep[] = [
        {
          id: "spotlight-1",
          title: "Botão de Exportação",
          description: "Clique aqui para baixar o relatório.",
          target: "#btn-export-relatorio",
        },
      ];

      render(<Tour open steps={spotlightSteps} onSkip={onSkip} />);

      await waitFor(() => {
        const dialog = screen.getByRole("dialog", { name: "Botão de Exportação" });
        expect(dialog).toBeInTheDocument();
        expect(document.body.contains(dialog)).toBe(true);
      });

      // Spotlight overlay ring is rendered with fixed positioning around target rect
      const spotlightOverlay = document.body.querySelector("div[aria-hidden='true'][style*='9999px']");
      expect(spotlightOverlay).toBeInTheDocument();

      // Pressing Escape calls onSkip and dismisses the tour
      fireEvent.keyDown(window, { key: "Escape" });
      expect(onSkip).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

      targetEl.remove();
    } finally {
      rafSpy.mockRestore();
    }
  });

  it("calls onSkip when close button is clicked and renders nothing when open is false", () => {
    const onSkip = vi.fn();
    const { rerender } = render(<Tour open steps={STEPS} onSkip={onSkip} />);

    fireEvent.click(screen.getByRole("button", { name: "Fechar guia" }));
    expect(onSkip).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(<Tour open={false} steps={STEPS} onSkip={onSkip} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
