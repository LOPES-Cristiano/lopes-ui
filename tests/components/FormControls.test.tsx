import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Switch from "../../components/form/Switch";
import Checkbox from "../../components/form/Checkbox";
import RadioGroupField from "../../components/form/RadioGroupField";

describe("Switch", () => {
  it("renders role=switch, toggles aria-checked on click, and supports keyboard focus/Space semantics", () => {
    const onChange = vi.fn();
    render(
      <Switch
        id="entrega-expressa"
        label="Entrega expressa em Porto Velho"
        onChange={onChange}
      />,
    );

    const switchEl = screen.getByRole("switch", {
      name: "Entrega expressa em Porto Velho",
    });
    expect(switchEl).toHaveAttribute("aria-checked", "false");
    expect(switchEl).toHaveAttribute("type", "checkbox");

    fireEvent.click(switchEl);
    expect(switchEl).toHaveAttribute("aria-checked", "true");
    expect(onChange).toHaveBeenLastCalledWith(true);

    // Native checkbox with role="switch" is focusable and activates on Space in browsers;
    // simulate keyboard Space interaction on the focused control.
    switchEl.focus();
    expect(switchEl).toHaveFocus();
    fireEvent.keyDown(switchEl, { key: " ", code: "Space" });
    fireEvent.keyUp(switchEl, { key: " ", code: "Space" });
    fireEvent.click(switchEl);

    expect(switchEl).toHaveAttribute("aria-checked", "false");
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("respects disabled state and does not invoke onChange", () => {
    const onChange = vi.fn();
    render(
      <Switch
        id="montagem-inclusa"
        inlineLabel="Montagem inclusa"
        defaultChecked={false}
        disabled
        onChange={onChange}
      />,
    );

    const switchEl = screen.getByRole("switch", { name: "Montagem inclusa" });
    expect(switchEl).toBeDisabled();
    expect(switchEl).toHaveAttribute("aria-checked", "false");

    fireEvent.click(switchEl);
    expect(switchEl).toHaveAttribute("aria-checked", "false");
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("Checkbox", () => {
  it("renders checkbox with label, toggles checked state, and calls onChange", () => {
    const onChange = vi.fn();
    const onCheckedChange = vi.fn();
    render(
      <Checkbox
        label="Garantia estendida de 24 meses"
        onChange={onChange}
        onCheckedChange={onCheckedChange}
      />,
    );

    const checkbox = screen.getByRole("checkbox", {
      name: "Garantia estendida de 24 meses",
    });
    expect(checkbox).toHaveAttribute("aria-checked", "false");

    fireEvent.click(checkbox);
    expect(checkbox).toHaveAttribute("aria-checked", "true");
    expect(onChange).toHaveBeenCalledWith({ target: { checked: true } });
    expect(onCheckedChange).toHaveBeenCalledWith(true);

    fireEvent.click(checkbox);
    expect(checkbox).toHaveAttribute("aria-checked", "false");
    expect(onChange).toHaveBeenLastCalledWith({ target: { checked: false } });
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  });

  it("supports indeterminate aria-checked=mixed and disabled state", () => {
    const onChange = vi.fn();
    render(
      <Checkbox
        label="Selecionar todos os itens do pedido"
        indeterminate
        disabled
        onChange={onChange}
      />,
    );

    const checkbox = screen.getByRole("checkbox", {
      name: "Selecionar todos os itens do pedido",
    });
    expect(checkbox).toHaveAttribute("aria-checked", "mixed");
    expect(checkbox).toBeDisabled();

    fireEvent.click(checkbox);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("RadioGroupField", () => {
  const options = [
    { value: "pvh", label: "Loja Porto Velho (RO)" },
    { value: "mao", label: "Loja Manaus (AM)" },
    { value: "jpr", label: "Loja Ji-Paraná (RO)", disabled: true },
  ];

  it("renders role=radiogroup with options, selects option on click, and displays error message", () => {
    const onChange = vi.fn();
    render(
      <RadioGroupField
        id="filial-retirada"
        label="Filial de Retirada"
        options={options}
        onChange={onChange}
        error="Selecione uma filial para retirada"
      />,
    );

    const radioGroup = screen.getByRole("radiogroup");
    expect(radioGroup).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Selecione uma filial para retirada",
    );

    const pvh = screen.getByRole("radio", { name: "Loja Porto Velho (RO)" });
    const mao = screen.getByRole("radio", { name: "Loja Manaus (AM)" });
    const jpr = screen.getByRole("radio", { name: "Loja Ji-Paraná (RO)" });

    expect(jpr).toBeDisabled();

    fireEvent.click(mao);
    expect(mao).toBeChecked();
    expect(pvh).not.toBeChecked();
    expect(onChange).toHaveBeenCalledWith("mao");

    fireEvent.click(pvh);
    expect(pvh).toBeChecked();
    expect(mao).not.toBeChecked();
    expect(onChange).toHaveBeenLastCalledWith("pvh");
  });
});
