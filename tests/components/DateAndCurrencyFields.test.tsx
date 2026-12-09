import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DatePickerField from "../../components/form/DatePickerField";
import { CurrencyField } from "../../components/PriceInput";

describe("DatePickerField", () => {
  it("renders label, placeholder, and updates value when a valid date is typed", () => {
    const onChange = vi.fn();
    render(
      <DatePickerField
        id="data-entrega"
        label="Data de entrega"
        placeholder="dd/mm/aaaa"
        onChange={onChange}
      />,
    );

    const input = screen.getByLabelText("Data de entrega");
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("placeholder", "dd/mm/aaaa");

    fireEvent.change(input, { target: { value: "15082026" } });
    expect(onChange).toHaveBeenCalledWith("2026-08-15");
    expect(input).toHaveValue("15/08/2026");
  });

  it("renders error message with accessible alert role and links input via aria-describedby", () => {
    render(
      <DatePickerField
        id="data-montagem"
        label="Data de montagem"
        error="Informe uma data válida"
      />,
    );

    const input = screen.getByLabelText("Data de montagem");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "data-montagem-error");

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Informe uma data válida");
    expect(alert).toHaveAttribute("id", "data-montagem-error");
  });

  it("opens calendar popover on toggle click and closes via close button or outside click", () => {
    render(
      <DatePickerField
        id="data-agendamento"
        label="Data de agendamento"
        defaultValue="2026-06-10"
      />,
    );

    expect(screen.queryByText("Selecionar data")).not.toBeInTheDocument();

    const toggleButton = screen.getByRole("button", { name: "Alternar calendário" });
    fireEvent.click(toggleButton);

    expect(screen.getByText("Selecionar data")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hoje" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Limpar" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Fechar calendário" }));
    expect(screen.queryByText("Selecionar data")).not.toBeInTheDocument();

    fireEvent.click(toggleButton);
    expect(screen.getByText("Selecionar data")).toBeInTheDocument();

    fireEvent.mouseDown(document.body);
    expect(screen.queryByText("Selecionar data")).not.toBeInTheDocument();
  });
});

describe("CurrencyField", () => {
  it("renders label, BRL currency symbol, and formats numeric value in pt-BR", () => {
    render(
      <CurrencyField
        id="valor-sofa"
        label="Valor do Sofá Retrátil"
        value={2499.9}
      />,
    );

    const input = screen.getByLabelText("Valor do Sofá Retrátil");
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue("2.499,90");
    expect(screen.getByText("R$")).toBeInTheDocument();
  });

  it("invokes onChange with parsed decimal number on user input and null when cleared", () => {
    const onChange = vi.fn();
    render(
      <CurrencyField
        id="valor-geladeira"
        label="Preço da Geladeira"
        onChange={onChange}
      />,
    );

    const input = screen.getByLabelText("Preço da Geladeira");

    fireEvent.change(input, { target: { value: "189950" } });
    expect(onChange).toHaveBeenLastCalledWith(1899.5);
    expect(input).toHaveValue("1.899,50");

    fireEvent.change(input, { target: { value: "" } });
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(input).toHaveValue("");
  });

  it("respects disabled state and exposes error message with alert role", () => {
    const onChange = vi.fn();
    render(
      <CurrencyField
        id="valor-frete"
        label="Valor do Frete"
        defaultValue={120}
        disabled
        error="Valor obrigatório"
        onChange={onChange}
      />,
    );

    const input = screen.getByLabelText("Valor do Frete");
    expect(input).toBeDisabled();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Valor obrigatório");
  });
});
