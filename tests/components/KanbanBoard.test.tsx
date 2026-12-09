import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import KanbanBoard, { type KanbanColumn } from "../../components/KanbanBoard";

const sampleColumns: KanbanColumn[] = [
  {
    id: "col-backlog",
    title: "Aguardando Separação",
    limit: 2,
    cards: [
      {
        id: "card-1",
        codigo: 101,
        title: "Entrega Sofá Retrátil 3 Lugares",
        description: "Conferir tecido e pés antes do carregamento em Porto Velho.",
        priority: "ALTA",
        tags: ["Estofados", { id: "t-2", name: "Rota RO", corFundo: "#1d4ed8" }],
      },
      {
        id: "card-2",
        codigo: 102,
        title: "Montagem Guarda-Roupa 6 Portas",
        priority: "URGENTE",
        tags: ["Móveis"],
      },
      {
        id: "card-3",
        title: "Conferência Geladeira Frost Free",
        priority: "BAIXA",
      },
    ],
  },
  {
    id: "col-vazia",
    title: "Em Rota de Entrega",
    cards: [],
  },
];

describe("KanbanBoard", () => {
  it("renders columns, cards, priority badges and tags", () => {
    render(<KanbanBoard columns={sampleColumns} />);

    // Column titles (also appear in mobile quick-switcher, so use getAllByText)
    expect(screen.getAllByText("Aguardando Separação").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Em Rota de Entrega").length).toBeGreaterThanOrEqual(1);

    // Cards
    expect(screen.getByText("Entrega Sofá Retrátil 3 Lugares")).toBeInTheDocument();
    expect(
      screen.getByText("Conferir tecido e pés antes do carregamento em Porto Velho."),
    ).toBeInTheDocument();
    expect(screen.getByText("#101")).toBeInTheDocument();
    expect(screen.getByText("Montagem Guarda-Roupa 6 Portas")).toBeInTheDocument();
    expect(screen.getByText("Conferência Geladeira Frost Free")).toBeInTheDocument();

    // Priority badges
    expect(screen.getByText("Alta")).toBeInTheDocument();
    expect(screen.getByText("Urgente")).toBeInTheDocument();
    expect(screen.getByText("Baixa")).toBeInTheDocument();

    // Tags (string & object)
    expect(screen.getByText("Estofados")).toBeInTheDocument();
    expect(screen.getByText("Rota RO")).toBeInTheDocument();
    expect(screen.getByText("Móveis")).toBeInTheDocument();
  });

  it("displays WIP count with limit and flags exceeded WIP", () => {
    render(<KanbanBoard columns={sampleColumns} />);

    // Column 1 has 3 cards with WIP limit 2 -> "3/2"
    const wipBadge = screen.getByText("3/2");
    expect(wipBadge).toBeInTheDocument();
    expect(wipBadge.className).toContain("text-danger");

    // Column 2 has 0 cards without limit
    const col2 = document.getElementById("kanban-col-col-vazia");
    expect(col2).not.toBeNull();
    expect(col2?.textContent).toContain("0");
  });

  it("invokes onCardClick with the clicked card and columnId", () => {
    const onCardClick = vi.fn();
    render(<KanbanBoard columns={sampleColumns} onCardClick={onCardClick} />);

    fireEvent.click(screen.getByText("Entrega Sofá Retrátil 3 Lugares"));

    expect(onCardClick).toHaveBeenCalledTimes(1);
    expect(onCardClick).toHaveBeenCalledWith(sampleColumns[0].cards[0], "col-backlog");
  });

  it("renders empty column state with default and custom label", () => {
    const { rerender } = render(<KanbanBoard columns={sampleColumns} />);
    expect(screen.getByText("Nenhum item nesta etapa")).toBeInTheDocument();

    rerender(
      <KanbanBoard columns={sampleColumns} emptyColumnLabel="Sem pedidos nesta fila" />,
    );
    expect(screen.getByText("Sem pedidos nesta fila")).toBeInTheDocument();
  });

  it("renders empty board state when no columns are provided", () => {
    const onAddColumn = vi.fn();
    render(<KanbanBoard columns={[]} onAddColumn={onAddColumn} />);

    expect(screen.getByText("Este quadro ainda não possui colunas")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Criar Primeira Coluna" }));
    expect(onAddColumn).toHaveBeenCalledTimes(1);
  });
});
