import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ScopeSelector, { type ScopeLevelOption } from "../../components/ScopeSelector";

const SCOPE_OPTIONS: ScopeLevelOption[] = [
  {
    id: "pvh-01",
    label: "Filial Porto Velho Centro",
    description: "RO · (69) 3221-0100",
    group: "Rondônia",
    badge: "Matriz",
  },
  {
    id: "jpr-02",
    label: "Filial Ji-Paraná",
    description: "RO · (69) 3421-0200",
    group: "Rondônia",
  },
  {
    id: "arq-03",
    label: "Filial Ariquemes",
    description: "RO · (69) 3535-0300",
    group: "Rondônia",
  },
  {
    id: "vlh-04",
    label: "Filial Vilhena",
    description: "RO · (69) 3322-0400",
    group: "Rondônia",
    disabled: true,
  },
  {
    id: "mao-05",
    label: "Filial Manaus Centro",
    description: "AM · (92) 3234-0500",
    group: "Amazonas",
    keywords: ["amazonas", "norte"],
  },
];

describe("ScopeSelector", () => {
  it("renders the currently selected scope label and badge", () => {
    render(
      <ScopeSelector
        value="pvh-01"
        onChange={vi.fn()}
        options={SCOPE_OPTIONS}
      />,
    );

    const trigger = screen.getByRole("button", { expanded: false });
    expect(trigger).toHaveTextContent("Filial Porto Velho Centro");
    expect(trigger).toHaveTextContent("Matriz");
  });

  it("opens dropdown portal in document.body and filters scopes by search", () => {
    const { container } = render(
      <ScopeSelector
        value={null}
        onChange={vi.fn()}
        options={SCOPE_OPTIONS}
        searchPlaceholder="Filtrar filiais..."
      />,
    );

    const trigger = screen.getByRole("button", { expanded: false });
    expect(trigger).toHaveTextContent("Escopo Global (todas as unidades)");

    fireEvent.click(trigger);

    const listbox = screen.getByRole("listbox", { name: "Seleção de escopo" });
    expect(listbox).toBeInTheDocument();
    // Portal renders outside the component container directly inside document.body
    expect(container.contains(listbox)).toBe(false);
    expect(document.body.contains(listbox)).toBe(true);

    // Search is accent-insensitive
    const searchInput = within(listbox).getByPlaceholderText("Filtrar filiais...");
    fireEvent.change(searchInput, { target: { value: "ji-parana" } });

    expect(within(listbox).getByText("Filial Ji-Paraná")).toBeInTheDocument();
    expect(within(listbox).queryByText("Filial Manaus Centro")).not.toBeInTheDocument();

    // Empty search feedback
    fireEvent.change(searchInput, { target: { value: "inexistente" } });
    expect(within(listbox).getByText("Nenhum escopo encontrado.")).toBeInTheDocument();

    // Clearing search restores options
    fireEvent.click(within(listbox).getByRole("button", { name: "Limpar busca" }));
    expect(within(listbox).getByText("Filial Manaus Centro")).toBeInTheDocument();
  });

  it("invokes onChange when selecting an option or global scope, ignores disabled options, and closes on Escape", () => {
    const onChange = vi.fn();

    render(
      <ScopeSelector
        value="pvh-01"
        onChange={onChange}
        options={SCOPE_OPTIONS}
      />,
    );

    const trigger = screen.getByRole("button", { expanded: false });
    fireEvent.click(trigger);

    const listbox = screen.getByRole("listbox", { name: "Seleção de escopo" });

    // Disabled option cannot be selected
    const disabledOption = within(listbox).getByRole("option", { name: /Filial Vilhena/i });
    expect(disabledOption).toBeDisabled();
    fireEvent.click(disabledOption);
    expect(onChange).not.toHaveBeenCalled();

    // Select an enabled unit
    fireEvent.click(within(listbox).getByRole("option", { name: /Filial Manaus Centro/i }));
    expect(onChange).toHaveBeenCalledWith("mao-05");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    // Reopen and select global scope
    fireEvent.click(trigger);
    const reopenedListbox = screen.getByRole("listbox", { name: "Seleção de escopo" });
    fireEvent.click(within(reopenedListbox).getByRole("option", { name: /Escopo Global/i }));
    expect(onChange).toHaveBeenLastCalledWith(null);

    // Reopen and close with Escape
    fireEvent.click(trigger);
    expect(screen.getByRole("listbox", { name: "Seleção de escopo" })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});
