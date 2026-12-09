"use client";

import React from "react";
import ChatMessage, { type ChatMessageProps } from "@/components/ChatMessage";
import ChatComposer from "@/components/ChatComposer";
import ChatConversationItem from "@/components/ChatConversationItem";
import ChatWindow, { type ChatConversation } from "@/components/ChatWindow";
import EmailComposer, { type EmailAttachment } from "@/components/EmailComposer";
import NotificationBell, { type NotificationItem } from "@/components/NotificationBell";
import SmartObject, { type SmartObjectProps } from "@/components/SmartObject";
import Switch from "@/components/form/Switch";
import ContextMenu from "@/components/ContextMenu";
import CodeBlock from "@/components/CodeBlock";
import toast from "@/components/Toast";
import type { EntitySuggestion } from "@/components/ChatComposer";
import type { EntityResolver } from "@/components/ChatMessage";
import { SectionHeader, DemoCard, PropsTable } from "@/app/showcase/_shared";

const DEMO_CONTACTS = [
  { name: "Ana Souza",      email: "ana.souza@empresa.com" },
  { name: "Bruno Lima",     email: "bruno.lima@empresa.com" },
  { name: "Carla Matos",    email: "carla.matos@empresa.com" },
  { name: "Diego Ferreira", email: "diego@infra.empresa.com" },
  { name: "Suporte TI",     email: "suporte@empresa.com" },
];

const DEMO_FROM_OPTIONS = [
  { id: "operacoes", label: "Operações Cloud", email: "operacoes@acmecloud.io" },
  { id: "suporte", label: "Suporte Enterprise", email: "suporte@acmecloud.io" },
  { id: "comercial", label: "Equipe Comercial", email: "comercial@acmecloud.io" },
];

const DEMO_SIGNATURES = [
  {
    id: "padrao",
    label: "Padrão Corporativo",
    html: "<strong>Operações — Acme Cloud</strong><br/>Plataforma SaaS Corporativa · <a href=\"https://acmecloud.io\">acmecloud.io</a>",
  },
  {
    id: "suporte",
    label: "Suporte Técnico",
    html: "<strong>Suporte Enterprise · SLA 99,9%</strong><br/>Atendimento 24/7 — Portal do Cliente",
  },
  {
    id: "curta",
    label: "Compacta",
    html: "Atenciosamente,<br/><strong>Equipe Acme Cloud</strong>",
  },
];

const DEMO_BROADCAST_LISTS = [
  {
    id: "engenharia",
    label: "Time de Engenharia",
    count: 3,
    recipients: [
      { name: "Bruno Lima", email: "bruno.lima@empresa.com" },
      { name: "Diego Ferreira", email: "diego@infra.empresa.com" },
      { name: "Suporte TI", email: "suporte@empresa.com" },
    ],
  },
  {
    id: "lideranca",
    label: "Liderança de Produto",
    count: 2,
    recipients: [
      { name: "Ana Souza", email: "ana.souza@empresa.com" },
      { name: "Carla Matos", email: "carla.matos@empresa.com" },
    ],
  },
];

const INITIAL_DEMO_ATTACHMENTS: EmailAttachment[] = [
  { id: "att-1", name: "relatorio-sla-q2.pdf", size: 428_000, type: "application/pdf" },
  { id: "att-2", name: "arquitetura-dashboard.png", size: 184_500, type: "image/png" },
  { id: "att-3", name: "logs-release-v2.zip", size: 1_240_000, type: "application/zip" },
];

function EmailComposerDemo() {
  const [attachments, setAttachments] = React.useState<EmailAttachment[]>(INITIAL_DEMO_ATTACHMENTS);
  return (
    <EmailComposer
      fromOptions={DEMO_FROM_OPTIONS}
      defaultFromId="operacoes"
      onFromChange={(id) => {
        const sender = DEMO_FROM_OPTIONS.find((o) => o.id === id);
        if (sender) toast(`Remetente alterado para ${sender.email}`);
      }}
      defaultTo={[{ name: "Ana Souza", email: "ana.souza@empresa.com" }]}
      defaultSubject="Resumo da Release v2.4 & Relatório de SLA"
      contactSuggestions={DEMO_CONTACTS}
      broadcastLists={DEMO_BROADCAST_LISTS}
      signatures={DEMO_SIGNATURES}
      defaultSignatureId="padrao"
      attachments={attachments}
      templates={[
        {
          id: "release-notes",
          label: "Comunicado de Release",
          subject: "Release v2.4 disponível em produção",
          body: "<p>Olá equipe,</p><p>A versão <strong>v2.4</strong> foi publicada com melhorias de performance na API e novos relatórios analíticos no painel.</p><p>Confira os anexos para o relatório completo de SLA.</p>",
        },
        {
          id: "onboarding",
          label: "Boas-vindas Onboarding",
          subject: "Acesso liberado ao workspace corporativo",
          body: "<p>Olá,</p><p>Seu acesso ao ambiente corporativo foi ativado. Em caso de dúvidas técnicas, responda a este e-mail ou abra um chamado no portal.</p>",
        },
      ]}
      onAttach={(files) => {
        const newAtts: EmailAttachment[] = files.map((f, i) => ({
          id: `${Date.now()}-${i}`,
          name: f.name,
          size: f.size,
          type: f.type,
        }));
        setAttachments((prev) => [...prev, ...newAtts]);
        toast(`${files.length} arquivo(s) anexado(s)`);
      }}
      onRemoveAttachment={(id) => setAttachments((prev) => prev.filter((a) => a.id !== id))}
      onSend={(p) => {
        const fromInfo = p.fromId ? ` via ${p.fromId}` : "";
        toast(`Enviado${fromInfo} para ${p.to.map((r) => r.email).join(", ")}`);
      }}
      onDiscard={() => { toast("Mensagem descartada"); }}
    />
  );
}

// ── ActivityFeed demo data ────────────────────────────────────────────────────

const CHAT_MESSAGES_ANA: ChatMessageProps[] = [
  { senderName: "Ana Souza", content: "Oi! A reunião de amanhã ainda está de pé?", timestamp: "09:40", showAvatar: true },
  { content: "Sim! Às 10h na sala 2.", mine: true, timestamp: "09:41", status: "read", showAvatar: false },
  { senderName: "Ana Souza", content: "Perfeito. Você pode enviar a pauta antes?", timestamp: "09:42", showAvatar: false },
  { content: "Claro, mando em breve 👍", mine: true, timestamp: "09:43", status: "delivered", showAvatar: false },
  { senderName: "Ana Souza", type: "typing", showAvatar: true },
];

const CHAT_MESSAGES_BRUNO: ChatMessageProps[] = [
  { senderName: "Bruno Lima", content: "Deploy feito com sucesso ✅", timestamp: "18:28", showAvatar: true },
  { content: "Ótimo trabalho! Ambiente de produção?", mine: true, timestamp: "18:29", status: "read", showAvatar: false },
  {
    type: "attachment",
    senderName: "Bruno Lima",
    attachment: { name: "deploy-log.txt", size: "4.2 KB" },
    timestamp: "18:30",
    showAvatar: false,
  },
  { content: "Log do deploy, tudo certo.", mine: false, senderName: "Bruno Lima", timestamp: "18:30", showAvatar: false },
];

