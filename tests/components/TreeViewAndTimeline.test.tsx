import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import TreeView, { type TreeNode } from "../../components/TreeView";
import Timeline, { type TimelineItem } from "../../components/Timeline";

const workspaceNodes: TreeNode[] = [
  {
    id: "src",
    label: "src",
    children: [
      { id: "button-tsx", label: "Button.tsx" },
      { id: "input-tsx", label: "Input.tsx" },
    ],
  },
  {
    id: "components",
    label: "components",
    children: [
      { id: "modal-tsx", label: "Modal.tsx" },
    ],
  },
];

describe("TreeView", () => {
  it("renders root nodes and expands/collapses a folder on click", async () => {
    await act(async () => {
      render(<TreeView items={workspaceNodes} />);
    });

    expect(screen.getByRole("tree")).toBeInTheDocument();

    const srcNode = screen.getByRole("treeitem", { name: "src" });
    const componentsNode = screen.getByRole("treeitem", { name: "components" });

    expect(srcNode).toHaveAttribute("aria-expanded", "false");
    expect(componentsNode).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Button.tsx")).not.toBeInTheDocument();

    // Expand folder
    fireEvent.click(srcNode);
    expect(srcNode).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("treeitem", { name: "Button.tsx" })).toBeInTheDocument();
    expect(screen.getByRole("treeitem", { name: "Input.tsx" })).toBeInTheDocument();

    // Collapse folder
    fireEvent.click(srcNode);
    expect(srcNode).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Button.tsx")).not.toBeInTheDocument();
  });

  it("selects multiple nodes in multiple selectionMode", async () => {
    const onSelectionChange = vi.fn();
    const expandedWorkspace: TreeNode[] = [
      {
        id: "src",
        label: "src",
        defaultExpanded: true,
        children: [
          { id: "button-tsx", label: "Button.tsx" },
          { id: "input-tsx", label: "Input.tsx" },
        ],
      },
    ];

    await act(async () => {
      render(
        <TreeView
          items={expandedWorkspace}
          selectionMode="multiple"
          cascadeSelection={false}
          onSelectionChange={onSelectionChange}
        />,
      );
    });

    const buttonItem = screen.getByRole("treeitem", { name: "Button.tsx" });
    const inputItem = screen.getByRole("treeitem", { name: "Input.tsx" });

    expect(buttonItem).toHaveAttribute("aria-selected", "false");
    expect(inputItem).toHaveAttribute("aria-selected", "false");

    fireEvent.click(buttonItem);
    expect(buttonItem).toHaveAttribute("aria-selected", "true");
    expect(onSelectionChange).toHaveBeenCalledTimes(1);
    const firstSelection = onSelectionChange.mock.calls[0][0] as Set<string>;
    expect(Array.from(firstSelection)).toEqual(["button-tsx"]);

    fireEvent.click(inputItem);
    expect(buttonItem).toHaveAttribute("aria-selected", "true");
    expect(inputItem).toHaveAttribute("aria-selected", "true");
    expect(onSelectionChange).toHaveBeenCalledTimes(2);
    const secondSelection = onSelectionChange.mock.calls[1][0] as Set<string>;
    expect(secondSelection.has("button-tsx")).toBe(true);
    expect(secondSelection.has("input-tsx")).toBe(true);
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
