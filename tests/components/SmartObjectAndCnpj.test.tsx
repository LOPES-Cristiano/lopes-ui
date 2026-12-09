import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SmartObject from "../../components/SmartObject";
import CnpjLookupModal, {
  type CnpjLookupResult,
} from "../../components/CnpjLookupModal";

describe("SmartObject", () => {
  it("renders card mode with title, ref_id, status badge, fields, and triggers action click", async () => {
    const onApprove = vi.fn();

    render(
      <SmartObject
        mode="card"
        kind="VENDA"
        ref_id="VENDA402"
        title="Conjunto Sala de Estar BigLar"
        status="pending"
        statusLabel="Aguardando aprovação"
        summary="Entrega agendada para Porto Velho (RO)"
        holder="Maria Oliveira"
        updatedAt="10/06/2026 14:30"
        fields={[
          { label: "Filial", value: "Porto Velho - RO" },
          { label: "Valor Total", value: "R$ 4.290,00", highlight: true },
        ]}
        actions={[
          {
            id: "aprovar",
            label: "Aprovar Venda",
            variant: "success",
            onClick: onApprove,
          },
        ]}
      />,
    );

    expect(screen.getByText("Conjunto Sala de Estar BigLar")).toBeInTheDocument();
    expect(screen.getByText("@VENDA402")).toBeInTheDocument();
    expect(screen.getByText("Aguardando aprovação")).toBeInTheDocument();
    expect(screen.getByText("Filial")).toBeInTheDocument();
    expect(screen.getByText("Porto Velho - RO")).toBeInTheDocument();
    expect(screen.getByText("R$ 4.290,00")).toBeInTheDocument();
    expect(screen.getByText("Maria Oliveira")).toBeInTheDocument();

    const actionButton = screen.getByRole("button", { name: "Aprovar Venda" });
    fireEvent.click(actionButton);
    await waitFor(() => {
      expect(onApprove).toHaveBeenCalledTimes(1);
      expect(actionButton).toBeEnabled();
    });
  });

  it("renders chip mode with accessible label and triggers onOpen on click", () => {
    const onOpen = vi.fn();

    render(
      <SmartObject
        mode="chip"
        kind="PEDIDO"
        ref_id="PEDIDO918"
        title="Geladeira Frost Free 450L"
        status="approved"
        onOpen={onOpen}
      />,
    );

    const chipButton = screen.getByRole("button", {
      name: "Abrir Pedido PEDIDO918: Geladeira Frost Free 450L",
    });
    expect(chipButton).toBeInTheDocument();
    expect(chipButton).toHaveTextContent("@PEDIDO918");
    expect(chipButton).toHaveTextContent("Aprovado");

    fireEvent.click(chipButton);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});

describe("CnpjLookupModal", () => {
  it("does not render when open=false and renders dialog when open=true", () => {
    const onClose = vi.fn();
    const onLookupCnpj = vi.fn<() => Promise<CnpjLookupResult>>();
    const onConfirm = vi.fn();

    const { rerender } = render(
      <CnpjLookupModal
        open={false}
        onClose={onClose}
        onLookupCnpj={onLookupCnpj}
        onConfirm={onConfirm}
      />,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(
      <CnpjLookupModal
        open={true}
        onClose={onClose}
        onLookupCnpj={onLookupCnpj}
        onConfirm={onConfirm}
      />,
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Cadastro Rápido por CNPJ")).toBeInTheDocument();
    expect(screen.getByLabelText("CNPJ da Empresa")).toBeInTheDocument();
  });

  it("validates invalid CNPJ check digits without calling onLookupCnpj", async () => {
    const onLookupCnpj = vi.fn<(cleanCnpj: string) => Promise<CnpjLookupResult>>();
    const onConfirm = vi.fn();

    render(
      <CnpjLookupModal
        open={true}
        onClose={vi.fn()}
        onLookupCnpj={onLookupCnpj}
        onConfirm={onConfirm}
      />,
    );

    const cnpjInput = screen.getByLabelText("CNPJ da Empresa");
    fireEvent.change(cnpjInput, { target: { value: "11222333000100" } });

    const lookupButton = screen.getByRole("button", { name: "Consultar" });
    expect(lookupButton).toBeEnabled();
    fireEvent.click(lookupButton);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Os dígitos verificadores do CNPJ informado são inválidos.",
      );
    });
    expect(onLookupCnpj).not.toHaveBeenCalled();
  });

  it("triggers onLookupCnpj with clean valid CNPJ and populates company form", async () => {
    const mockResult: CnpjLookupResult = {
      cnpj: "11222333000181",
      legalName: "BigLar Móveis e Eletrodomésticos Ltda.",
      tradeName: "BigLar Móveis & Eletro",
      postalCode: "76801059",
      street: "Av. Sete de Setembro",
      number: "1200",
      neighborhood: "Centro",
      city: "Porto Velho",
      state: "RO",
    };
    const onLookupCnpj = vi.fn<(cleanCnpj: string) => Promise<CnpjLookupResult>>(
      async () => mockResult,
    );
    const onConfirm = vi.fn();

    render(
      <CnpjLookupModal
        open={true}
        onClose={vi.fn()}
        onLookupCnpj={onLookupCnpj}
        onConfirm={onConfirm}
      />,
    );

    const cnpjInput = screen.getByLabelText("CNPJ da Empresa");
    fireEvent.change(cnpjInput, { target: { value: "11.222.333/0001-81" } });

    fireEvent.click(screen.getByRole("button", { name: "Consultar" }));

    await waitFor(() => {
      expect(onLookupCnpj).toHaveBeenCalledWith("11222333000181");
    });

    await waitFor(() => {
      expect(screen.getByLabelText(/Razão Social/i)).toHaveValue(
        "BigLar Móveis e Eletrodomésticos Ltda.",
      );
    });

    expect(screen.getByLabelText("Nome Fantasia")).toHaveValue(
      "BigLar Móveis & Eletro",
    );
    expect(screen.getByLabelText("Município")).toHaveValue("Porto Velho");
    expect(screen.getByLabelText("UF")).toHaveValue("RO");
  });
});
