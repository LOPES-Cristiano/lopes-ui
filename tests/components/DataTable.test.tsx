import React from "react";
import { render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DataTable, { type DataTableColumn } from "../../components/DataTable";

type ProjectRow = {
  id: string;
  name: string;
  owner: string;
  status: "Active" | "Paused" | "Archived";
  budget: number;
};

const COLUMNS: DataTableColumn<ProjectRow>[] = [
  { key: "name", header: "Project", sortable: true },
  { key: "owner", header: "Owner", sortable: true },
  { key: "status", header: "Status", sortable: false },
  {
    key: "budget",
    header: "Budget",
    align: "right",
    sortable: true,
    render: (val: number) => `$${val.toLocaleString("en-US")}`,
  },
];

const ROWS: ProjectRow[] = [
  { id: "p-1", name: "Cloud Migration", owner: "Alice Carter", status: "Active", budget: 45000 },
  { id: "p-2", name: "Analytics Portal", owner: "Bruno Silva", status: "Paused", budget: 18000 },
  { id: "p-3", name: "Billing Automation", owner: "Carla Mendes", status: "Active", budget: 32000 },
];

describe("DataTable", () => {
  it("renders columns, formatted rows, and title", () => {
    render(
      <DataTable
        title="Workspace Projects"
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
      />,
    );

    expect(screen.getByText("Workspace Projects")).toBeInTheDocument();

    const table = screen.getByRole("table");
    expect(within(table).getByText("Project")).toBeInTheDocument();
    expect(within(table).getByText("Owner")).toBeInTheDocument();
    expect(within(table).getByText("Status")).toBeInTheDocument();
    expect(within(table).getByText("Budget")).toBeInTheDocument();

    expect(within(table).getByText("Cloud Migration")).toBeInTheDocument();
    expect(within(table).getByText("Analytics Portal")).toBeInTheDocument();
    expect(within(table).getByText("Billing Automation")).toBeInTheDocument();
    expect(within(table).getByText("$45,000")).toBeInTheDocument();
  });

  it("filters rows via globalSearch", async () => {
    render(
      <DataTable
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        globalSearch
        searchPlaceholder="Search projects..."
        searchDebounceMs={0}
      />,
    );

    const searchInput = screen.getByPlaceholderText("Search projects...");
    fireEvent.change(searchInput, { target: { value: "Billing" } });

    const table = screen.getByRole("table");
    await waitFor(() => {
      expect(within(table).getByText("Billing Automation")).toBeInTheDocument();
      expect(within(table).queryByText("Cloud Migration")).not.toBeInTheDocument();
      expect(within(table).queryByText("Analytics Portal")).not.toBeInTheDocument();
    });
  });

  it("sorts rows ascending and descending when clicking a sortable column header", () => {
    const onSortChange = vi.fn();
    render(
      <DataTable
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        onSortChange={onSortChange}
      />,
    );

    const table = screen.getByRole("table");
    const budgetSortButton = within(table).getByRole("button", { name: /budget/i });

    const getRowNames = () => {
      const bodyRows = table.querySelectorAll("tbody tr");
      return Array.from(bodyRows).map((tr) => tr.querySelector("td")?.textContent?.trim());
    };

    // First click -> ascending by budget (18000, 32000, 45000)
    fireEvent.click(budgetSortButton);
    expect(onSortChange).toHaveBeenLastCalledWith("budget", "asc");
    expect(getRowNames()).toEqual(["Analytics Portal", "Billing Automation", "Cloud Migration"]);

    // Second click -> descending by budget (45000, 32000, 18000)
    fireEvent.click(budgetSortButton);
    expect(onSortChange).toHaveBeenLastCalledWith("budget", "desc");
    expect(getRowNames()).toEqual(["Cloud Migration", "Billing Automation", "Analytics Portal"]);
  });

  it("supports individual row selection and select-all toggle", () => {
    const onSelectionChange = vi.fn();
    const onRowSelect = vi.fn();

    render(
      <DataTable
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        selectable
        onSelectionChange={onSelectionChange}
        onRowSelect={onRowSelect}
      />,
    );

    const table = screen.getByRole("table");
    const checkboxes = within(table).getAllByRole("checkbox");
    // Index 0 is the header select-all checkbox, indices 1..3 are the row checkboxes
    expect(checkboxes).toHaveLength(4);

    fireEvent.click(checkboxes[1]);
    expect(onRowSelect).toHaveBeenCalledWith(ROWS[0], true);
    expect(onSelectionChange).toHaveBeenLastCalledWith([ROWS[0]]);

    // Toggle select-all in header
    fireEvent.click(checkboxes[0]);
    expect(onSelectionChange).toHaveBeenLastCalledWith(ROWS);
  });

  it("renders default and custom empty states when rows array is empty", () => {
    const { rerender } = render(
      <DataTable columns={COLUMNS} rows={[]} rowKey={(row) => row.id} />,
    );

    const table = screen.getByRole("table");
    expect(within(table).getByText("Nenhum registro encontrado.")).toBeInTheDocument();

    rerender(
      <DataTable
        columns={COLUMNS}
        rows={[]}
        rowKey={(row) => row.id}
        emptySlot={<div>No workspace projects yet</div>}
      />,
    );

    expect(within(table).getByText("No workspace projects yet")).toBeInTheDocument();
  });

  it("filters rows when switching tabs", () => {
    render(
      <DataTable
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        tabs={[
          { label: "All", showCount: true },
          { label: "Paused", field: "status", value: "Paused", showCount: true },
        ]}
      />,
    );

    const table = screen.getByRole("table");
    expect(within(table).getByText("Cloud Migration")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /paused/i }));
    expect(within(table).getByText("Analytics Portal")).toBeInTheDocument();
    expect(within(table).queryByText("Cloud Migration")).not.toBeInTheDocument();
  });
});
