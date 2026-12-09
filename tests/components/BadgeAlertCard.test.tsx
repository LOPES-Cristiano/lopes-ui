import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Badge from "../../components/Badge";
import Alert from "../../components/Alert";
import Card, { CardBody, CardFooter, CardHeader } from "../../components/Card";

describe("Badge", () => {
  it("renders label, applies variant classes, and displays dot indicator", () => {
    const { rerender, container } = render(
      <Badge label="Em estoque" variant="success" dot />,
    );

    const labelEl = screen.getByText("Em estoque");
    expect(labelEl).toBeInTheDocument();

    const badgeRoot = labelEl.parentElement;
    expect(badgeRoot?.className).toContain("bg-success-soft");
    expect(badgeRoot?.className).toContain("text-success-soft-foreground");

    // Dot indicator rendered before label
    const dotWrapper = container.querySelector('[aria-hidden="true"]');
    expect(dotWrapper).toBeInTheDocument();

    // Solid danger variant
    rerender(<Badge label="Atrasado" variant="danger" solid />);
    const dangerBadge = screen.getByText("Atrasado").parentElement;
    expect(dangerBadge?.className).toContain("bg-destructive");

    // Dot-only status mode
    rerender(<Badge dot variant="primary" aria-label="Entrega ativa" />);
    expect(screen.getByRole("status", { name: "Entrega ativa" })).toBeInTheDocument();
  });
});

describe("Alert", () => {
  it("renders role='alert', supports dismissible close, and toggles collapsible body", () => {
    const onDismiss = vi.fn();

    render(
      <Alert
        variant="warning"
        title="Prazo de montagem"
        description="A montagem do guarda-roupa ocorre em até 48 horas após a entrega."
        dismissible
        collapsible
        onDismiss={onDismiss}
      />,
    );

    const alertEl = screen.getByRole("alert");
    expect(alertEl).toBeInTheDocument();
    expect(screen.getByText("Prazo de montagem")).toBeInTheDocument();
    expect(
      screen.getByText("A montagem do guarda-roupa ocorre em até 48 horas após a entrega."),
    ).toBeInTheDocument();

    // Collapsible toggle starts expanded
    const toggleBtn = screen.getByRole("button", { name: "Recolher detalhes" });
    expect(toggleBtn).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute("aria-expanded", "false");
    expect(toggleBtn).toHaveAttribute("aria-label", "Expandir detalhes");

    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute("aria-expanded", "true");

    // Dismiss button triggers onDismiss
    const closeBtn = screen.getByRole("button", { name: "Fechar" });
    fireEvent.click(closeBtn);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});

describe("Card", () => {
  it("renders header, body, and footer and handles click and Enter key", () => {
    const onClick = vi.fn();
    const onInnerAction = vi.fn();

    render(
      <Card onClick={onClick}>
        <CardHeader title="Colchão Queen Molas Ensacadas" description="Linha Conforto" />
        <CardBody>
          <p>Disponível para entrega em Porto Velho e Manaus.</p>
        </CardBody>
        <CardFooter divider>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInnerAction();
            }}
          >
            Ver detalhes
          </button>
        </CardFooter>
      </Card>,
    );

    expect(screen.getByText("Colchão Queen Molas Ensacadas")).toBeInTheDocument();
    expect(screen.getByText("Linha Conforto")).toBeInTheDocument();
    expect(
      screen.getByText("Disponível para entrega em Porto Velho e Manaus."),
    ).toBeInTheDocument();

    const cardEl = screen.getByText("Colchão Queen Molas Ensacadas").closest('[role="button"]');
    expect(cardEl).not.toBeNull();
    expect(cardEl).toHaveAttribute("tabindex", "0");

    fireEvent.click(cardEl!);
    expect(onClick).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(cardEl!, { key: "Enter" });
    expect(onClick).toHaveBeenCalledTimes(2);

    // Keydown from inner button should not trigger card onClick
    const innerBtn = screen.getByRole("button", { name: "Ver detalhes" });
    fireEvent.keyDown(innerBtn, { key: "Enter" });
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("applies subtle accent border on container without rendering a top bar div", () => {
    const { container } = render(
      <Card color="primary" accent>
        <CardBody>
          <p>Oferta especial em estofados</p>
        </CardBody>
      </Card>,
    );

    const cardRoot = container.firstElementChild as HTMLElement;
    expect(cardRoot.className).toContain("border-brand/35");
    // Only the CardBody child should be rendered (no decorative top accent bar div)
    expect(cardRoot.children).toHaveLength(1);
    expect(cardRoot.firstElementChild?.textContent).toBe("Oferta especial em estofados");
  });
});
