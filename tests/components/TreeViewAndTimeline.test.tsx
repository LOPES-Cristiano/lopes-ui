import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import TreeView, { type TreeNode } from "../../components/TreeView";
import Timeline, { type TimelineItem } from "../../components/Timeline";

const catalogNodes: TreeNode[] = [
  {
    id: "sala",
    label: "Sala de Estar",
    children: [
      { id: "sofa-3l", label: "Sofá Retrátil 3 Lugares" },
      { id: "rack-tv", label: "Rack para TV 65" },
    ],
  },
  {
    id: "cozinha",
    label: "Cozinha e Eletros",
    children: [
      { id: "geladeira", label: "Refrigerador Frost Free" },
    ],
  },
];

describe("TreeView", () => {
  it("renders root nodes and expands/collapses a folder on click", () => {
    render(<TreeView items={catalogNodes} />);

    expect(screen.getByRole("tree")).toBeInTheDocument();

    const salaNode = screen.getByRole("treeitem", { name: "Sala de Estar" });
    const cozinhaNode = screen.getByRole("treeitem", { name: "Cozinha e Eletros" });

    expect(salaNode).toHaveAttribute("aria-expanded", "false");
    expect(cozinhaNode).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Sofá Retrátil 3 Lugares")).not.toBeInTheDocument();

    // Expand folder
    fireEvent.click(salaNode);
    expect(salaNode).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("treeitem", { name: "Sofá Retrátil 3 Lugares" })).toBeInTheDocument();
    expect(screen.getByRole("treeitem", { name: "Rack para TV 65" })).toBeInTheDocument();

    // Collapse folder
    fireEvent.click(salaNode);
    expect(salaNode).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Sofá Retrátil 3 Lugares")).not.toBeInTheDocument();
  });

  it("selects multiple nodes in multiple selectionMode", () => {
    const onSelectionChange = vi.fn();
    const expandedCatalog: TreeNode[] = [
      {
        id: "sala",
        label: "Sala de Estar",
        defaultExpanded: true,
        children: [
          { id: "sofa-3l", label: "Sofá Retrátil 3 Lugares" },
          { id: "rack-tv", label: "Rack para TV 65" },
        ],
      },
    ];

    render(
      <TreeView
        items={expandedCatalog}
        selectionMode="multiple"
        cascadeSelection={false}
        onSelectionChange={onSelectionChange}
      />,
    );

    const sofaItem = screen.getByRole("treeitem", { name: "Sofá Retrátil 3 Lugares" });
    const rackItem = screen.getByRole("treeitem", { name: "Rack para TV 65" });

    expect(sofaItem).toHaveAttribute("aria-selected", "false");
    expect(rackItem).toHaveAttribute("aria-selected", "false");

    fireEvent.click(sofaItem);
    expect(sofaItem).toHaveAttribute("aria-selected", "true");
    expect(onSelectionChange).toHaveBeenCalledTimes(1);
    const firstSelection = onSelectionChange.mock.calls[0][0] as Set<string>;
    expect(Array.from(firstSelection)).toEqual(["sofa-3l"]);

    fireEvent.click(rackItem);
    expect(sofaItem).toHaveAttribute("aria-selected", "true");
    expect(rackItem).toHaveAttribute("aria-selected", "true");
    expect(onSelectionChange).toHaveBeenCalledTimes(2);
    const secondSelection = onSelectionChange.mock.calls[1][0] as Set<string>;
    expect(secondSelection.has("sofa-3l")).toBe(true);
    expect(secondSelection.has("rack-tv")).toBe(true);
  });
});

describe("Timeline", () => {
  it("renders items with titles, descriptions, and dates", () => {
    const events: TimelineItem[] = [
      {
        id: "ev-1",
        title: "Pedido faturado",
        description: "Nota fiscal emitida na filial Porto Velho (RO).",
        date: "10/03/2026 09:15",
        color: "success",
      },
      {
        id: "ev-2",
        title: "Em rota de entrega",
        description: "Veículo saiu do centro de distribuição para Manaus (AM).",
        date: "11/03/2026 14:30",
        color: "info",
        status: "current",
      },
    ];

    render(<Timeline items={events} />);

    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);

    expect(screen.getByText("Pedido faturado")).toBeInTheDocument();
    expect(screen.getByText("Nota fiscal emitida na filial Porto Velho (RO).")).toBeInTheDocument();
    expect(screen.getByText("10/03/2026 09:15")).toBeInTheDocument();

    expect(screen.getByText("Em rota de entrega")).toBeInTheDocument();
    expect(
      screen.getByText("Veículo saiu do centro de distribuição para Manaus (AM)."),
    ).toBeInTheDocument();
    expect(screen.getByText("11/03/2026 14:30")).toBeInTheDocument();
  });
});
