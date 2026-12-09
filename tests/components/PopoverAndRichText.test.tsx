import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../components/primitives/popover";
import RichTextEditor from "../../components/RichTextEditor";

describe("Popover", () => {
  it("opens content on trigger click and closes on Escape key", async () => {
    render(
      <Popover>
        <PopoverTrigger asChild>
          <button type="button">Detalhes da Garantia</button>
        </PopoverTrigger>
        <PopoverContent>
          <p>Garantia de 12 meses para móveis e eletrodomésticos.</p>
        </PopoverContent>
      </Popover>,
    );

    const trigger = screen.getByRole("button", { name: "Detalhes da Garantia" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByText("Garantia de 12 meses para móveis e eletrodomésticos."),
    ).not.toBeInTheDocument();

    fireEvent.click(trigger);

    await waitFor(() => {
      expect(trigger).toHaveAttribute("aria-expanded", "true");
      expect(
        screen.getByText("Garantia de 12 meses para móveis e eletrodomésticos."),
      ).toBeInTheDocument();
    });

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => {
      expect(trigger).toHaveAttribute("aria-expanded", "false");
      expect(
        screen.queryByText("Garantia de 12 meses para móveis e eletrodomésticos."),
      ).not.toBeInTheDocument();
    });
  });
});

describe("RichTextEditor", () => {
  it("renders editor surface and formatting toolbar controls without crashing", async () => {
    const { container } = render(
      <RichTextEditor
        defaultValue="<p>Conforto e qualidade para o seu lar.</p>"
        placeholder="Descreva as especificações do móvel..."
      />,
    );

    await waitFor(() => {
      const editable = container.querySelector('[contenteditable="true"]');
      expect(editable).toBeInTheDocument();
    });

    const boldButton = screen.getByRole("button", { name: "Negrito (Ctrl+B)" });
    const italicButton = screen.getByRole("button", { name: "Itálico (Ctrl+I)" });
    const underlineButton = screen.getByRole("button", {
      name: "Sublinhado (Ctrl+U)",
    });

    expect(boldButton).toBeInTheDocument();
    expect(italicButton).toBeInTheDocument();
    expect(underlineButton).toBeInTheDocument();
    expect(
      screen.getByText("Conforto e qualidade para o seu lar."),
    ).toBeInTheDocument();

    fireEvent.click(boldButton);
    expect(boldButton).toHaveAttribute("aria-pressed");
  });

  it("hides toolbar and makes editor non-editable in readOnly mode", async () => {
    const { container } = render(
      <RichTextEditor
        defaultValue="<p>Termo de entrega BigLar RO/AM</p>"
        readOnly
      />,
    );

    await waitFor(() => {
      const surface = container.querySelector('[contenteditable="false"]');
      expect(surface).toBeInTheDocument();
    });

    expect(
      screen.queryByRole("button", { name: "Negrito (Ctrl+B)" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Termo de entrega BigLar RO/AM")).toBeInTheDocument();
  });
});
