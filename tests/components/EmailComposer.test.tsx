import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import EmailComposer, {
  type EmailBroadcastList,
  type EmailRecipient,
  type EmailSenderOption,
  type EmailSignatureOption,
} from "../../components/EmailComposer";

vi.mock("../../components/RichTextEditor", () => ({
  default: ({
    value,
    onChange,
    placeholder,
  }: {
    value?: string;
    onChange?: (html: string) => void;
    placeholder?: string;
  }) => (
    <textarea
      aria-label="Corpo do e-mail"
      placeholder={placeholder}
      value={value ?? ""}
      onChange={(e) => onChange?.(e.target.value)}
    />
  ),
}));

beforeAll(() => {
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = vi.fn();
  }
  if (!Element.prototype.hasPointerCapture) {
    Element.prototype.hasPointerCapture = () => false;
  }
  if (!Element.prototype.setPointerCapture) {
    Element.prototype.setPointerCapture = () => {};
  }
  if (!Element.prototype.releasePointerCapture) {
    Element.prototype.releasePointerCapture = () => {};
  }
});

const FROM_OPTIONS: EmailSenderOption[] = [
  { id: "vendas", label: "Comercial BigLar", email: "vendas@biglar.com.br" },
  { id: "posvenda", label: "Pós-Venda BigLar", email: "posvenda@biglar.com.br" },
];

const SIGNATURES: EmailSignatureOption[] = [
  {
    id: "comercial",
    label: "Assinatura Comercial",
    html: "<p><strong>BigLar Móveis &amp; Eletro</strong> — Conforto e qualidade para o seu lar</p>",
  },
  {
    id: "suporte",
    label: "Assinatura Pós-Venda",
    html: "<p>Central de Atendimento BigLar — (69) 3221-0000</p>",
  },
];

const BROADCAST_LISTS: EmailBroadcastList[] = [
  {
    id: "gerentes-ro",
    label: "Gerentes Rondônia",
    recipients: [
      { name: "Filial Porto Velho", email: "filial.pvh@biglar.com.br" },
      { name: "Filial Ji-Paraná", email: "filial.jpr@biglar.com.br" },
      { name: "Filial Ariquemes", email: "filial.arq@biglar.com.br" },
    ],
  },
  {
    id: "gerentes-am",
    label: "Gerentes Amazonas",
    recipients: [
      { name: "Filial Manaus", email: "filial.mao@biglar.com.br" },
    ],
  },
];

describe("EmailComposer", () => {
  it("renders in inline mode, fills subject, and enables send after adding a recipient", () => {
    render(
      <EmailComposer
        mode="inline"
        title="Comunicado de Campanha"
        onSend={vi.fn()}
      />,
    );

    expect(screen.getByText("Comunicado de Campanha")).toBeInTheDocument();

    const subjectInput = screen.getByLabelText("Assunto");
    fireEvent.change(subjectInput, { target: { value: "Campanha de Colchões e Estofados" } });
    expect(subjectInput).toHaveValue("Campanha de Colchões e Estofados");

    const sendButton = screen.getByRole("button", { name: "Enviar" });
    expect(sendButton).toBeDisabled();

    const toInput = screen.getByLabelText("Para");
    fireEvent.change(toInput, { target: { value: "filial.pvh@biglar.com.br" } });
    fireEvent.keyDown(toInput, { key: "Enter" });

    expect(screen.getByText("filial.pvh@biglar.com.br")).toBeInTheDocument();
    expect(sendButton).toBeEnabled();
  });

  it("renders fromOptions selector, triggers onFromChange, and passes fromId to onSend", async () => {
    const onFromChange = vi.fn();
    const onSend = vi.fn();

    render(
      <EmailComposer
        mode="inline"
        fromOptions={FROM_OPTIONS}
        defaultFromId="vendas"
        onFromChange={onFromChange}
        defaultTo={[{ name: "Filial Manaus", email: "filial.mao@biglar.com.br" }]}
        defaultSubject="Atualização de catálogo"
        defaultBody="<p>Confira a nova linha de salas e quartos.</p>"
        onSend={onSend}
      />,
    );

    const fromTrigger = screen.getByRole("combobox", { name: "Selecionar remetente" });
    expect(fromTrigger).toHaveTextContent("Comercial BigLar");

    fireEvent.click(fromTrigger);
    const secondOption = await screen.findByRole("option", { name: /Pós-Venda BigLar/i });
    fireEvent.click(secondOption);

    expect(onFromChange).toHaveBeenCalledWith("posvenda");
    expect(fromTrigger).toHaveTextContent("Pós-Venda BigLar");

    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));

    await waitFor(() => {
      expect(onSend).toHaveBeenCalledWith({
        to: [{ name: "Filial Manaus", email: "filial.mao@biglar.com.br" }],
        cc: [],
        bcc: [],
        subject: "Atualização de catálogo",
        body: "<p>Confira a nova linha de salas e quartos.</p>",
        attachments: [],
        fromId: "posvenda",
      });
    });
  });

  it("switches signatures via the signatures popover and supports removing signature", async () => {
    render(
      <EmailComposer
        mode="inline"
        signatures={SIGNATURES}
        defaultSignatureId="comercial"
      />,
    );

    expect(screen.getByText(/BigLar Móveis & Eletro/i)).toBeInTheDocument();

    const sigTrigger = screen.getByRole("button", { name: "Selecionar assinatura" });
    fireEvent.click(sigTrigger);

    const supportSigBtn = await screen.findByRole("button", { name: "Assinatura Pós-Venda" });
    fireEvent.click(supportSigBtn);

    expect(screen.getByText(/Central de Atendimento BigLar/i)).toBeInTheDocument();
    expect(screen.queryByText(/BigLar Móveis & Eletro/i)).not.toBeInTheDocument();

    fireEvent.click(sigTrigger);
    const noSigBtn = await screen.findByRole("button", { name: "Sem assinatura" });
    fireEvent.click(noSigBtn);

    expect(screen.queryByText(/Central de Atendimento BigLar/i)).not.toBeInTheDocument();
  });

  it("inserts broadcastLists recipients in 1 click and deduplicates existing addresses", async () => {
    const initialTo: EmailRecipient[] = [
      { name: "Porto Velho Existente", email: "FILIAL.PVH@biglar.com.br" },
    ];
    const onSend = vi.fn();

    render(
      <EmailComposer
        mode="inline"
        defaultTo={initialTo}
        defaultSubject="Relatório semanal RO"
        broadcastLists={BROADCAST_LISTS}
        onSend={onSend}
      />,
    );

    const listsTrigger = screen.getByRole("button", { name: "Adicionar lista de distribuição" });
    fireEvent.click(listsTrigger);

    const roListButton = await screen.findByRole("button", { name: /Gerentes Rondônia/i });
    fireEvent.click(roListButton);

    expect(screen.getByText("Porto Velho Existente")).toBeInTheDocument();
    expect(screen.getByText("Filial Ji-Paraná")).toBeInTheDocument();
    expect(screen.getByText("Filial Ariquemes")).toBeInTheDocument();
    expect(screen.queryByText("Filial Porto Velho")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));

    await waitFor(() => {
      expect(onSend).toHaveBeenCalledTimes(1);
    });

    const payload = onSend.mock.calls[0][0];
    expect(payload.to).toHaveLength(3);
    expect(payload.to.map((r: EmailRecipient) => r.email.toLowerCase())).toEqual([
      "filial.pvh@biglar.com.br",
      "filial.jpr@biglar.com.br",
      "filial.arq@biglar.com.br",
    ]);
  });
});