const CHAT_CONVERSATIONS: ChatConversation[] = [
  {
    id: "ana",
    name: "Ana Souza",
    online: true,
    unread: 2,
    lastMessage: "Você pode enviar a pauta antes?",
    lastMessageTime: "09:42",
    messages: CHAT_MESSAGES_ANA.filter((m) => m.type !== "typing"),
  },
  {
    id: "bruno",
    name: "Bruno Lima",
    online: false,
    unread: 0,
    lastMessage: "Log do deploy, tudo certo.",
    lastMessageTime: "ontem",
    messages: CHAT_MESSAGES_BRUNO,
  },
  {
    id: "equipe",
    name: "Equipe Produto",
    online: false,
    unread: 5,
    lastMessage: "Carlos: alguém viu o Figma novo?",
    lastMessageTime: "08:15",
    messages: [
      { senderName: "Carlos Mendes", content: "Alguém viu o link do novo Figma?", timestamp: "08:15", showAvatar: true },
      { senderName: "Carlos Mendes", content: "Mando aqui depois.", timestamp: "08:16", showAvatar: false },
    ],
  },
  {
    id: "dani",
    name: "Daniela Costa",
    online: true,
    unread: 0,
    lastMessage: "Pode revisar meu PR?",
    lastMessageTime: "seg",
    messages: [
      { senderName: "Daniela Costa", content: "Oi! Pode revisar meu PR quando tiver um tempinho?", timestamp: "10:00", showAvatar: true },
      { content: "Claro! Deixa eu terminar esse ticket.", mine: true, timestamp: "10:05", status: "read", showAvatar: false },
    ],
  },
];

// ── Smart Object demo data ─────────────────────────────────────────────────

const SMART_ENTITY_REGISTRY: Record<string, SmartObjectProps> = {
  VENDA123: {
    kind: "VENDA",
    ref_id: "VENDA123",
    title: "Proposta de Venda",
    status: "analyzing",
    mode: "card",
    fields: [
      { label: "Cliente",       value: "Eletrônica Rápida Ltda." },
      { label: "Valor",         value: "R$ 48.500,00",            highlight: true },
      { label: "Parcelas",      value: "12×" },
      { label: "Vendedor",      value: "João Pedro Silva" },
      { label: "Data entrada",  value: "12/01/2025" },
      { label: "Prazo análise", value: "15/01/2025",              warning: true },
    ],
    actions: [
      {
        id: "aprovar",
        label: "Aprovar",
        variant: "success" as const,
        onClick: () => new Promise((r) => setTimeout(r, 1500)),
      },
      {
        id: "recusar",
        label: "Recusar",
        variant: "danger" as const,
        onClick: () => new Promise((r) => setTimeout(r, 1200)),
      },
      {
        id: "pedir-info",
        label: "Pedir informações",
        variant: "secondary" as const,
        onClick: () => new Promise((r) => setTimeout(r, 800)),
      },
    ],
  },
  CLIENTE42: {
    kind: "CLIENTE",
    ref_id: "CLIENTE42",
    title: "Eletrônica Rápida Ltda.",
    status: "approved",
    mode: "card",
    fields: [
      { label: "CNPJ",            value: "12.345.678/0001-99" },
      { label: "Limite aprovado", value: "R$ 150.000,00",       highlight: true },
      { label: "Score",           value: "A2 — Baixo Risco" },
      { label: "Fundação",        value: "2008" },
      { label: "Setor",           value: "Varejo Eletrônico" },
    ],
    actions: [
      {
        id: "ver-historico",
        label: "Ver histórico",
        variant: "secondary" as const,
        onClick: () => new Promise((r) => setTimeout(r, 600)),
      },
    ],
  },
  PEDIDO77: {
    kind: "PEDIDO",
    ref_id: "PEDIDO77",
    title: "Pedido de Compra",
    status: "pending",
    mode: "card",
    fields: [
      { label: "Itens",       value: "14 SKUs" },
      { label: "Total",       value: "R$ 22.300,00",  highlight: true },
      { label: "Entrega",     value: "20/01/2025",    warning: true },
      { label: "Transportadora", value: "Rápido Log" },
    ],
    actions: [
      {
        id: "confirmar",
        label: "Confirmar pedido",
        variant: "success" as const,
        onClick: () => new Promise((r) => setTimeout(r, 1000)),
      },
    ],
  },
};

const SMART_ENTITY_SUGGESTIONS: EntitySuggestion[] = [
  { ref_id: "VENDA123",  label: "Proposta de Venda",         meta: "Analisando"      },
  { ref_id: "CLIENTE42", label: "Eletrônica Rápida Ltda.",   meta: "Aprovado"        },
  { ref_id: "PEDIDO77",  label: "Pedido de Compra",          meta: "Aguardando"      },
];

const smartEntityResolver: EntityResolver = (ref_id) => {
  const e = SMART_ENTITY_REGISTRY[ref_id];
  if (!e) return undefined;
  return { kind: e.kind, title: e.title, status: e.status };
};

const SMART_CHAT_CONV: ChatConversation[] = [
  {
    id: "credito",
    name: "Análise de Crédito",
    online: true,
    unread: 1,
    lastMessage: "Vou dar uma olhada já.",
    lastMessageTime: "agora",
    messages: [
      {
        senderName: "João Pedro (Vendas)",
        content: "Oi! Precisa liberar a @VENDA123 hoje — o cliente está aguardando. Pode checar o @CLIENTE42 também?",
        timestamp: "10:15",
        showAvatar: true,
      },
      {
        content: "Ok, estava esperando a documentação do cliente. Vou dar uma olhada já.",
        mine: true,
        timestamp: "10:17",
        status: "read" as const,
        showAvatar: false,
      },
      {
        senderName: "João Pedro (Vendas)",
        content: "Ótimo! E se precisar do pedido de compra, é o @PEDIDO77.",
        timestamp: "10:18",
        showAvatar: false,
      },
    ],
  },
];

// Stable reference — Date.now() must not be called inside useState (impure during render).
const COMM_REF = new Date("2026-04-05T14:00:00.000Z").getTime();
const INITIAL_NOTIFS: NotificationItem[] = [
  { id: "dn1", type: "success", title: "Deploy concluído", description: "Versão 2.4.1 publicada em produção sem erros.", timestamp: new Date(COMM_REF - 5 * 60_000), reference: { label: "ver-2.4.1", href: "#" } },
  { id: "dn2", type: "warning", title: "Limite de uso próximo", description: "Você está a 85% do limite mensal do plano atual.", timestamp: new Date(COMM_REF - 35 * 60_000), href: "#" },
  { id: "dn3", type: "info", title: "Novo membro adicionado", description: "Ana Lima entrou na equipe como desenvolvedora.", timestamp: new Date(COMM_REF - 2 * 3600_000), avatarFallback: "AL", read: true },
  { id: "dn4", type: "danger", title: "Falha no webhook", description: "3 tentativas sem resposta do endpoint /api/events.", timestamp: new Date(COMM_REF - 26 * 3600_000), reference: { label: "Ver logs", href: "#" }, read: true },
  { id: "dn5", title: "Relatório mensal disponível", description: "O relatório de março já pode ser baixado.", timestamp: new Date(COMM_REF - 8 * 24 * 3600_000), href: "#", read: true },
];

