import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import Spreadsheet, { type SpreadsheetColumn } from "../../components/spreadsheet";

type SubscriptionRow = {
  id: string;
  account: string;
  region: string;
  seats: number;
  mrr: number;
  notes?: string;
};

const COLUMNS: SpreadsheetColumn<SubscriptionRow>[] = [
  {
    key: "account",
    header: "Account",
    type: "text",
    aggregate: "count",
  },
  {
    key: "region",
    header: "Region",
    type: "text",
  },
  {
    key: "seats",
    header: "Seats",
    type: "integer",
    aggregate: "sum",
  },
  {
    key: "mrr",
    header: "MRR",
    type: "currency",
    aggregate: "sum",
  },
];

const ROWS: SubscriptionRow[] = [
  { id: "sub-1", account: "Acme Cloud", region: "us-east-1", seats: 25, mrr: 1200 },
  { id: "sub-2", account: "Nova Systems", region: "eu-west-1", seats: 15, mrr: 800 },
  { id: "sub-3", account: "Vertex Labs", region: "sa-east-1", seats: 40, mrr: 2000 },
];

describe("Spreadsheet", () => {
  const originalOffsetHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetHeight");
  const originalOffsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetWidth");
  const originalClientHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientHeight");
  const originalClientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientWidth");
  const originalResizeObserver = globalThis.ResizeObserver;

  beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
      configurable: true,
      value: 400,
    });
    Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
      configurable: true,
      value: 800,
    });
    Object.defineProperty(HTMLElement.prototype, "clientHeight", {
      configurable: true,
      value: 400,
    });
    Object.defineProperty(HTMLElement.prototype, "clientWidth", {
      configurable: true,
      value: 800,
    });
    globalThis.ResizeObserver = class MockResizeObserver {
      private callback: ResizeObserverCallback;
      constructor(callback: ResizeObserverCallback) {
        this.callback = callback;
      }
      observe(target: Element) {
        this.callback(
          [
            {
              target,
              contentRect: {
                x: 0,
                y: 0,
                top: 0,
                left: 0,
                bottom: 400,
                right: 800,
                width: 800,
                height: 400,
                toJSON: () => ({}),
              } as DOMRectReadOnly,
              borderBoxSize: [{ blockSize: 400, inlineSize: 800 }],
              contentBoxSize: [{ blockSize: 400, inlineSize: 800 }],
              devicePixelContentBoxSize: [{ blockSize: 400, inlineSize: 800 }],
            },
          ],
          this as unknown as ResizeObserver,
        );
      }
      unobserve() {}
      disconnect() {}
    };
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(() => ({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      bottom: 400,
      right: 800,
      width: 800,
      height: 400,
      toJSON: () => ({}),
    }));
  });

  afterAll(() => {
    vi.restoreAllMocks();
    globalThis.ResizeObserver = originalResizeObserver;
    if (originalOffsetHeight) {
      Object.defineProperty(HTMLElement.prototype, "offsetHeight", originalOffsetHeight);
    }
    if (originalOffsetWidth) {
      Object.defineProperty(HTMLElement.prototype, "offsetWidth", originalOffsetWidth);
    }
    if (originalClientHeight) {
      Object.defineProperty(HTMLElement.prototype, "clientHeight", originalClientHeight);
    }
    if (originalClientWidth) {
      Object.defineProperty(HTMLElement.prototype, "clientWidth", originalClientWidth);
    }
  });

  it("renders title, description, column headers, rows, and row numbers", () => {
    render(
      <Spreadsheet
        title="Enterprise Subscriptions"
        description="Active workspaces across regions"
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        showRowNumbers
      />,
    );

    expect(screen.getByText("Enterprise Subscriptions")).toBeInTheDocument();
    expect(screen.getByText("Active workspaces across regions")).toBeInTheDocument();

    // Column headers and row number header
    expect(screen.getByText("#")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Account" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Region" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Seats" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "MRR" })).toBeInTheDocument();

    // Row data
    expect(screen.getByText("Acme Cloud")).toBeInTheDocument();
    expect(screen.getByText("Nova Systems")).toBeInTheDocument();
    expect(screen.getByText("Vertex Labs")).toBeInTheDocument();
    expect(screen.getByText("us-east-1")).toBeInTheDocument();

    // Row numbers 1, 2, 3
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("omits row numbers when showRowNumbers is false", () => {
    render(
      <Spreadsheet
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        showRowNumbers={false}
      />,
    );

    expect(screen.queryByText("#")).not.toBeInTheDocument();
  });

  it("filters rows via global search and clears filters", async () => {
    render(
      <Spreadsheet
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        searchPlaceholder="Search subscriptions..."
      />,
    );

    const searchInput = screen.getByPlaceholderText("Search subscriptions...");
    fireEvent.change(searchInput, { target: { value: "Nova" } });

    await waitFor(() => {
      expect(screen.getByText("Nova Systems")).toBeInTheDocument();
      expect(screen.queryByText("Acme Cloud")).not.toBeInTheDocument();
      expect(screen.queryByText("Vertex Labs")).not.toBeInTheDocument();
    });

    const clearButton = screen.getByRole("button", { name: /Limpar \(1\)/i });
    fireEvent.click(clearButton);

    await waitFor(() => {
      expect(screen.getByText("Acme Cloud")).toBeInTheDocument();
      expect(screen.getByText("Nova Systems")).toBeInTheDocument();
      expect(screen.getByText("Vertex Labs")).toBeInTheDocument();
    });
  });

  it("computes and updates footer aggregations on filtered rows", async () => {
    render(
      <Spreadsheet
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        showFooter
        searchPlaceholder="Search subscriptions..."
      />,
    );

    // Total seats: 25 + 15 + 40 = 80; total MRR: R$ 4.000,00; count: 3
    const sumCells = screen.getAllByTitle("sum (linhas filtradas)");
    expect(sumCells).toHaveLength(2);
    expect(sumCells[0]).toHaveTextContent("80");
    expect(sumCells[1].textContent).toMatch(/R\$\s*4\.000,00/);

    const countCell = screen.getByTitle("count (linhas filtradas)");
    expect(countCell).toHaveTextContent("3");

    // Filter down to Vertex Labs (40 seats, R$ 2.000,00)
    fireEvent.change(screen.getByPlaceholderText("Search subscriptions..."), {
      target: { value: "Vertex" },
    });

    await waitFor(() => {
      const updatedSumCells = screen.getAllByTitle("sum (linhas filtradas)");
      expect(updatedSumCells[0]).toHaveTextContent("40");
      expect(updatedSumCells[1].textContent).toMatch(/R\$\s*2\.000,00/);
      expect(screen.getByTitle("count (linhas filtradas)")).toHaveTextContent("1");
    });
  });

  it("toggles column visibility via the column visibility popover", () => {
    render(
      <Spreadsheet
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
      />,
    );

    expect(screen.getByRole("button", { name: "Region" })).toBeInTheDocument();

    // Open columns popover
    fireEvent.click(screen.getByRole("button", { name: /Colunas/i }));

    expect(screen.getByRole("button", { name: "Mostrar todas" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ocultar todas" })).toBeInTheDocument();

    // Uncheck "Region" column
    const regionCheckbox = screen.getByLabelText("Region");
    expect(regionCheckbox).toBeChecked();
    fireEvent.click(regionCheckbox);

    expect(regionCheckbox).not.toBeChecked();
    expect(screen.queryByRole("button", { name: "Region" })).not.toBeInTheDocument();

    // Restore all columns
    fireEvent.click(screen.getByRole("button", { name: "Mostrar todas" }));
    expect(screen.getByRole("button", { name: "Region" })).toBeInTheDocument();
  });
});
