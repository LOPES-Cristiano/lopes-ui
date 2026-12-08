import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import CommandMenu, { type CommandItem } from "../../components/CommandMenu";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

beforeAll(() => {
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = vi.fn();
  }
});

beforeEach(() => {
  pushMock.mockReset();
});

describe("CommandMenu", () => {
  const buildItems = (overrides?: {
    onCreateProject?: () => void;
    onOpenBilling?: () => void;
    onInviteMember?: () => void;
  }): CommandItem[] => [
    {
      id: "create-project",
      label: "Create Project",
      description: "Start a new SaaS workspace project",
      group: "Actions",
      keywords: ["new", "workspace"],
      shortcut: "N",
      onSelect: overrides?.onCreateProject ?? vi.fn(),
    },
    {
      id: "open-billing",
      label: "Billing & Invoices",
      description: "Manage subscription and payment history",
      group: "Navigation",
      keywords: ["fatura", "orcamento"],
      onSelect: overrides?.onOpenBilling ?? vi.fn(),
    },
    {
      id: "team-settings",
      label: "Team Settings",
      group: "Navigation",
      href: "/settings/team",
    },
    {
      id: "nested-menu",
      label: "Team Management",
      group: "Actions",
      children: [
        {
          id: "invite-member",
          label: "Invite Member",
          onSelect: overrides?.onInviteMember ?? vi.fn(),
        },
      ],
    },
  ];

  it("opens when clicking the trigger button and displays command items", () => {
    render(<CommandMenu items={buildItems()} triggerLabel="Quick Search..." />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Abrir menu de comandos" }));

    expect(screen.getByRole("dialog", { name: "Menu de comandos" })).toBeInTheDocument();
    expect(screen.getByText("Create Project")).toBeInTheDocument();
    expect(screen.getByText("Billing & Invoices")).toBeInTheDocument();
  });

  it("opens and toggles with Ctrl+K keyboard shortcut and closes with Escape", async () => {
    render(<CommandMenu items={buildItems()} />);

    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(screen.getByRole("dialog", { name: "Menu de comandos" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("filters commands by label and keywords and shows empty message when none match", () => {
    render(<CommandMenu items={buildItems()} placeholder="Search commands..." />);

    fireEvent.click(screen.getByRole("button", { name: "Abrir menu de comandos" }));
    const input = screen.getByPlaceholderText("Search commands...");

    // Filter by keyword
    fireEvent.change(input, { target: { value: "orcamento" } });
    expect(screen.getByText("Billing & Invoices")).toBeInTheDocument();
    expect(screen.queryByText("Create Project")).not.toBeInTheDocument();

    // Non-matching query
    fireEvent.change(input, { target: { value: "nonexistent-command-xyz" } });
    expect(screen.getByText("Nenhum resultado encontrado.")).toBeInTheDocument();
  });

  it("invokes onSelect when clicking an item and closes the menu", async () => {
    const onCreateProject = vi.fn();
    render(<CommandMenu items={buildItems({ onCreateProject })} />);

    fireEvent.click(screen.getByRole("button", { name: "Abrir menu de comandos" }));
    fireEvent.click(screen.getByRole("button", { name: /create project/i }));

    expect(onCreateProject).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("navigates with keyboard arrows + Enter and supports href navigation", async () => {
    const onOpenBilling = vi.fn();
    render(<CommandMenu items={buildItems({ onOpenBilling })} placeholder="Type a command..." />);

    fireEvent.click(screen.getByRole("button", { name: "Abrir menu de comandos" }));
    const input = screen.getByPlaceholderText("Type a command...");

    // Move to second item ("Billing & Invoices") and press Enter
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onOpenBilling).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    // Reopen and select href item ("Team Settings")
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    fireEvent.click(screen.getByRole("button", { name: /team settings/i }));
    expect(pushMock).toHaveBeenCalledWith("/settings/team");
  });

  it("drills down into nested children and pops back on Escape before closing", () => {
    const onInviteMember = vi.fn();
    render(<CommandMenu items={buildItems({ onInviteMember })} />);

    fireEvent.click(screen.getByRole("button", { name: "Abrir menu de comandos" }));
    fireEvent.click(screen.getByRole("button", { name: /team management/i }));

    expect(screen.getByText("Invite Member")).toBeInTheDocument();
    expect(screen.queryByText("Create Project")).not.toBeInTheDocument();

    // First Escape returns to root list instead of closing dialog
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByRole("dialog", { name: "Menu de comandos" })).toBeInTheDocument();
    expect(screen.getByText("Create Project")).toBeInTheDocument();
  });
});
