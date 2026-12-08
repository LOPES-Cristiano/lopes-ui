import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Table, { type TableColumn } from "../../components/Table";
import FilterBar, { type FilterChip } from "../../components/FilterBar";

type WorkspaceRow = {
  id: string;
  name: string;
  seats: number;
  plan: string;
};

const WORKSPACE_ROWS: WorkspaceRow[] = [
  { id: "ws-1", name: "Gamma Labs", seats: 12, plan: "Enterprise" },
  { id: "ws-2", name: "Alpha Cloud", seats: 5, plan: "Starter" },
  { id: "ws-3", name: "Beta Systems", seats: 25, plan: "Pro" },
];

const WORKSPACE_COLUMNS: TableColumn<WorkspaceRow>[] = [
  { key: "name", label: "Workspace", sortable: true },
  { key: "seats", label: "Seats", sortable: true, align: "right", summary: "sum" },
  {
    key: "plan",
    label: "Plan",
    render: (value) => <span data-testid="plan-badge">{String(value)}</span>,
  },
];

describe("Table", () => {
  it("renders column headers, data rows, and custom cell renderers", () => {
    render(
      <Table
        columns={WORKSPACE_COLUMNS}
        rows={WORKSPACE_ROWS}
        rowKey={(row) => row.id}
      />,
    );

    expect(screen.getByText("Workspace")).toBeInTheDocument();
    expect(screen.getByText("Seats")).toBeInTheDocument();
    expect(screen.getByText("Plan")).toBeInTheDocument();

    expect(screen.getByText("Gamma Labs")).toBeInTheDocument();
    expect(screen.getByText("Alpha Cloud")).toBeInTheDocument();
    expect(screen.getByText("Beta Systems")).toBeInTheDocument();

    const planBadges = screen.getAllByTestId("plan-badge");
    expect(planBadges).toHaveLength(3);
    expect(planBadges[0]).toHaveTextContent("Enterprise");
  });

  it("sorts rows ascending, descending, and resets on repeated header clicks", () => {
    render(
      <Table
        columns={WORKSPACE_COLUMNS}
        rows={WORKSPACE_ROWS}
        rowKey={(row) => row.id}
      />,
    );

    const seatsHeader = screen.getByText("Seats").closest("th")!;
    const getFirstColumnTexts = () =>
      screen
        .getAllByRole("row")
        .slice(1)
        .map((row) => within(row).getAllByRole("cell")[0].textContent);

    // Click 1 -> ascending by seats (5, 12, 25)
    fireEvent.click(seatsHeader);
    expect(getFirstColumnTexts()).toEqual(["Alpha Cloud", "Gamma Labs", "Beta Systems"]);

    // Click 2 -> descending by seats (25, 12, 5)
    fireEvent.click(seatsHeader);
    expect(getFirstColumnTexts()).toEqual(["Beta Systems", "Gamma Labs", "Alpha Cloud"]);

    // Click 3 -> unsorted (original order)
    fireEvent.click(seatsHeader);
    expect(getFirstColumnTexts()).toEqual(["Gamma Labs", "Alpha Cloud", "Beta Systems"]);
  });

  it("triggers onRowClick when a row is clicked and renders summary footer", () => {
    const onRowClick = vi.fn();
    render(
      <Table
        columns={WORKSPACE_COLUMNS}
        rows={WORKSPACE_ROWS}
        rowKey={(row) => row.id}
        onRowClick={onRowClick}
        showSummary
      />,
    );

    fireEvent.click(screen.getByText("Beta Systems"));
    expect(onRowClick).toHaveBeenCalledWith(WORKSPACE_ROWS[2], 2);

    // Summary sum: 12 + 5 + 25 = 42
    expect(screen.getByText("Total")).toBeInTheDocument();
    expect(screen.getByText("42")).toBeInTheDocument();
  });

  it("renders emptySlot when rows are empty and skeleton rows when loading", () => {
    const { rerender } = render(
      <Table
        columns={WORKSPACE_COLUMNS}
        rows={[]}
        emptySlot={<span>No workspaces found.</span>}
      />,
    );

    expect(screen.getByText("No workspaces found.")).toBeInTheDocument();

    rerender(
      <Table
        columns={WORKSPACE_COLUMNS}
        rows={[]}
        loading
        skeletonRows={3}
      />,
    );

    // 1 header row + 3 skeleton body rows
    expect(screen.getAllByRole("row")).toHaveLength(4);
    expect(screen.queryByText("No workspaces found.")).not.toBeInTheDocument();
  });
});

describe("FilterBar", () => {
  const FILTERS: FilterChip[] = [
    { id: "status", label: "Status", operator: "is", value: "Active" },
    { id: "plan", label: "Plan", value: "Enterprise" },
    { id: "region", label: "Region", value: "US-East" },
  ];

  it("returns null when filters array is empty", () => {
    const { container } = render(<FilterBar filters={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders filter chips with label, operator, value, and handles remove and chip clicks", () => {
    const onRemove = vi.fn();
    const onFilterClick = vi.fn();
    const onClearAll = vi.fn();

    render(
      <FilterBar
        filters={FILTERS}
        onRemove={onRemove}
        onFilterClick={onFilterClick}
        onClearAll={onClearAll}
      />,
    );

    const list = screen.getByRole("list", { name: "Filtros ativos" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    expect(list).toHaveTextContent("Status is Active");
    expect(list).toHaveTextContent("Plan: Enterprise");

    // Clicking remove should call onRemove without triggering onFilterClick
    fireEvent.click(screen.getByRole("button", { name: "Remover filtro Status" }));
    expect(onRemove).toHaveBeenCalledWith("status");
    expect(onFilterClick).not.toHaveBeenCalled();

    // Clicking the chip body triggers onFilterClick
    fireEvent.click(screen.getByText("Plan"));
    expect(onFilterClick).toHaveBeenCalledWith(FILTERS[1]);

    // Clear all button appears when more than 1 filter is active
    fireEvent.click(screen.getByRole("button", { name: "Limpar tudo" }));
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });

  it("collapses extra filters behind a '+N' button when maxVisibleFilters is exceeded", () => {
    render(<FilterBar filters={FILTERS} maxVisibleFilters={2} />);

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.queryByText("Region")).not.toBeInTheDocument();

    const expandBtn = screen.getByRole("button", { name: "+1 filtro" });
    fireEvent.click(expandBtn);

    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("Region")).toBeInTheDocument();
  });

  it("hides the clear all button when only one filter is active or hideClearAll is true", () => {
    const onClearAll = vi.fn();
    const { rerender } = render(
      <FilterBar filters={[FILTERS[0]]} onClearAll={onClearAll} />,
    );
    expect(screen.queryByRole("button", { name: "Limpar tudo" })).not.toBeInTheDocument();

    rerender(<FilterBar filters={FILTERS} onClearAll={onClearAll} hideClearAll />);
    expect(screen.queryByRole("button", { name: "Limpar tudo" })).not.toBeInTheDocument();
  });
});
