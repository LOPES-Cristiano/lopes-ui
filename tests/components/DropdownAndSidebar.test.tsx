import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../components/primitives/dropdown-menu";
import Sidebar from "../../components/Sidebar";
import type { SidebarNavGroup } from "../../components/Sidebar";

vi.mock("next/navigation", () => ({
  usePathname: () => "/pedidos",
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
}));

describe("DropdownMenu", () => {
  it("opens menu on trigger interaction, invokes item onClick, and respects disabled", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button">Ações do pedido</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={onEdit}>Editar pedido</DropdownMenuItem>
          <DropdownMenuItem disabled onSelect={onDelete}>
            Cancelar pedido
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    const trigger = screen.getByRole("button", { name: "Ações do pedido" });
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    // Radix DropdownMenuTrigger opens on primary pointerDown
    fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false });

    const menu = screen.getByRole("menu");
    expect(menu).toBeInTheDocument();

    const editItem = screen.getByRole("menuitem", { name: "Editar pedido" });
    const deleteItem = screen.getByRole("menuitem", { name: "Cancelar pedido" });

    expect(deleteItem).toHaveAttribute("aria-disabled", "true");
    expect(deleteItem).toHaveAttribute("data-disabled");
    expect(deleteItem.className).toContain("data-[disabled]:pointer-events-none");

    fireEvent.click(deleteItem);
    expect(onDelete).not.toHaveBeenCalled();

    fireEvent.click(editItem);
    expect(onEdit).toHaveBeenCalledTimes(1);
  });
});

describe("Sidebar", () => {
  it("renders nav items, highlights active state, and fires click callbacks", () => {
    const onRelatoriosClick = vi.fn();
    const onNavigate = vi.fn();

    const groups: SidebarNavGroup[] = [
      {
        id: "operacao",
        label: "Operação",
        items: [
          {
            id: "pedidos",
            label: "Pedidos",
            href: "/pedidos",
            active: true,
          },
          {
            id: "estoque",
            label: "Estoque de Móveis",
            href: "/estoque",
          },
          {
            id: "relatorios",
            label: "Relatórios",
            onClick: onRelatoriosClick,
          },
        ],
      },
    ];

    render(
      <Sidebar
        isolated
        showToolbar={false}
        groups={groups}
        onNavigate={onNavigate}
      />,
    );

    const pedidosLink = screen.getByRole("link", { name: "Pedidos" });
    const estoqueLink = screen.getByRole("link", { name: "Estoque de Móveis" });
    const relatoriosBtn = screen.getByRole("button", { name: "Relatórios" });

    expect(pedidosLink).toBeInTheDocument();
    expect(estoqueLink).toBeInTheDocument();
    expect(relatoriosBtn).toBeInTheDocument();

    // Active item receives active styling tokens; inactive does not
    expect(pedidosLink.className).toContain("bg-[var(--sidebar-item-active-background)]");
    expect(pedidosLink.className).toContain("font-semibold");
    expect(estoqueLink.className).not.toContain("bg-[var(--sidebar-item-active-background)]");

    fireEvent.click(relatoriosBtn);
    expect(onRelatoriosClick).toHaveBeenCalledTimes(1);

    fireEvent.click(estoqueLink);
    expect(onNavigate).toHaveBeenCalledWith("/estoque");
  });
});