/** Seções de demonstração da categoria "communication". Cada chave é o id da seção (âncora usada na showcase e em /components). */
export function useCommunicationSections(): Record<string, React.ReactNode> {
  const [demoNotifs, setDemoNotifs] = React.useState<NotificationItem[]>(INITIAL_NOTIFS);

    return {
    "chat": (
<section id="chat" className="space-y-10 pb-10 sm:pb-14">
            <SectionHeader
              label="Chat"
              title="Mensagens"
              description="Componentes de chat corporativo: bolhas de mensagem, composer, lista de conversas e janela flutuante minimizável. Construídos com Avatar e Button existentes."
            />

            {/* Row 1: Bubbles + Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DemoCard
                id="chat-bubbles"
                title="Bolhas de texto"
                code={`import ChatMessage from "@/components/ChatMessage";

<div className="space-y-2">
  <ChatMessage senderName="Ana Souza" content="Olá! Tudo certo com o deploy?" timestamp="09:41" showAvatar />
  <ChatMessage mine content="Tudo certo, pipeline verde em produção!" timestamp="09:42" status="read" showAvatar={false} />
</div>`}
              >
                <div className="space-y-2">
                  {CHAT_MESSAGES_ANA.map((msg, i) => (
                    <ChatMessage key={i} {...msg} />
                  ))}
                </div>
              </DemoCard>

              <DemoCard
                id="chat-status"
                title="Status de entrega (mine)"
                code={`import ChatMessage from "@/components/ChatMessage";

<div className="space-y-2">
  <ChatMessage content="Enviando…" mine timestamp="10:00" status="sending" showAvatar={false} />
  <ChatMessage content="Enviado" mine timestamp="10:00" status="sent" showAvatar={false} />
  <ChatMessage content="Entregue" mine timestamp="10:01" status="delivered" showAvatar={false} />
  <ChatMessage content="Lido" mine timestamp="10:01" status="read" showAvatar={false} />
  <ChatMessage content="Falha no envio" mine timestamp="10:02" status="failed" showAvatar={false} />
</div>`}
              >
                <div className="space-y-2">
                  <ChatMessage content="Enviando…" mine timestamp="10:00" status="sending" showAvatar={false} />
                  <ChatMessage content="Enviado" mine timestamp="10:00" status="sent" showAvatar={false} />
                  <ChatMessage content="Entregue" mine timestamp="10:01" status="delivered" showAvatar={false} />
                  <ChatMessage content="Lido ✓✓ azul" mine timestamp="10:01" status="read" showAvatar={false} />
                  <ChatMessage content="Falha no envio" mine timestamp="10:02" status="failed" showAvatar={false} />
                </div>
              </DemoCard>
            </div>

            {/* Row 2: Types + Reply */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DemoCard
              id="chat-types"
              title="Tipos de mensagem"
              code={`import ChatMessage from "@/components/ChatMessage";

<div className="space-y-2">
  <ChatMessage
    type="attachment"
    senderName="Bruno Lima"
    attachment={{ name: "relatorio-q4.pdf", size: "3.8 MB" }}
    content="Segue o relatório para revisão."
    timestamp="14:10"
    showAvatar
  />
  <ChatMessage type="system" content="Bruno Lima adicionou Carla ao canal" />
</div>`}
            >
              <div className="space-y-3">
                <p className="text-xs font-medium text-muted-foreground uppercase">Arquivo anexado</p>
                <ChatMessage
                  type="attachment"
                  senderName="Bruno Lima"
                  attachment={{ name: "relatorio-q4-2025.pdf", size: "3.8 MB" }}
                  content="Segue o relatório para revisão."
                  timestamp="14:10"
                  showAvatar={true}
                />
                <ChatMessage
                  type="attachment"
                  mine
                  attachment={{ name: "proposta-comercial.docx", size: "1.2 MB" }}
                  timestamp="14:12"
                  status="read"
                  showAvatar={false}
                />
                <p className="text-xs font-medium text-muted-foreground uppercase mt-4">Áudio</p>
                <ChatMessage
                  type="audio"
                  senderName="Ana Souza"
                  audioDuration="0:42"
                  timestamp="15:23"
                  showAvatar={true}
                />
                <ChatMessage
                  type="audio"
                  mine
                  audioDuration="1:08"
                  timestamp="15:25"
                  status="delivered"
                  showAvatar={false}
                />
                <p className="text-xs font-medium text-muted-foreground uppercase mt-4">Imagem</p>
                <ChatMessage
                  type="image"
                  senderName="Ana Souza"
                  imageUrl="https://placehold.co/220x160/e0e7ff/4f46e5?text=Imagem"
                  imageAlt="Imagem compartilhada"
                  content="Veja esse screenshot!"
                  timestamp="09:55"
                  showAvatar={true}
                />
                <ChatMessage
                  type="image"
                  mine
                  imageUrl="https://placehold.co/220x160/f0fdf4/166534?text=Captura"
                  imageAlt="Minha captura"
                  timestamp="09:56"
                  status="read"
                  showAvatar={false}
                />
              </div>
            </DemoCard>

            <DemoCard
              id="chat-reply-reactions"
              title="Reply e reações"
              code={`import ChatMessage from "@/components/ChatMessage";

<ChatMessage
  mine
  replyTo={{ senderName: "Ana Souza", content: "Reunião confirmada para segunda às 10h." }}
  content="Perfeito, já bloqueei na agenda!"
  timestamp="08:32"
  status="read"
  showAvatar={false}
  reactions={[
    { emoji: "👍", count: 2, reacted: true },
    { emoji: "🎉", count: 1, reacted: false },
  ]}
/>`}
            >
              <div className="space-y-2">
                <ChatMessage
                  senderName="Ana Souza"
                  content="Reunião confirmada para segunda às 10h."
                  timestamp="08:30"
                  showAvatar={true}
                />
                <ChatMessage
                  mine
                  replyTo={{ senderName: "Ana Souza", content: "Reunião confirmada para segunda às 10h." }}
                  content="Perfeito, já bloqueei na agenda!"
                  timestamp="08:32"
                  status="read"
                  showAvatar={false}
                  reactions={[
                    { emoji: "👍", count: 2, reacted: true },
                    { emoji: "🎉", count: 1, reacted: false },
                  ]}
                />
                <ChatMessage
                  senderName="Ana Souza"
                  replyTo={{ senderName: "Você", content: "Perfeito, já bloqueei na agenda!" }}
                  content="Ótimo! Vejo vocês lá."
                  timestamp="08:33"
                  showAvatar={false}
                  reactions={[{ emoji: "❤️", count: 3, reacted: false }]}
                />
              </div>
            </DemoCard>
            </div>{/* /Row 2 */}

            {/* Row 3: Typing + Composers */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <DemoCard
                id="chat-typing"
                title="Indicador de digitação"
                code={`import ChatMessage from "@/components/ChatMessage";

<div className="space-y-2">
  <ChatMessage content="Tudo bem?" mine timestamp="11:00" status="read" showAvatar={false} />
  <ChatMessage senderName="Bruno Lima" type="typing" showAvatar />
</div>`}
              >
                <div className="space-y-2">
                  <ChatMessage content="Tudo bem?" mine timestamp="11:00" status="read" showAvatar={false} />
                  <ChatMessage senderName="Bruno Lima" type="typing" showAvatar={true} />
                </div>
              </DemoCard>

              <DemoCard
                id="chat-composer"
                title="Composer — toolbar"
                code={`import ChatComposer from "@/components/ChatComposer";

<ChatComposer
  placeholder="Escreva uma mensagem..."
  onSend={(message) => console.log("Enviado:", message)}
  onAttach={() => console.log("Anexar arquivo")}
  onEmoji={() => console.log("Abrir emojis")}
  onVoice={() => console.log("Gravar áudio")}
/>`}
              >
                <div className="rounded-[var(--radius-card)] border border-border overflow-hidden">
                  <ChatComposer
                    onSend={() => {}}
                    onAttach={() => toast("Anexar arquivo")}
                    onEmoji={() => toast("Emoji picker")}
                    onVoice={() => toast("Gravar áudio")}
                  />
                </div>
              </DemoCard>

              <DemoCard
                id="chat-composer-minimal"
                title="Composer — minimal"
                code={`import ChatComposer from "@/components/ChatComposer";

<ChatComposer
  variant="minimal"
  placeholder="Mensagem rápida…"
  onSend={(text) => console.log(text)}
  onVoice={() => console.log("Gravar áudio")}
/>`}
              >
                <div className="rounded-[var(--radius-card)] border border-border overflow-hidden">
                  <ChatComposer
                    variant="minimal"
                    placeholder="Mensagem rápida…"
                    onSend={() => {}}
                    onVoice={() => toast("Gravar áudio")}
                  />
                </div>
              </DemoCard>
            </div>{/* /Row 3 */}

            {/* Row 4: Reply composer + Conversation list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DemoCard
                id="chat-composer-reply"
                title="Composer com reply"
                code={`import ChatComposer from "@/components/ChatComposer";

<ChatComposer
  onSend={(text) => console.log(text)}
  onAttach={() => {}}
  onEmoji={() => {}}
  replyTo={{
    senderName: "Ana Souza",
    content: "Reunião confirmada para segunda às 10h.",
    onCancel: () => {},
  }}
/>`}
              >
                <div className="rounded-[var(--radius-card)] border border-border overflow-hidden">
                  <ChatComposer
                    onSend={() => {}}
                    onAttach={() => {}}
                    onEmoji={() => {}}
                    onVoice={() => {}}
                    replyTo={{
                      senderName: "Ana Souza",
                      content: "Reunião confirmada para segunda às 10h.",
                      onCancel: () => {},
                    }}
                  />
                </div>
              </DemoCard>

              <DemoCard
                id="chat-conversation-list"
                title="Lista de conversas"
                code={`import ChatConversationItem from "@/components/ChatConversationItem";

<div className="space-y-1">
  <ChatConversationItem
    name="Ana Souza"
    lastMessage="Você pode enviar a pauta antes?"
    timestamp="09:42"
    unread={2}
    online
    active
  />
  <ChatConversationItem
    name="Bruno Lima"
    lastMessage="Log do deploy, tudo certo."
    timestamp="ontem"
    pinned
  />
</div>`}
              >
                <div className="space-y-1">
                <ChatConversationItem
                  name="Ana Souza"
                  lastMessage="Você pode enviar a pauta antes?"
                  timestamp="09:42"
                  unread={2}
                  online
                  active
                />
                <ChatConversationItem
                  name="Bruno Lima"
                  lastMessage="Log do deploy, tudo certo."
                  timestamp="ontem"
                  pinned
                />
                <ChatConversationItem
                  name="Equipe Produto"
                  lastMessage="Carlos: alguém viu o Figma novo?"
                  timestamp="08:15"
                  unread={5}
                />
                <ChatConversationItem
                  name="Daniela Costa"
                  lastMessage="Pode revisar meu PR?"
                  timestamp="seg"
                  online
                  muted
                />
                </div>
              </DemoCard>
            </div>{/* /Row 4 */}

            {/* ChatWindow */}
            <DemoCard
              id="chat-window"
              title="Chat Window — flutuante e minimizável"
              code={`import ChatWindow, { type ChatConversation } from "@/components/ChatWindow";

const conversations: ChatConversation[] = [
  {
    id: "ana",
    name: "Ana Souza",
    online: true,
    unread: 2,
    lastMessage: "Você pode enviar a pauta antes?",
    lastMessageTime: "09:42",
    messages: [
      { senderName: "Ana Souza", content: "A reunião das 10h está confirmada?", timestamp: "09:40" },
      { content: "Sim, sala 2.", mine: true, timestamp: "09:41", status: "read" },
    ],
  },
];

<ChatWindow title="Mensagens" conversations={conversations} defaultOpen />`}
            >
              <p className="text-xs text-muted-foreground mb-4">
                Clique no botão azul para abrir. Navegue entre conversas, envie mensagens e minimize a janela.
              </p>
              <div className="relative bg-surface-muted rounded-[var(--radius-card)] border border-border flex items-end justify-end min-h-[480px]">
                {/* Faux app content — below the window via z-0 */}
                <div className="absolute inset-0 p-2 space-y-4 pointer-events-none z-0" aria-hidden>
                  <div className="space-y-2">
                    <div className="h-4 bg-border-strong rounded w-1/3" />
                    <div className="h-3 bg-border rounded w-2/3" />
                    <div className="h-3 bg-border rounded w-1/2" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-border-strong rounded w-1/4" />
                    <div className="h-3 bg-border rounded w-3/4" />
                    <div className="h-3 bg-border rounded w-1/2" />
                    <div className="h-3 bg-border rounded w-2/3" />
                  </div>
                </div>
                {/* ChatWindow — explicit z-10 to always render above faux content */}
                <div className="relative z-10 p-4">
                  <ChatWindow
                    title="Mensagens"
                    conversations={CHAT_CONVERSATIONS}
                    defaultOpen
                  />
                </div>
              </div>
            </DemoCard>

            {/* Smart Object chat */}
            <DemoCard
              id="smart-chat"
              title="Smart Object — objetos vivos no chat"
              code={`import ChatWindow from "@/components/ChatWindow";
import type { EntitySuggestion } from "@/components/ChatComposer";
import type { EntityResolver } from "@/components/ChatMessage";

const suggestions: EntitySuggestion[] = [
  { ref_id: "PROPOSTA123", label: "Proposta Enterprise", meta: "Analisando" },
  { ref_id: "CLIENTE42", label: "TechCore Sistemas", meta: "Aprovado" },
];

const resolver: EntityResolver = (refId) => ({
  kind: "VENDA",
  title: refId === "PROPOSTA123" ? "Proposta Enterprise" : "TechCore Sistemas",
  status: "analyzing",
});

<ChatWindow
  title="Análise Comercial"
  conversations={conversations}
  entitySuggestions={suggestions}
  entityResolver={resolver}
  entityRegistry={entityRegistry}
  defaultOpen
/>`}
            >
              <p className="text-xs text-muted-foreground mb-4">
                Digite <kbd className="px-1.5 py-0.5 rounded bg-muted text-foreground font-mono text-[11px]">@</kbd> no composer para ver sugestões de entidades. Clique num chip <span className="font-semibold text-brand">@VENDA123</span> para abrir o painel de detalhes com ações assíncronas.
              </p>
              <div className="relative bg-surface-muted rounded-[var(--radius-card)] border border-border flex items-end justify-end min-h-[480px]">
                <div className="absolute inset-0 p-2 space-y-4 pointer-events-none z-0" aria-hidden>
                  <div className="space-y-2">
                    <div className="h-4 bg-border-strong rounded w-1/4" />
                    <div className="h-3 bg-border rounded w-3/5" />
                    <div className="h-3 bg-border rounded w-2/5" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-border-strong rounded w-1/3" />
                    <div className="h-3 bg-border rounded w-4/5" />
                    <div className="h-3 bg-border rounded w-1/2" />
                  </div>
                </div>
                <div className="relative z-10 p-4">
                  <ChatWindow
                    title="Crédito"
                    conversations={SMART_CHAT_CONV}
                    defaultOpen
                    entitySuggestions={SMART_ENTITY_SUGGESTIONS}
                    entityResolver={smartEntityResolver}
                    entityRegistry={SMART_ENTITY_REGISTRY}
                  />
                </div>
              </div>
            </DemoCard>

            {/* SmartObject card standalone */}
            <DemoCard
              id="smart-object-card"
              title="SmartObject — cartão autônomo"
              code={`import SmartObject from "@/components/SmartObject";

<SmartObject
  kind="VENDA"
  ref_id="PROPOSTA123"
  title="Proposta Enterprise SaaS"
  status="analyzing"
  mode="card"
  fields={[
    { label: "Cliente", value: "TechCore Sistemas Ltda." },
    { label: "Valor", value: "R$ 48.500,00", highlight: true },
    { label: "Prazo", value: "15/05/2026", warning: true },
  ]}
  actions={[
    { id: "approve", label: "Aprovar", variant: "success", onClick: async () => {} },
    { id: "reject", label: "Recusar", variant: "danger", onClick: async () => {} },
  ]}
/>`}
            >
              <p className="text-xs text-muted-foreground mb-4">
                Variante <code className="text-brand">mode=&quot;card&quot;</code> com campos, status e ações assíncronas.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl">
                <SmartObject
                  {...SMART_ENTITY_REGISTRY["VENDA123"]}
                  ref_id="VENDA123"
                  mode="card"
                  onOpen={() => {}}
                />
                <SmartObject
                  {...SMART_ENTITY_REGISTRY["CLIENTE42"]}
                  ref_id="CLIENTE42"
                  mode="card"
                  onOpen={() => {}}
                />
              </div>
            </DemoCard>

            {/* Props */}
            <div id="chat-props" className="space-y-6">
              <div>
                <h3 className="text-base font-semibold text-foreground mb-3">ChatMessage</h3>
                <PropsTable rows={[
                  ["content",       "string",                                              "—",           "Texto da mensagem"],
                  ["senderName",    "string",                                              "—",           "Nome do remetente"],
                  ["avatarSrc",     "string",                                              "—",           "URL do avatar"],
                  ["mine",          "boolean",                                             "false",        "true = mensagem do usuário atual (direita, indigo)"],
                  ["type",          "'text'|'image'|'audio'|'attachment'|'typing'",        "'text'",       "Tipo de conteúdo"],
                  ["status",        "'sending'|'sent'|'delivered'|'read'|'failed'",        "—",           "Status de entrega (visível apenas em mine)"],
                  ["timestamp",     "string",                                              "—",           "Horário exibido na bolha"],
                  ["replyTo",       "{ senderName, content }",                             "—",           "Mensagem citada (reply)"],
                  ["reactions",     "{ emoji, count, reacted }[]",                         "—",           "Reações com emoji"],
                  ["attachment",    "{ name, size }",                                       "—",           "Metadados do arquivo (type='attachment')"],
                  ["imageUrl",      "string",                                              "—",           "URL da imagem (type='image')"],
                  ["audioDuration", "string",                                              "—",           "Duração do áudio (type='audio')"],
                  ["showAvatar",    "boolean",                                             "true",         "Exibe avatar e nome (false = mensagens agrupadas)"],
                  ["onReact",       "(emoji: string) => void",                             "—",           "Callback ao clicar em reação"],
                  ["onEntityClick", "(ref_id: string) => void",                            "—",           "Callback ao clicar num chip @ENTIDADE"],
                  ["entityResolver","EntityResolver",                                      "—",           "Resolve live kind/title/status de entidades no texto"],
                ]} />
              </div>
              <div>
                <h3 className="text-base font-semibold text-foreground mb-3">ChatComposer</h3>
                <PropsTable rows={[
                  ["onSend",            "(value: string) => void",   "—",          "Callback ao enviar mensagem"],
                  ["onAttach",          "() => void",                 "—",          "Callback ao clicar em anexar"],
                  ["onEmoji",           "() => void",                 "—",          "Callback ao clicar em emoji"],
                  ["onVoice",           "() => void",                 "—",          "Callback ao gravar áudio (exibido quando sem texto)"],
                  ["replyTo",           "{ senderName, content, onCancel }","—",  "Preview de reply com botão de cancelar"],
                  ["variant",           "'toolbar'|'minimal'",        "'toolbar'",  "toolbar = botões attach+emoji visíveis"],
                  ["placeholder",       "string",                     "—",          "Texto placeholder do textarea"],
                  ["disabled",          "boolean",                    "false",      "Desabilita o composer"],
                  ["entitySuggestions", "EntitySuggestion[]",         "—",          "Sugestões para o autocomplete @-mention"],
                ]} />
              </div>
              <div>
                <h3 className="text-base font-semibold text-foreground mb-3">ChatConversationItem</h3>
                <PropsTable rows={[
                  ["name",        "string",      "—",     "Nome do contato ou grupo"],
                  ["lastMessage", "string",      "—",     "Prévia da última mensagem"],
                  ["timestamp",   "string",      "—",     "Horário / data da última mensagem"],
                  ["unread",      "number",      "0",     "Contagem de mensagens não lidas"],
                  ["online",      "boolean",     "—",     "Exibe dot de status online"],
                  ["active",      "boolean",     "false", "Estado de seleção ativo"],
                  ["muted",       "boolean",     "false", "Ícone de conversa silenciada"],
                  ["pinned",      "boolean",     "false", "Ícone de conversa fixada"],
                  ["onClick",     "() => void",  "—",     "Callback ao clicar"],
                ]} />
              </div>
              <div>
                <h3 className="text-base font-semibold text-foreground mb-3">ChatWindow</h3>
                <PropsTable rows={[
                  ["conversations",   "ChatConversation[]",            "—",           "Lista de conversas com mensagens"],
                  ["title",           "string",                         "'Mensagens'", "Título no header da janela"],
                  ["defaultOpen",     "boolean",                        "false",       "Inicia na lista de conversas em vez do botão flutuante"],
                  ["onSend",          "(convId, msg) => void",          "—",           "Callback ao enviar mensagem"],
                  ["entitySuggestions","EntitySuggestion[]",            "—",           "Encaminhado ao composer para autocomplete @"],
                  ["entityResolver",  "EntityResolver",                 "—",           "Resolves chips inline nas mensagens"],
                  ["entityRegistry",  "Record<string, SmartObjectProps>","—",          "Dados completos para o drawer de detalhes"],
                ]} />
              </div>
              <div>
                <h3 className="text-base font-semibold text-foreground mb-3">SmartObject</h3>
                <PropsTable rows={[
                  ["kind",    "EntityKind",          "—",      "VENDA | CLIENTE | DOCUMENTO | PEDIDO | CHAMADO"],
                  ["ref_id",  "string",              "—",      "Código de referência exibido na badge @"],
                  ["title",   "string",              "—",      "Título do cartão"],
                  ["status",  "EntityStatus",        "—",      "pending | analyzing | approved | rejected | warning | done"],
                  ["fields",  "SmartObjectField[]",  "—",      "Linhas da tabela de detalhes"],
                  ["actions", "SmartObjectAction[]", "—",      "Botões de ação com callback async"],
                  ["mode",    "'chip'|'card'",        "'card'", "chip = inline na bolha, card = painel expandido"],
                  ["onOpen",  "() => void",          "—",      "Callback ao clicar no chip (mode='chip')"],
                ]} />
              </div>
            </div>
          </section>
    ),
    "email-composer": (
<section id="email-composer" className="space-y-10 pb-10 sm:pb-14">
            <SectionHeader
              label="Comunicação"
              title="Email Composer"
              description="Componente de composição de email com seletor de remetente, listas de distribuição, destinatários com autocomplete, múltiplas assinaturas, modelos, editor rico e anexos via arrastar-e-soltar."
            />

            <DemoCard
              id="email-composer-window"
              title="Modo janela — completo (remetente, listas, assinaturas e drag-and-drop)"
              code={`import EmailComposer from "@/components/EmailComposer";

<EmailComposer
  fromOptions={[
    { id: "ops", label: "Operações Cloud", email: "ops@acmecloud.io" },
    { id: "support", label: "Suporte Enterprise", email: "suporte@acmecloud.io" },
  ]}
  defaultFromId="ops"
  defaultTo={[{ name: "Ana Souza", email: "ana.souza@empresa.com" }]}
  defaultSubject="Resumo da Release v2.4 & Relatório de SLA"
  signatures={[
    { id: "default", label: "Padrão", html: "<strong>Equipe Acme Cloud</strong>" },
  ]}
  defaultSignatureId="default"
  onSend={(payload) => console.log("Enviado:", payload)}
  onDiscard={() => console.log("Descartado")}
/>`}
            >
              <div className="p-6 flex justify-center">
                <EmailComposerDemo />
              </div>
            </DemoCard>

            <DemoCard
              id="email-composer-inline"
              title="Modo inline (em formulário)"
              code={`import EmailComposer from "@/components/EmailComposer";

<EmailComposer
  mode="inline"
  defaultTo={[{ name: "Suporte", email: "suporte@acmecloud.io" }]}
  defaultSubject="Solicitação de suporte técnico"
  onSend={(payload) => console.log("Enviado:", payload)}
  onDiscard={() => console.log("Descartado")}
/>`}
            >
              <div className="p-6">
                <EmailComposer
                  mode="inline"
                  defaultTo={[{ name: "Suporte", email: "suporte@empresa.com" }]}
                  defaultSubject="Solicitação de suporte"
                  contactSuggestions={DEMO_CONTACTS}
                  onSend={(p) => { toast(`Enviado para ${p.to.map((r) => r.email).join(", ")}`); }}
                  onDiscard={() => { toast("Descartado"); }}
                />
              </div>
            </DemoCard>

            <div id="email-composer-props" className="space-y-4">
              <h3 className="text-base font-semibold text-foreground">Props</h3>
              <PropsTable rows={[
                ["fromOptions",        "EmailSenderOption[]",     "[]",           "Contas remetentes para o seletor De:"],
                ["defaultFromId",      "string",                  "—",            "ID do remetente inicialmente selecionado"],
                ["onFromChange",       "(id: string) => void",    "—",            "Callback ao trocar o remetente"],
                ["defaultTo",          "EmailRecipient[]",        "[]",           "Destinatários iniciais"],
                ["defaultCc",          "EmailRecipient[]",        "[]",           "CC inicial"],
                ["defaultBcc",         "EmailRecipient[]",        "[]",           "BCC inicial"],
                ["defaultSubject",     "string",                  "''",           "Assunto inicial"],
                ["defaultBody",        "string",                  "''",           "Corpo HTML inicial"],
                ["signature",          "string",                  "—",            "HTML da assinatura única (zona separada)"],
                ["signatures",         "EmailSignatureOption[]",  "[]",           "Assinaturas selecionáveis no rodapé"],
                ["defaultSignatureId", "string",                  "—",            "ID da assinatura inicialmente ativa"],
                ["broadcastLists",     "EmailBroadcastList[]",    "[]",           "Listas de distribuição para inserção em 1 clique"],
                ["contactSuggestions", "EmailRecipient[]",        "[]",           "Contatos para autocomplete"],
                ["templates",          "EmailTemplate[]",         "[]",           "Modelos prontos de assunto e corpo"],
                ["bodyToolbar",        "ToolbarGroup[]",          "padrão email", "Grupos de toolbar do editor"],
                ["title",              "string",                  "'Nova mensagem'",  "Título na barra do composer"],
                ["mode",               "'window'|'inline'",       "'window'",     "Exibição como janela ou inline"],
                ["attachments",        "EmailAttachment[]",       "[]",           "Anexos controlados externamente"],
                ["onSend",             "(p: EmailPayload) => void","—",           "Callback de envio (inclui fromId quando ativo)"],
                ["onDiscard",          "() => void",              "—",            "Callback de descarte"],
                ["onAttach",           "(files: File[]) => void", "—",            "Callback ao adicionar anexos (clique ou drag-and-drop)"],
                ["sending",            "boolean",                 "false",        "Estado de envio (loading no botão)"],
              ]} />
            </div>
          </section>
    ),
    "notification-bell": (
<section id="notification-bell" className="space-y-10 pb-10 sm:pb-14">
            <SectionHeader
              label="Header"
              title="Notification Bell"
              description="Sino de notificações com contagem, painel agrupado por data, avatar, referência clicável e ações por item."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <DemoCard
                id="notification-bell-demo"
                title="Demo interativo — clique no sino"
                code={`import { useState } from "react";
import NotificationBell, { type NotificationItem } from "@/components/NotificationBell";

const [items, setItems] = useState<NotificationItem[]>([
  {
    id: "n1",
    type: "success",
    title: "Deploy concluído",
    description: "Versão 2.4.1 publicada em produção.",
    timestamp: new Date(),
  },
]);

<NotificationBell
  notifications={items}
  onMarkRead={(id) => setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))}
  onMarkAllRead={() => setItems((prev) => prev.map((n) => ({ ...n, read: true })))}
  onDismiss={(id) => setItems((prev) => prev.filter((n) => n.id !== id))}
/>`}
              >
                <div className="flex items-center gap-4">
                  <NotificationBell
                    notifications={demoNotifs}
                    onMarkRead={(id) => setDemoNotifs((p) => p.map((n) => n.id === id ? { ...n, read: true } : n))}
                    onMarkAllRead={() => setDemoNotifs((p) => p.map((n) => ({ ...n, read: true })))}
                    onDismiss={(id) => setDemoNotifs((p) => p.filter((n) => n.id !== id))}
                  />
                  <span className="text-sm text-muted-foreground">← clique para abrir o painel</span>
                </div>
              </DemoCard>

              <DemoCard
                id="notification-bell-empty"
                title="Estado vazio"
                code={`import NotificationBell from "@/components/NotificationBell";

<NotificationBell notifications={[]} />`}
              >
                <div className="flex items-center gap-4">
                  <NotificationBell notifications={[]} />
                  <span className="text-sm text-muted-foreground">← sem notificações</span>
                </div>
              </DemoCard>
            </div>

            <div className="mt-6 space-y-4">
              <CodeBlock filename="NotificationBell.tsx" language="tsx" code={`import NotificationBell, { type NotificationItem } from "@/components/NotificationBell";

const [notifs, setNotifs] = useState<NotificationItem[]>([
  {
    id: "1",
    type: "success",            // default | info | success | warning | danger
    title: "Deploy concluído",
    description: "v2.4.1 publicada sem erros.",
    timestamp: new Date(),      // Date ou ISO string
    reference: { label: "ver-2.4.1", href: "/releases/2.4.1" },
  },
  {
    id: "2",
    type: "info",
    title: "Novo membro",
    description: "Ana Lima entrou na equipe.",
    timestamp: new Date(Date.now() - 2 * 3600_000),
    avatarFallback: "AL",       // ou avatar: "/foto.jpg"
    read: true,
  },
]);

<NotificationBell
  notifications={notifs}
  onMarkRead={(id) => setNotifs((p) => p.map((n) => n.id === id ? { ...n, read: true } : n))}
  onMarkAllRead={() => setNotifs((p) => p.map((n) => ({ ...n, read: true })))}
  onDismiss={(id) => setNotifs((p) => p.filter((n) => n.id !== id))}
  onNotificationClick={(n) => console.log("clicked", n.id)}
/>`} />
            </div>

            <div id="notification-bell-props" className="space-y-4">
              <PropsTable rows={[
                ["notifications",        "NotificationItem[]",              "[]",  "Lista de notificações"],
                ["onMarkRead",           "(id: string) => void",            "—",   "Chamado ao marcar uma notificação como lida"],
                ["onMarkAllRead",        "() => void",                      "—",   "Chamado ao marcar todas como lidas"],
                ["onDismiss",            "(id: string) => void",            "—",   "Remove uma notificação da lista"],
                ["onNotificationClick",  "(n: NotificationItem) => void",   "—",   "Chamado ao clicar em qualquer notificação"],
                ["componentId",          "string",                          "—",   "Identificador para controle de acesso"],
              ]} />
              <p className="text-xs text-muted-foreground mt-2">
                NotificationItem:{" "}
                <code className="font-mono text-brand">
                  {"{ id, title, timestamp, type?, description?, href?, reference?, avatar?, avatarFallback?, read?, onClick? }"}
                </code>
              </p>
            </div>
          </section>
    ),
    "interactions": (
<section id="interactions">
            <SectionHeader
              label="Interação"
              title="Switch e Context Menu"
              description="Toggle para ativar/desativar configurações e menu de contexto acionado por clique-direito, clique simples ou teclas de atalho."
            />

            <DemoCard
              id="switch-sizes"
              title="Switch — tamanhos e cores"
              code={`import { useState } from "react";
import Switch from "@/components/form/Switch";

const [enabled, setEnabled] = useState(true);

<Switch
  label="Notificações"
  inlineLabel="Ativar alertas em tempo real"
  description="Receba eventos críticos por e-mail e push"
  checked={enabled}
  onChange={setEnabled}
  color="emerald"
  size="md"
/>`}
            >
              <div className="flex flex-wrap gap-6 items-start">
                <Switch size="sm" inlineLabel="Pequeno" defaultChecked />
                <Switch size="md" inlineLabel="Médio" defaultChecked color="indigo" />
                <Switch size="lg" inlineLabel="Grande" defaultChecked color="emerald" />
              </div>
              <div className="mt-4 flex flex-wrap gap-6 items-start">
                <Switch size="md" inlineLabel="Indigo"  defaultChecked color="indigo" />
                <Switch size="md" inlineLabel="Emerald" defaultChecked color="emerald" />
                <Switch size="md" inlineLabel="Sky"     defaultChecked color="sky" />
                <Switch size="md" inlineLabel="Rose"    defaultChecked color="rose" />
                <Switch size="md" inlineLabel="Amber"   defaultChecked color="amber" />
                <Switch size="md" inlineLabel="Zinc"    defaultChecked color="zinc" />
              </div>
            </DemoCard>

            <DemoCard
              id="switch-label"
              title="Switch — label, descrição e estados"
              code={`import Switch from "@/components/Switch";

<div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
  <Switch
    label="Notificações"
    inlineLabel="Ativar notificações"
    description="Receba alertas por e-mail e push"
    defaultChecked
  />
  <Switch
    label="Modo manutenção"
    inlineLabel="Sistema em manutenção"
    description="Bloqueia acesso de usuários finais"
    color="rose"
  />
  <Switch inlineLabel="Desabilitado (on)" defaultChecked disabled />
</div>`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Switch
                  label="Notificações"
                  inlineLabel="Ativar notificações"
                  description="Receba alertas por e-mail e push"
                  defaultChecked
                />
                <Switch
                  label="Modo manutenção"
                  inlineLabel="Sistema em manutenção"
                  description="Bloqueia acesso de usuários finais"
                  color="rose"
                />
                <Switch
                  inlineLabel="Desabilitado (on)"
                  defaultChecked
                  disabled
                />
                <Switch
                  inlineLabel="Desabilitado (off)"
                  disabled
                />
                <Switch
                  label="Com erro"
                  inlineLabel="Aceitar termos"
                  required
                  error="Este campo é obrigatório"
                />
                <Switch
                  label="Com tooltip"
                  inlineLabel="Auto-save"
                  tooltip="Salva rascunhos automaticamente a cada 30 segundos"
                  helpText="Pode ser desativado nas configurações"
                  defaultChecked
                />
              </div>
            </DemoCard>

            <DemoCard
              id="switch-label-left"
              title="Switch — label à esquerda (inverso)"
              code={`import Switch from "@/components/Switch";

<div className="flex flex-col gap-4 max-w-xs">
  <Switch inlineLabel="Tema escuro" labelLeft defaultChecked />
  <Switch inlineLabel="Sons do sistema" labelLeft color="emerald" />
  <Switch inlineLabel="Sincronização" labelLeft defaultChecked color="sky" />
</div>`}
            >
              <div className="flex flex-col gap-4 max-w-xs">
                <Switch inlineLabel="Tema escuro"       labelLeft defaultChecked />
                <Switch inlineLabel="Sons do sistema"   labelLeft color="emerald" />
                <Switch inlineLabel="Sincronização"     labelLeft defaultChecked color="sky" />
              </div>
            </DemoCard>

            <DemoCard
              id="context-menu-basic"
              title="Context Menu — clique direito"
              code={`import ContextMenu from "@/components/ContextMenu";

<ContextMenu
  items={[
    { label: "Ver detalhes", shortcut: "Enter" },
    { label: "Editar", shortcut: "⌘E", onClick: () => {} },
    { divider: true, label: "Mover para", children: [{ label: "Rascunhos" }, { label: "Arquivo" }] },
    { divider: true, label: "Excluir", danger: true, shortcut: "⌫", onClick: () => {} },
  ]}
>
  <div className="flex h-24 w-48 cursor-context-menu items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
    Clique com o botão direito
  </div>
</ContextMenu>`}
            >
              <div className="flex flex-wrap gap-4">
                <ContextMenu
                  items={[
                    { label: "Ver detalhes",  icon: undefined, shortcut: "Enter" },
                    { label: "Editar",        shortcut: "⌘E",  onClick: () => {} },
                    { label: "Duplicar",      shortcut: "⌘D",  onClick: () => {} },
                    { divider: true, label: "Mover para", children: [
                      { label: "Rascunhos" },
                      { label: "Arquivo" },
                      { label: "Lixeira", danger: true },
                    ]},
                    { divider: true, label: "Excluir", danger: true, shortcut: "⌫", onClick: () => {} },
                  ]}
                >
                  <div className="flex h-24 w-48 cursor-context-menu items-center justify-center rounded-[var(--radius-card)] border-2 border-dashed border-border-strong text-sm text-muted-foreground hover:border-foreground/40 hover:text-foreground transition-colors select-none">
                    Clique direito aqui
                  </div>
                </ContextMenu>

                <ContextMenu
                  trigger="click"
                  items={[
                    { label: "Copiar link",    shortcut: "⌘C" },
                    { label: "Abrir em nova aba", shortcut: "⌘↵" },
                    { divider: true, label: "Reportar", danger: true },
                  ]}
                >
                  <div className="flex h-24 w-48 cursor-pointer items-center justify-center rounded-[var(--radius-card)] border-2 border-dashed border-brand-border text-sm text-brand hover:border-brand hover:bg-brand-soft transition-colors select-none">
                    Clique simples aqui
                  </div>
                </ContextMenu>
              </div>
            </DemoCard>

            <DemoCard
              id="context-menu-rich"
              title="Context Menu — com ícones e submenus"
              code={`import ContextMenu from "@/components/ContextMenu";

<ContextMenu
  items={[
    { label: "Novo arquivo", shortcut: "⌘N", description: "Cria um arquivo em branco" },
    { label: "Novo a partir de template", children: [{ label: "Documento" }, { label: "Planilha" }] },
    { divider: true, label: "Compartilhar", shortcut: "⌘⇧S" },
    { label: "Renomear", shortcut: "F2" },
    { divider: true, label: "Mover para lixeira", danger: true, shortcut: "⌫" },
  ]}
>
  <div className="rounded-lg border border-border bg-surface p-4 text-sm">
    Relatório Q4.pdf — clique com o botão direito
  </div>
</ContextMenu>`}
            >
              <ContextMenu
                items={[
                  { label: "Novo arquivo",   icon: undefined, shortcut: "⌘N",  description: "Cria um arquivo em branco" },
                  { label: "Novo a partir de template", children: [
                    { label: "Documento" },
                    { label: "Planilha" },
                    { label: "Apresentação" },
                  ]},
                  { divider: true, label: "Compartilhar",  shortcut: "⌘⇧S" },
                  { label: "Duplicar",       shortcut: "⌘D" },
                  { label: "Renomear",       shortcut: "F2"  },
                  { divider: true, label: "Mover para lixeira", danger: true, shortcut: "⌫" },
                ]}
              >
                <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface-muted p-4">
                  <p className="text-sm text-muted-foreground mb-3">Lista de arquivos — clique direito em um item</p>
                  <div className="space-y-1">
                    {["Relatório Q1.pdf", "Apresentação.pptx", "Dados.xlsx"].map((name) => (
                      <div key={name} className="flex items-center gap-2.5 rounded-[var(--radius-control)] px-3 py-2 text-sm text-foreground bg-surface border border-border cursor-context-menu hover:bg-surface-hover transition-colors">
                        <span className="h-2 w-2 rounded-full bg-border-strong shrink-0" />
                        {name}
                      </div>
                    ))}
                  </div>
                </div>
              </ContextMenu>
            </DemoCard>

            <div id="interaction-props" className="mt-6">
              <PropsTable rows={[
                ["inlineLabel",  "string",   "—",          "Switch: label renderizado à direita do toggle"],
                ["description",  "string",   "—",          "Switch: texto secundário abaixo do inlineLabel"],
                ["color",        "string",   "indigo",     "Switch: indigo | emerald | sky | rose | amber | zinc"],
                ["labelLeft",    "boolean",  "false",      "Switch: exibe o inlineLabel à esquerda"],
                ["size",         "string",   "md",         "Switch: sm | md | lg"],
                ["trigger",      "string",   "contextmenu","ContextMenu: contextmenu | click | both"],
                ["items",        "array",    "—",          "ContextMenu: lista de ContextMenuItem"],
                ["onSelect",     "function", "—",          "ContextMenu: callback ao clicar em item"],
                ["divider",      "boolean",  "false",      "ContextMenuItem: linha separadora antes do item"],
                ["danger",       "boolean",  "false",      "ContextMenuItem: estilo vermelho"],
                ["shortcut",     "string",   "—",          "ContextMenuItem: atalho exibido à direita"],
                ["children",     "array",    "—",          "ContextMenuItem: sub-menu aninhado"],
                ["componentId",  "string",   "—",          "Switch + ContextMenuItem: data-component-id para controle de acesso"],
              ]} />
            </div>

            <div className="mt-6">
              <CodeBlock filename="Switch-ContextMenu.tsx" language="tsx" code={`import Switch from "@/components/form/Switch";
import ContextMenu from "@/components/ContextMenu";

// Toggle simples
<Switch
  label="Notificações"
  inlineLabel="Ativar notificações push"
  description="Você receberá alertas em tempo real"
  defaultChecked
  color="emerald"
  componentId="settings.notifications.enable"
  onChange={(checked) => console.log(checked)}
/>

// Menu de contexto (clique direito)
<ContextMenu
  items={[
    { label: "Editar",   shortcut: "⌘E",  onClick: handleEdit },
    { label: "Duplicar", shortcut: "⌘D",  onClick: handleDuplicate },
    { divider: true, label: "Excluir", danger: true, shortcut: "⌫",
      onClick: handleDelete, componentId: "erp.produto.excluir" },
  ]}
  onSelect={(item) => console.log(item.label)}
>
  <div>Clique direito aqui</div>
</ContextMenu>

// Menu de contexto em clique simples
<ContextMenu trigger="click" items={menuItems}>
  <button>Ações</button>
</ContextMenu>`} />
            </div>
          </section>
    ),
  };
}

