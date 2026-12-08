import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Pagination from "../../components/Pagination";

describe("Pagination", () => {
  it("renders navigation landmark, active page indicator, and item summary", () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={2}
        totalItems={45}
        pageSize={10}
        onPageChange={onPageChange}
      />,
    );

    const nav = screen.getByRole("navigation", { name: "Paginação" });
    expect(nav).toBeInTheDocument();
    expect(nav).toHaveTextContent("Mostrando 11–20 de 45");

    const currentBtn = screen.getByRole("button", { name: "2" });
    expect(currentBtn).toHaveAttribute("aria-current", "page");

    const page3Btn = screen.getByRole("button", { name: "3" });
    expect(page3Btn).not.toHaveAttribute("aria-current");
  });

  it("disables previous and first buttons on the first page", () => {
    const onPageChange = vi.fn();
    render(<Pagination page={1} totalPages={5} onPageChange={onPageChange} />);

    const firstBtn = screen.getByRole("button", { name: "Primeira página" });
    const prevBtn = screen.getByRole("button", { name: "Página anterior" });
    const nextBtn = screen.getByRole("button", { name: "Próxima página" });
    const lastBtn = screen.getByRole("button", { name: "Última página" });

    expect(firstBtn).toBeDisabled();
    expect(prevBtn).toBeDisabled();
    expect(nextBtn).toBeEnabled();
    expect(lastBtn).toBeEnabled();

    fireEvent.click(prevBtn);
    expect(onPageChange).not.toHaveBeenCalled();

    fireEvent.click(nextBtn);
    expect(onPageChange).toHaveBeenCalledWith(2);

    fireEvent.click(lastBtn);
    expect(onPageChange).toHaveBeenCalledWith(5);
  });

  it("disables next and last buttons on the last page", () => {
    const onPageChange = vi.fn();
    render(<Pagination page={5} totalPages={5} onPageChange={onPageChange} />);

    const firstBtn = screen.getByRole("button", { name: "Primeira página" });
    const prevBtn = screen.getByRole("button", { name: "Página anterior" });
    const nextBtn = screen.getByRole("button", { name: "Próxima página" });
    const lastBtn = screen.getByRole("button", { name: "Última página" });

    expect(firstBtn).toBeEnabled();
    expect(prevBtn).toBeEnabled();
    expect(nextBtn).toBeDisabled();
    expect(lastBtn).toBeDisabled();

    fireEvent.click(prevBtn);
    expect(onPageChange).toHaveBeenCalledWith(4);

    fireEvent.click(firstBtn);
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it("calls onPageChange when clicking a specific page number", () => {
    const onPageChange = vi.fn();
    render(<Pagination page={2} totalPages={6} onPageChange={onPageChange} />);

    fireEvent.click(screen.getByRole("button", { name: "4" }));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it("renders page size selector and notifies onPageSizeChange", () => {
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();
    render(
      <Pagination
        page={1}
        totalItems={120}
        pageSize={25}
        pageSizeOptions={[10, 25, 50, 100]}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />,
    );

    const select = screen.getByRole("combobox", { name: "Itens por página" });
    expect(select).toHaveTextContent("25");

    fireEvent.click(select);
    fireEvent.click(screen.getByRole("option", { name: "50" }));
    expect(onPageSizeChange).toHaveBeenCalledWith(50);
  });

  it("renders ellipses for large page counts and respects disabled state", () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={10}
        totalPages={20}
        onPageChange={onPageChange}
        disabled
      />,
    );

    expect(screen.getByRole("button", { name: "1" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "10" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "20" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Próxima página" })).toBeDisabled();
  });
});
