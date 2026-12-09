import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import TransferList, { type TransferListItem } from "../../components/TransferList";

const SOURCE_ITEMS: TransferListItem[] = [
  { id: "pvh", title: "Porto Velho Centro", subtitle: "Rondônia (69)", tag: "Ativa" },
  { id: "jpr", title: "Ji-Paraná", subtitle: "Rondônia (69)", tag: "Ativa" },
];

const TARGET_ITEMS: TransferListItem[] = [
  { id: "mao", title: "Manaus Centro", subtitle: "Amazonas (92)", tag: "Nova" },
  { id: "arq", title: "Ariquemes", subtitle: "Rondônia (69)" },
  { id: "vlh", title: "Vilhena", subtitle: "Rondônia (69)", disabled: true },
];

describe("TransferList", () => {
  it("renders source and target items with headers and item counts", () => {
    render(
      <TransferList
        sourceItems={SOURCE_ITEMS}
        targetItems={TARGET_ITEMS}
        sourceTitle="Filiais Vinculadas"
        targetTitle="Filiais Disponíveis"
      />,
    );

    expect(screen.getByText("Filiais Vinculadas (2)")).toBeInTheDocument();
    expect(screen.getByText("Filiais Disponíveis (3)")).toBeInTheDocument();
    expect(screen.getByText("Porto Velho Centro")).toBeInTheDocument();
    expect(screen.getByText("Ji-Paraná")).toBeInTheDocument();
    expect(screen.getByText("Manaus Centro")).toBeInTheDocument();
    expect(screen.getByText("Ariquemes")).toBeInTheDocument();
    expect(screen.getByText("Vilhena")).toBeInTheDocument();
  });

  it("filters source and target items via search inputs (accent-insensitive)", () => {
    render(
      <TransferList
        sourceItems={SOURCE_ITEMS}
        targetItems={TARGET_ITEMS}
        sourceSearchPlaceholder="Filtrar vinculadas..."
        targetSearchPlaceholder="Filtrar disponíveis..."
        sourceEmptyText="Nenhuma vinculada"
        targetEmptyText="Nenhuma disponível"
      />,
    );

    const sourceSearch = screen.getByPlaceholderText("Filtrar vinculadas...");
    fireEvent.change(sourceSearch, { target: { value: "ji-parana" } });

    expect(screen.getByText("Ji-Paraná")).toBeInTheDocument();
    expect(screen.queryByText("Porto Velho Centro")).not.toBeInTheDocument();

    fireEvent.change(sourceSearch, { target: { value: "sem-correspondencia" } });
    expect(screen.getByText("Nenhuma vinculada")).toBeInTheDocument();

    const targetSearch = screen.getByPlaceholderText("Filtrar disponíveis...");
    fireEvent.change(targetSearch, { target: { value: "manaus" } });

    expect(screen.getByText("Manaus Centro")).toBeInTheDocument();
    expect(screen.queryByText("Ariquemes")).not.toBeInTheDocument();
  });

  it("moves selected items between target and source via onChange", () => {
    const onChange = vi.fn();
    const onAdd = vi.fn();
    const onRemove = vi.fn();

    render(
      <TransferList
        sourceItems={SOURCE_ITEMS}
        targetItems={TARGET_ITEMS}
        onChange={onChange}
        onAdd={onAdd}
        onRemove={onRemove}
      />,
    );

    const addBtn = screen.getByTitle("Adicionar selecionados da direita para a esquerda");
    const removeBtn = screen.getByTitle("Remover selecionados da esquerda para a direita");
    expect(addBtn).toBeDisabled();
    expect(removeBtn).toBeDisabled();

    // Select a target item and move it to source
    fireEvent.click(screen.getByText("Manaus Centro"));
    expect(addBtn).toBeEnabled();
    expect(addBtn).toHaveTextContent("Adicionar (1)");

    fireEvent.click(addBtn);
    expect(onAdd).toHaveBeenCalledWith([TARGET_ITEMS[0]]);
    expect(onChange).toHaveBeenCalledWith(
      [...SOURCE_ITEMS, TARGET_ITEMS[0]],
      [TARGET_ITEMS[1], TARGET_ITEMS[2]],
    );

    // Select a source item and move it to target
    fireEvent.click(screen.getByText("Porto Velho Centro"));
    expect(removeBtn).toBeEnabled();
    expect(removeBtn).toHaveTextContent("Remover (1)");

    fireEvent.click(removeBtn);
    expect(onRemove).toHaveBeenCalledWith([SOURCE_ITEMS[0]]);
    expect(onChange).toHaveBeenLastCalledWith(
      [SOURCE_ITEMS[1]],
      [...TARGET_ITEMS, SOURCE_ITEMS[0]],
    );
  });

  it("moves all movable items via move-all buttons while preserving disabled items", () => {
    const onChange = vi.fn();

    render(
      <TransferList
        sourceItems={SOURCE_ITEMS}
        targetItems={TARGET_ITEMS}
        onChange={onChange}
      />,
    );

    // Move all movable target items to source (skips disabled Vilhena)
    const addAllBtn = screen.getByTitle("Adicionar todos os disponíveis visíveis");
    fireEvent.click(addAllBtn);

    expect(onChange).toHaveBeenCalledWith(
      [...SOURCE_ITEMS, TARGET_ITEMS[0], TARGET_ITEMS[1]],
      [TARGET_ITEMS[2]],
    );

    // Move all movable source items to target
    const removeAllBtn = screen.getByTitle("Remover todos os vinculados visíveis");
    fireEvent.click(removeAllBtn);

    expect(onChange).toHaveBeenLastCalledWith(
      [],
      [...TARGET_ITEMS, ...SOURCE_ITEMS],
    );
  });
});
