"use client";

import React, { useEffect, useState } from "react";
import {
  Briefcase,
  Code2,
  Download,
  Eye,
  Headphones,
  LayoutDashboard,
  Plus,
  Settings,
  ShoppingBag,
} from "lucide-react";
import Chart from "@/components/Chart";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import KanbanBoard, { type KanbanColumn } from "@/components/KanbanBoard";
import InboxList, { type InboxItem } from "@/components/InboxList";
import ChatWindow, { type ChatConversation } from "@/components/ChatWindow";
import EmailComposer from "@/components/EmailComposer";
import DescriptionList from "@/components/DescriptionList";
import Timeline from "@/components/Timeline";
import Tabs, { TabsList, TabsTrigger, TabsContent } from "@/components/Tabs";
import Button from "@/components/Button";
import ToggleGroup, { ToggleGroupItem } from "@/components/ToggleGroup";
import Badge from "@/components/Badge";
import Card, { CardHeader, CardBody } from "@/components/Card";
import Alert from "@/components/Alert";
import Snippet from "@/components/Snippet";
import HoverGallery from "@/components/HoverGallery";
import Stepper from "@/components/Stepper";
import TransferList, { type TransferListItem } from "@/components/TransferList";
import Drawer from "@/components/Drawer";
import TextField from "@/components/form/TextField";
import SelectField from "@/components/form/SelectField";
import RadioGroupField from "@/components/form/RadioGroupField";
import SliderField from "@/components/form/SliderField";
import RatingField from "@/components/form/RatingField";
import FilterChips from "@/components/form/FilterChips";
import ColorPickerField from "@/components/form/ColorPickerField";
import TagInputField from "@/components/form/TagInputField";
import PriceInput from "@/components/PriceInput";
import OTPInput from "@/components/OTPInput";
import PasswordStrength from "@/components/PasswordStrength";
import { FieldSet, FieldLegend, FieldGroup } from "@/components/form/FieldWrapper";
import { AccessControlProvider } from "@/components/useAccessControl";
import CodeBlock from "@/components/CodeBlock";
import toast from "@/components/Toast";

type TemplateId = "dashboard" | "crm" | "helpdesk" | "settings" | "catalog";

const TEMPLATES: {
  id: TemplateId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge: string;
}[] = [
  {
    id: "dashboard",
    label: "Dashboard Executivo",
    subtitle: "KPIs, gráficos de receita, canais e transações em tempo real",
    icon: LayoutDashboard,
    badge: "Analytics",
  },
  {
    id: "crm",
    label: "CRM & Pipeline",
    subtitle: "Funil comercial com Kanban, Tabela e Drawer de nova oportunidade",
    icon: Briefcase,
    badge: "Comercial",
  },
  {
    id: "helpdesk",
    label: "Helpdesk Omnichannel",
    subtitle: "Caixa de entrada, Chat ao vivo, E-mail e ficha 360° do cliente",
    icon: Headphones,
    badge: "Atendimento",
  },
  {
    id: "settings",
    label: "Configurações & RBAC",
    subtitle: "Preferências da conta, chaves de API, 2FA e simulador de permissões",
    icon: Settings,
    badge: "Segurança",
  },
  {
    id: "catalog",
    label: "Vitrine & Checkout",
    subtitle: "Catálogo interativo com galeria hover, oferta relâmpago e checkout em etapas",
    icon: ShoppingBag,
    badge: "E-commerce",
  },
];

const TEMPLATE_CODES: Record<TemplateId, string> = {
  dashboard: `import { PageHeader, StatCard, Chart, DataTable, ActivityFeed } from "lopes-ui";

export default function ExecutiveDashboard() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Visão Geral Executiva"
        description="Acompanhamento consolidado de receita, conversão e operações"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Receita Mensal" value="R$ 1.482.900" trend={{ value: 14.2, label: "vs. mês anterior" }} />
        <StatCard title="Novos Clientes" value="1.284" trend={{ value: 8.5 }} color="emerald" />
        <StatCard title="Ticket Médio" value="R$ 1.154" trend={{ value: 3.1 }} color="indigo" />
        <StatCard title="NPS Global" value="78 pts" trend={{ value: 2.4 }} color="amber" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Chart
          className="lg:col-span-2"
          type="area"
          title="Receita Realizada vs Meta (R$ mil)"
          data={REVENUE_DATA}
          series={[
            { key: "realizado", label: "Realizado", color: "indigo" },
            { key: "meta", label: "Meta", color: "emerald" },
          ]}
        />
        <Chart
          type="donut"
          title="Vendas por Canal"
          data={CHANNEL_DATA}
          centerLabel="R$ 1,48M"
        />
      </div>
    </div>
  );
}`,
  crm: `import { PageHeader, FilterChips, KanbanBoard, Drawer, TextField, PriceInput } from "lopes-ui";

export default function CrmPipelinePage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Pipeline Comercial"
        description="Gerencie oportunidades e acompanhe negociações em andamento"
        actions={<Button variant="primary" onClick={() => setDrawerOpen(true)}>Nova Oportunidade</Button>}
      />
      <KanbanBoard columns={PIPELINE_COLUMNS} />
      <Drawer form open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Nova Oportunidade">
        <TextField label="Empresa / Cliente" required />
        <PriceInput label="Valor Estimado" />
      </Drawer>
    </div>
  );
}`,
  helpdesk: `import { InboxList, ChatWindow, DescriptionList, Timeline, Tabs } from "lopes-ui";

export default function HelpdeskWorkspace() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-4"><InboxList items={TICKETS} /></div>
      <div className="lg:col-span-5"><ChatWindow conversations={CONVERSATIONS} /></div>
      <div className="lg:col-span-3">
        <DescriptionList title="Dados do Cliente" items={CUSTOMER_INFO} />
      </div>
    </div>
  );
}`,
  settings: `import { Tabs, FieldSet, ColorPickerField, TagInputField, Snippet, AccessControlProvider } from "lopes-ui";

export default function SettingsAndRbacPage() {
  return (
    <AccessControlProvider initialTasks={grantedTasks} initialIsAdmin={isAdmin} defaultAllow={false}>
      <Tabs defaultValue="brand">
        <ColorPickerField label="Cor Primária da Marca" defaultValue="#4f46e5" />
        <TagInputField label="Domínios Autorizados (CORS)" defaultValue={["app.empresa.com.br"]} />
        <Snippet code="sk_test_EXEMPLO_NAO_REAL" maskSecret symbol="KEY" />
      </Tabs>
    </AccessControlProvider>
  );
}`,
  catalog: `import { Countdown, Marquee, HoverGallery, RatingField, Stepper, RadioGroupField } from "lopes-ui";

export default function CatalogAndCheckoutPage() {
  return (
    <div className="space-y-6">
      <Countdown seconds={18000} variant="boxed" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PRODUCTS.map((p) => (
          <Card key={p.id}>
            <HoverGallery images={p.images} />
            <RatingField value={p.rating} readOnly size="sm" />
          </Card>
        ))}
      </div>
    </div>
  );
}`,
};

export default function TemplatesPage() {
  const [activeTab, setActiveTab] = useState<TemplateId>("dashboard");
  const [showCode, setShowCode] = useState(false);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace("#", "") as TemplateId;
      if (TEMPLATES.some((t) => t.id === hash)) {
        setActiveTab(hash);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const handleSelectTemplate = (id: TemplateId) => {
    setActiveTab(id);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  const currentMeta = TEMPLATES.find((t) => t.id === activeTab) ?? TEMPLATES[0];

  return (
    <main className="flex-1 min-w-0 overflow-x-hidden bg-background">
      {/* Compact Header & Segmented Template Tabs */}
      <div className="border-b border-border bg-background">
        <div className="mx-auto max-w-[90rem] px-4 py-6 sm:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Templates
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                Cinco telas corporativas completas prontas para copiar e adaptar em projetos Next.js.
              </p>
            </div>

            {/* Clean horizontal tabs instead of bulky cards */}
            <div
              role="tablist"
              aria-label="Templates disponíveis"
              className="flex items-center gap-1 overflow-x-auto rounded-lg border border-border bg-surface-muted/60 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {TEMPLATES.map((tpl) => {
                const Icon = tpl.icon;
                const isActive = tpl.id === activeTab;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectTemplate(tpl.id)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 ${
                      isActive
                        ? "bg-surface text-foreground shadow-[var(--shadow-control)]"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon size={13} className="shrink-0" />
                    <span>{tpl.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Application Preview Frame */}
      <div className="mx-auto max-w-[90rem] px-4 py-6 sm:px-8 sm:py-8">
        <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-card)]">
          {/* Frame Chrome Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-muted/50 px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-border-strong" />
                <span className="size-2.5 rounded-full bg-border-strong" />
                <span className="size-2.5 rounded-full bg-border-strong" />
              </div>
              <div className="flex min-w-0 items-center gap-2">
                <code className="rounded border border-border bg-background px-2 py-0.5 text-[11px] font-mono text-muted-foreground">
                  app/{activeTab}/page.tsx
                </code>
                <span className="hidden md:inline truncate text-xs text-muted-foreground">
                  {currentMeta.subtitle}
                </span>
              </div>
            </div>

            <div className="inline-flex items-center rounded-md border border-border bg-background p-0.5">
              <button
                type="button"
                onClick={() => setShowCode(false)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  !showCode
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Eye size={13} />
                <span>Preview</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCode(true)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  showCode
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Code2 size={13} />
                <span>Código</span>
              </button>
            </div>
          </div>

          {/* Frame Body */}
          <div className="p-5 sm:p-6 bg-background">
            {showCode ? (
              <CodeBlock
                filename={`app/${activeTab}/page.tsx`}
                language="tsx"
                lineNumbers
                code={TEMPLATE_CODES[activeTab]}
              />
            ) : (
              <>
                {activeTab === "dashboard" && <DashboardTemplate />}
                {activeTab === "crm" && <CrmTemplate />}
                {activeTab === "helpdesk" && <HelpdeskTemplate />}
                {activeTab === "settings" && <SettingsTemplate />}
                {activeTab === "catalog" && <CatalogTemplate />}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   1. DASHBOARD EXECUTIVO & ANALYTICS
   ═══════════════════════════════════════════════════════════════════════════ */

const REVENUE_SERIES_DATA = [
  { label: "Jan", realizado: 920, meta: 850 },
  { label: "Fev", realizado: 1040, meta: 950 },
  { label: "Mar", realizado: 1120, meta: 1050 },
  { label: "Abr", realizado: 1080, meta: 1100 },
  { label: "Mai", realizado: 1310, meta: 1200 },
  { label: "Jun", realizado: 1482, meta: 1300 },
];

const CHANNEL_DONUT_DATA = [
  { label: "Enterprise B2B", value: 680, color: "indigo" },
  { label: "Self-Service SaaS", value: 490, color: "emerald" },
  { label: "Parceiros & Canais", value: 210, color: "amber" },
  { label: "Marketplace", value: 102, color: "sky" },
];

type InvoiceRow = {
  id: string;
  customer: string;
  plan: string;
  amount: number;
  status: "Pago" | "Pendente" | "Processando";
  date: string;
};

const RECENT_INVOICES: InvoiceRow[] = [
  { id: "FAT-9041", customer: "TechNova Cloud S.A.", plan: "Enterprise Anual", amount: 48900, status: "Pago", date: "Hoje, 11:20" },
  { id: "FAT-9040", customer: "Grupo Horizonte Logística", plan: "Business Pro", amount: 14200, status: "Pago", date: "Hoje, 09:45" },
  { id: "FAT-9039", customer: "Vértice Engenharia", plan: "Enterprise Mensal", amount: 8500, status: "Processando", date: "Ontem, 18:10" },
  { id: "FAT-9038", customer: "Atlas Finanças Digitais", plan: "Scale Up", amount: 22400, status: "Pago", date: "Ontem, 15:30" },
  { id: "FAT-9037", customer: "Norte Energia & Redes", plan: "Business Pro", amount: 12900, status: "Pendente", date: "12 Out" },
];

const INVOICE_COLS: DataTableColumn<InvoiceRow>[] = [
  { key: "id", label: "Fatura", width: "110px", sortable: true },
  { key: "customer", label: "Cliente", sortable: true },
  { key: "plan", label: "Plano", sortable: true },
  {
    key: "amount",
    label: "Valor",
    align: "right",
    sortable: true,
    render: (v) => <span className="font-mono font-semibold">R$ {(v as number).toLocaleString("pt-BR")}</span>,
  },
  {
    key: "status",
    label: "Status",
    align: "center",
    render: (v) => {
      const s = v as InvoiceRow["status"];
      const tone = s === "Pago" ? "success" : s === "Processando" ? "info" : "warning";
      return <Badge label={s} tone={tone} size="sm" dot />;
    },
  },
  { key: "date", label: "Data", width: "130px" },
];

const DASHBOARD_METRICS = [
  { label: "Receita Recorrente (MRR)", value: "R$ 1.482.900", delta: "+14,2%", note: "vs. mês anterior", positive: true },
  { label: "Clientes Enterprise", value: "1.284", delta: "+8,4%", note: "+98 novas contas", positive: true },
  { label: "Retenção Líquida (NRR)", value: "118,4%", delta: "+3,1%", note: "Meta 110%", positive: true },
  { label: "Churn Mensal", value: "1,12%", delta: "-0,4%", note: "Menor nível histórico", positive: true },
];

function DashboardTemplate() {
  const [period, setPeriod] = useState("6m");

  return (
    <div id="dashboard" className="space-y-6">
      {/* Compact Workspace Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Visão Executiva & Receita
            </h2>
            <Badge label="Ao vivo" variant="success" dot size="xs" />
          </div>
          <p className="text-xs text-muted-foreground">
            ARR, retenção líquida e faturamento consolidados em tempo real.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            type="single"
            size="sm"
            variant="outline"
            value={period}
            onValueChange={(v) => v && setPeriod(v)}
          >
            <ToggleGroupItem value="30d">30d</ToggleGroupItem>
            <ToggleGroupItem value="3m">3m</ToggleGroupItem>
            <ToggleGroupItem value="6m">6m</ToggleGroupItem>
            <ToggleGroupItem value="12m">12m</ToggleGroupItem>
          </ToggleGroup>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Download size={14} />}
            onClick={() => {
              toast.success("Relatório executivo exportado em PDF!");
            }}
          >
            Exportar
          </Button>
        </div>
      </div>

      {/* Unified 4-col Metric Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border rounded-lg border border-border bg-surface">
        {DASHBOARD_METRICS.map((m) => (
          <div key={m.label} className="p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">{m.label}</span>
              <span className="rounded bg-success-soft px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-success-soft-foreground">
                {m.delta}
              </span>
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-foreground">
              {m.value}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{m.note}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Chart
          className="lg:col-span-2"
          type="area"
          title="Receita Realizada vs. Meta"
          subtitle="Consolidado em R$ mil no semestre"
          height={240}
          data={REVENUE_SERIES_DATA}
          series={[
            { key: "realizado", label: "Realizado", color: "indigo" },
            { key: "meta", label: "Meta", color: "emerald" },
          ]}
          valueFormatter={(v) => `R$ ${v}k`}
        />

        <Chart
          type="donut"
          title="Receita por Canal"
          subtitle="Participação no mês"
          height={210}
          data={CHANNEL_DONUT_DATA}
          centerLabel="R$ 1,48M"
          centerSublabel="100% Realizado"
          valueFormatter={(v) => `R$ ${v}k`}
        />
      </div>

      {/* Full-width Invoices Table */}
      <DataTable<InvoiceRow>
        title="Faturas Recentes"
        rows={RECENT_INVOICES}
        columns={INVOICE_COLS}
        rowKey={(r) => r.id}
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   2. CRM & PIPELINE COMERCIAL
   ═══════════════════════════════════════════════════════════════════════════ */

const INITIAL_CRM_COLUMNS: KanbanColumn[] = [
  {
    id: "qualificacao",
    title: "Qualificação",
    color: "zinc",
    limit: 8,
    cards: [
      {
        id: "deal-1",
        title: "Expansão ERP — Grupo Soluções Norte",
        description: "R$ 84.000/ano · 120 licenças · Decisor: Diretoria TI",
        tags: ["Enterprise", "Q4"],
        color: "indigo",
        assignee: { name: "Ana Souza", initials: "AS" },
      },
      {
        id: "deal-2",
        title: "Implantação Cloud — Vértice Logística",
        description: "R$ 42.500/ano · Migração dedicada",
        tags: ["Inbound", "Prioridade"],
        color: "blue",
        assignee: { name: "Bruno Lima", initials: "BL" },
      },
    ],
  },
  {
    id: "proposta",
    title: "Proposta Enviada",
    color: "blue",
    limit: 6,
    cards: [
      {
        id: "deal-3",
        title: "Plataforma B2B — Vértice Industrial",
        description: "R$ 138.000/ano · POC técnica aprovada com 98% de score",
        tags: ["POC Concluída", "Anual"],
        color: "indigo",
        assignee: { name: "Carla Matos", initials: "CM" },
      },
      {
        id: "deal-4",
        title: "Automação Fiscal — Grupo Alfa",
        description: "R$ 29.900/ano · Aguardando parecer jurídico",
        tags: ["Mid-Market"],
        color: "amber",
        assignee: { name: "Ana Souza", initials: "AS" },
      },
    ],
  },
  {
    id: "negociacao",
    title: "Em Negociação Final",
    color: "amber",
    limit: 5,
    cards: [
      {
        id: "deal-5",
        title: "Contrato Global — Horizonte S.A.",
        description: "R$ 290.000/ano · Desconto de 8% aprovado pela diretoria",
        tags: ["Fechamento Hoje", "VIP"],
        color: "emerald",
        assignee: { name: "Diego Ferreira", initials: "DF" },
      },
    ],
  },
  {
    id: "ganho",
    title: "Fechado & Ganho",
    color: "emerald",
    cards: [
      {
        id: "deal-6",
        title: "Licenciamento Anual — TechNova",
        description: "R$ 164.000/ano · Contrato assinado digitalmente",
        tags: ["Assinado", "Pago"],
        color: "emerald",
        assignee: { name: "Bruno Lima", initials: "BL" },
      },
    ],
  },
];

function CrmTemplate() {
  const [columns, setColumns] = useState<KanbanColumn[]>(INITIAL_CRM_COLUMNS);
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dealTitle, setDealTitle] = useState("");
  const [dealStage, setDealStage] = useState("qualificacao");
  const [dealValue, setDealValue] = useState<number | null>(65000);
  const [dealProb, setDealProb] = useState(75);
  const [dealTags, setDealTags] = useState<string[]>(["Enterprise", "Q4"]);

  const filteredColumns =
    stageFilter === "all" ? columns : columns.filter((c) => c.id === stageFilter);

  const handleCreateDeal = () => {
    if (!dealTitle.trim()) {
      toast.error("Informe o nome da oportunidade");
      return;
    }
    setColumns((prev) =>
      prev.map((col) =>
        col.id === dealStage
          ? {
              ...col,
              cards: [
                {
                  id: `deal-${Date.now()}`,
                  title: dealTitle,
                  description: `R$ ${(dealValue ?? 0).toLocaleString("pt-BR")} · Probabilidade: ${dealProb}%`,
                  tags: dealTags,
                  color: "indigo",
                  assignee: { name: "Cristiano Lopes", initials: "CL" },
                },
                ...col.cards,
              ],
            }
          : col
      )
    );
    setDealTitle("");
    setDrawerOpen(false);
    toast.success("Oportunidade adicionada ao pipeline!");
  };

  return (
    <div id="crm" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Pipeline Comercial
          </h2>
          <p className="text-xs text-muted-foreground">
            Negociações ativas, previsão de fechamento e etapas do funil.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus size={14} />}
          onClick={() => setDrawerOpen(true)}
        >
          Nova Oportunidade
        </Button>
      </div>

      {/* Unified Funnel Metric Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border rounded-lg border border-border bg-surface">
        {[
          { label: "Total em Pipeline", value: "R$ 748.400", delta: "+18,5%" },
          { label: "Forecast Ponderado", value: "R$ 454.000", delta: "+11,2%" },
          { label: "Taxa de Conversão", value: "34,8%", delta: "+4,1%" },
        ].map((kpi) => (
          <div key={kpi.label} className="flex items-baseline justify-between gap-2 px-4 py-3">
            <div>
              <span className="text-xs text-muted-foreground">{kpi.label}</span>
              <p className="mt-0.5 text-xl font-semibold tracking-tight tabular-nums text-foreground">
                {kpi.value}
              </p>
            </div>
            <span className="rounded bg-success-soft px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-success-soft-foreground">
              {kpi.delta}
            </span>
          </div>
        ))}
      </div>

      {/* Inline Filter Chips */}
      <FilterChips
        options={[
          { value: "all", label: "Todas", count: 6 },
          { value: "qualificacao", label: "Qualificação", count: 2 },
          { value: "proposta", label: "Proposta", count: 2 },
          { value: "negociacao", label: "Negociação", count: 1 },
          { value: "ganho", label: "Ganho", count: 1 },
        ]}
        value={stageFilter}
        onChange={(v) => setStageFilter((v as string) || "all")}
      />

      {/* Kanban */}
      <KanbanBoard columns={filteredColumns} />

      {/* Drawer for New Deal */}
      <Drawer form
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Cadastrar Nova Oportunidade"
        description="Preencha os dados comerciais para incluir no funil"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button variant="outline" size="sm" onClick={() => setDrawerOpen(false)}>
              Cancelar
            </Button>
            <Button variant="primary" size="sm" onClick={handleCreateDeal}>
              Criar Oportunidade
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <TextField
            label="Título da Oportunidade / Empresa"
            placeholder="Ex: Licenciamento Enterprise — Grupo Atlas"
            value={dealTitle}
            onChange={(e) => setDealTitle(e.target.value)}
            required
          />
          <SelectField
            label="Etapa Inicial do Funil"
            value={dealStage}
            onChange={(v) => setDealStage(v)}
            options={[
              { value: "qualificacao", label: "1. Qualificação" },
              { value: "proposta", label: "2. Proposta Enviada" },
              { value: "negociacao", label: "3. Em Negociação Final" },
            ]}
          />
          <PriceInput
            label="Valor Anual Estimado (ARR)"
            value={dealValue}
            onChange={setDealValue}
          />
          <SliderField
            label="Probabilidade de Fechamento"
            value={dealProb}
            onChange={(v) => setDealProb(v as number)}
            min={10}
            max={100}
            step={5}
            formatValue={(v) => `${v}%`}
          />
          <TagInputField
            label="Tags da Negociação"
            value={dealTags}
            onChange={setDealTags}
            suggestions={["Inbound", "Outbound", "Anual", "POC", "VIP"]}
          />
          <RatingField label="Temperatura do Lead (Fit)" defaultValue={4} showValue />
        </div>
      </Drawer>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   3. CENTRAL DE ATENDIMENTO / HELPDESK OMNICHANNEL
   ═══════════════════════════════════════════════════════════════════════════ */

const HELPDESK_REF = new Date("2026-04-05T14:00:00.000Z").getTime();

const HELPDESK_TICKETS: InboxItem[] = [
  {
    id: "t1",
    from: "Mariana Costa (TechNova)",
    subject: "#TK-8821 · Dúvida na integração de Webhook",
    preview: "Olá! O endpoint de confirmação está retornando status 202...",
    date: new Date(HELPDESK_REF - 4 * 60_000),
    unread: true,
    starred: true,
  },
  {
    id: "t2",
    from: "Roberto Almeida (Vértice)",
    subject: "#TK-8819 · Liberação de SSO SAML 2.0",
    preview: "Conseguem validar o certificado IdP enviado ontem?",
    date: new Date(HELPDESK_REF - 35 * 60_000),
    unread: true,
  },
  {
    id: "t3",
    from: "Fernanda Rocha (Horizonte)",
    subject: "#TK-8812 · Solicitação de 2ª via de NF-e",
    preview: "Perfeito, muito obrigada pelo envio rápido!",
    date: new Date(HELPDESK_REF - 3 * 3600_000),
    unread: false,
  },
];

const HELPDESK_CONVERSATIONS: ChatConversation[] = [
  {
    id: "t1",
    name: "Mariana Costa · TechNova",
    online: true,
    unread: 1,
    lastMessage: "O endpoint de confirmação está retornando 202.",
    lastMessageTime: "10:42",
    messages: [
      {
        senderName: "Mariana Costa",
        content: "Bom dia! Estamos configurando o webhook de eventos em produção.",
        timestamp: "10:40",
        showAvatar: true,
      },
      {
        content: "Bom dia, Mariana! Posso verificar os logs da sua conta agora mesmo.",
        mine: true,
        timestamp: "10:41",
        status: "read",
      },
      {
        senderName: "Mariana Costa",
        content: "Perfeito! O endpoint já respondeu 200 OK no ambiente sandbox, falta apenas ativar a chave principal.",
        timestamp: "10:42",
        showAvatar: true,
      },
    ],
  },
];

function HelpdeskTemplate() {
  const [selectedTicket, setSelectedTicket] = useState("t1");
  const [mobilePane, setMobilePane] = useState<"inbox" | "chat" | "profile">("chat");

  return (
    <div id="helpdesk" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Central Helpdesk
            </h2>
            <Badge label="SLA 99,4%" tone="success" dot size="xs" />
          </div>
          <p className="text-xs text-muted-foreground">
            Fila de chamados, atendimento ao vivo e contexto 360° do cliente em um workspace unificado.
          </p>
        </div>
      </div>

      {/* Mobile pane switcher (< lg) */}
      <div className="grid grid-cols-3 gap-1 rounded-lg border border-border bg-surface-muted/60 p-1 lg:hidden">
        {(
          [
            { id: "inbox", label: "Fila (3)" },
            { id: "chat", label: "Atendimento" },
            { id: "profile", label: "Cliente" },
          ] as const
        ).map((pane) => (
          <button
            key={pane.id}
            type="button"
            onClick={() => setMobilePane(pane.id)}
            className={`min-h-8 cursor-pointer rounded-md px-2 py-1 text-xs font-medium transition-colors ${
              mobilePane === pane.id
                ? "bg-surface text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {pane.label}
          </button>
        ))}
      </div>

      {/* Unified 3-Pane Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-lg border border-border bg-surface divide-y lg:divide-y-0 lg:divide-x divide-border overflow-hidden">
        {/* Pane 1: Ticket Inbox */}
        <div
          className={`lg:col-span-3 ${
            mobilePane === "inbox" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="border-b border-border px-3.5 py-2.5 flex items-center justify-between bg-surface-muted/40">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Fila (3)
            </span>
            <Badge label="2 novos" variant="primary" size="xs" />
          </div>
          <InboxList
            items={HELPDESK_TICKETS}
            selectedId={selectedTicket}
            onSelect={(id) => {
              setSelectedTicket(id);
              setMobilePane("chat");
            }}
          />
        </div>

        {/* Pane 2: Chat / Email Responder */}
        <div
          className={`min-w-0 lg:col-span-6 p-4 ${
            mobilePane === "chat" ? "block" : "hidden lg:block"
          }`}
        >
          <Tabs defaultValue="chat" variant="underline">
            <TabsList className="mb-4 max-w-full overflow-x-auto">
              <TabsTrigger value="chat">Chat ao Vivo</TabsTrigger>
              <TabsTrigger value="email">E-mail</TabsTrigger>
            </TabsList>

            <TabsContent value="chat">
              <ChatWindow conversations={HELPDESK_CONVERSATIONS} />
            </TabsContent>

            <TabsContent value="email">
              <EmailComposer
                mode="inline"
                defaultTo={[{ name: "Mariana Costa", email: "mariana@technova.com.br" }]}
                defaultSubject="Re: #TK-8821 · Dúvida na integração de Webhook"
                onSend={() => {
                  toast.success("Resposta enviada por e-mail!");
                }}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* Pane 3: Customer 360 Profile */}
        <div
          className={`lg:col-span-3 p-4 space-y-5 bg-surface-muted/20 ${
            mobilePane === "profile" ? "block" : "hidden lg:block"
          }`}
        >
          <DescriptionList
            title="TechNova Cloud S.A."
            subtitle="Perfil do cliente"
            layout="stacked"
            items={[
              { label: "Plano", value: <Badge label="Enterprise Anual" variant="primary" size="xs" /> },
              { label: "Org ID", value: "org_99481a7b", copyValue: "org_99481a7b" },
              { label: "CSM", value: "Ana Souza" },
              { label: "Saúde", value: <Badge label="96/100" tone="success" size="xs" dot /> },
            ]}
          />

          <div className="pt-4 border-t border-border">
            <p className="text-xs font-semibold text-foreground mb-3">Histórico</p>
            <Timeline
              items={[
                { title: "Chamado aberto", date: "10:39", color: "primary" },
                { title: "Fila Engenharia N2", date: "10:40", color: "info" },
                { title: "1ª resposta em 48s", date: "10:41", color: "success" },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   4. CONFIGURAÇÕES, SEGURANÇA & RBAC
   ═══════════════════════════════════════════════════════════════════════════ */

function SettingsTemplate() {
  const [brandColor, setBrandColor] = useState("#4f46e5");
  const [corsDomains, setCorsDomains] = useState(["app.empresa.com.br", "admin.empresa.com.br"]);
  const [activeRole, setActiveRole] = useState<"admin" | "viewer">("admin");
  const [sourcePerms, setSourcePerms] = useState<TransferListItem[]>([
    { id: "users.write", title: "users.write — Gerenciar Usuários", subtitle: "Criar, editar e desativar contas", tag: "CORE", tagTone: "success" },
    { id: "api.keys", title: "api.keys — Chaves de API", subtitle: "Gerar e revogar segredos de produção", tag: "SEC", tagTone: "info" },
    { id: "reports.export", title: "reports.export — Exportar Relatórios", subtitle: "Exportação CSV e PDF completos", tag: "DATA", tagTone: "success" },
  ]);
  const [targetPerms, setTargetPerms] = useState<TransferListItem[]>([
    { id: "billing.manage", title: "billing.manage — Faturamento", subtitle: "Alterar planos e baixar notas fiscais", tag: "FIN", tagTone: "warning" },
    { id: "audit.read", title: "audit.read — Logs de Auditoria", subtitle: "Visualizar trilha de segurança", tag: "SEC", tagTone: "info" },
  ]);
  const [newPass, setNewPass] = useState("LopesUI@2026#Prod");
  const [otpCode, setOtpCode] = useState("482910");

  const grantedTaskIds = sourcePerms.map((p) => String(p.id));

  return (
    <div id="settings" className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Configurações & Segurança
        </h2>
        <p className="text-xs text-muted-foreground">
          Identidade visual, domínios CORS, controle de acesso RBAC e chaves de API.
        </p>
      </div>

      <Tabs defaultValue="general" variant="underline">
        <TabsList className="mb-6 max-w-full overflow-x-auto">
          <TabsTrigger value="general">Identidade & Domínios</TabsTrigger>
          <TabsTrigger value="rbac">Controle de Acesso (RBAC)</TabsTrigger>
          <TabsTrigger value="security">API Keys & 2FA</TabsTrigger>
        </TabsList>

        {/* Tab 1: General & Branding */}
        <TabsContent value="general">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FieldSet>
              <FieldLegend>Identidade Visual & Workspace</FieldLegend>
              <FieldGroup>
                <TextField label="Nome da Organização" defaultValue="Lopes Enterprise Cloud" required />
                <ColorPickerField
                  label="Cor Primária da Marca"
                  value={brandColor}
                  onChange={setBrandColor}
                  helpText="Aplicada em botões de destaque, links ativos e gráficos."
                />
                <TagInputField
                  label="Domínios Autorizados (CORS & SSO)"
                  value={corsDomains}
                  onChange={setCorsDomains}
                  suggestions={["api.empresa.com.br", "portal.empresa.com.br", "staging.empresa.com.br"]}
                  maxTags={6}
                />
              </FieldGroup>
            </FieldSet>

            <FieldSet>
              <FieldLegend>Preferências de Região & Densidade</FieldLegend>
              <FieldGroup>
                <RadioGroupField
                  label="Densidade Padrão das Tabelas"
                  variant="cards"
                  defaultValue="comfortable"
                  options={[
                    { value: "compact", label: "Compacta (Alta densidade)", description: "Exibe até 25 registros por tela sem rolagem." },
                    { value: "comfortable", label: "Confortável (Recomendado)", description: "Equilíbrio ideal entre leitura e espaço." },
                  ]}
                />
              </FieldGroup>
            </FieldSet>
          </div>
        </TabsContent>

        {/* Tab 2: Live RBAC Simulator */}
        <TabsContent value="rbac">
          <div className="space-y-6">
            <Alert
              variant="info"
              title="Simulador RBAC em Tempo Real"
              description="Altere o perfil ou mova permissões na TransferList abaixo para ver os componentes da Lopes UI reagirem automaticamente via useAccessControl."
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7">
                <TransferList
                  sourceTitle="Permissões Atribuídas ao Usuário"
                  targetTitle="Permissões Disponíveis no Sistema"
                  sourceItems={sourcePerms}
                  targetItems={targetPerms}
                  height={300}
                  onChange={(nextSource, nextTarget) => {
                    setSourcePerms(nextSource);
                    setTargetPerms(nextTarget);
                  }}
                />
              </div>

              <div className="lg:col-span-5">
                <Card>
                  <CardHeader
                    title="Painel Protegido por RBAC"
                    description="Teste de componentes condicionados às permissões ao lado"
                  />
                  <CardBody>
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-muted-foreground">Modo de Acesso:</span>
                        <ToggleGroup
                          type="single"
                          size="sm"
                          variant="outline"
                          value={activeRole}
                          onValueChange={(v) => v && setActiveRole(v as "admin" | "viewer")}
                        >
                          <ToggleGroupItem value="admin">Usar Lista Ao Lado</ToggleGroupItem>
                          <ToggleGroupItem value="viewer">Restrito (Leitura)</ToggleGroupItem>
                        </ToggleGroup>
                      </div>

                      <AccessControlProvider
                        initialIsAdmin={false}
                        initialTasks={activeRole === "admin" ? grantedTaskIds : ["reports.export"]}
                        defaultAllow={false}
                      >
                        <div className="space-y-3 pt-2 border-t border-border">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs text-muted-foreground">
                              Requer <code className="font-mono text-brand">users.write</code>:
                            </span>
                            <Button
                              componentId="users.write"
                              hideIfDenied={false}
                              variant="primary"
                              size="sm"
                              onClick={() => toast.success("Ação users.write executada!")}
                            >
                              Convidar Usuário
                            </Button>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs text-muted-foreground">
                              Requer <code className="font-mono text-brand">api.keys</code>:
                            </span>
                            <Button
                              componentId="api.keys"
                              hideIfDenied={false}
                              variant="destructive"
                              size="sm"
                              onClick={() => toast.error("Chave de API revogada!")}
                            >
                              Revogar Chave API
                            </Button>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs text-muted-foreground">
                              Requer <code className="font-mono text-brand">reports.export</code>:
                            </span>
                            <Button
                              componentId="reports.export"
                              hideIfDenied={false}
                              variant="outline"
                              size="sm"
                              onClick={() => toast.success("Relatório exportado!")}
                            >
                              Baixar Relatório
                            </Button>
                          </div>
                        </div>
                      </AccessControlProvider>
                    </div>
                  </CardBody>
                </Card>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Tab 3: Security & API Keys */}
        <TabsContent value="security">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader
                title="Chaves de API de Produção"
                description="Use o componente Snippet com proteção de segredo"
              />
              <CardBody>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1.5">
                      Chave Secreta Principal (Live)
                    </p>
                    <Snippet
                      code="sk_test_EXEMPLO_NAO_REAL"
                      symbol="KEY"
                      maskSecret
                      className="w-full"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1.5">
                      Webhook CLI Listener
                    </p>
                    <Snippet
                      code="npx lopes-cli listen --forward-to localhost:3000/api/webhooks"
                      variant="dark"
                      className="w-full"
                    />
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Autenticação em Duas Etapas (2FA)"
                description="Validação de senha forte e token TOTP"
              />
              <CardBody>
                <div className="space-y-4">
                  <TextField
                    label="Nova Senha Mestre"
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                  />
                  <PasswordStrength password={newPass} />
                  <div className="pt-2">
                    <p className="text-xs font-medium text-foreground mb-2">
                      Código do Autenticador (6 dígitos)
                    </p>
                    <OTPInput length={6} value={otpCode} onChange={setOtpCode} />
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   5. VITRINE E-COMMERCE & CHECKOUT
   ═══════════════════════════════════════════════════════════════════════════ */

const CATALOG_PRODUCTS = [
  {
    id: "p1",
    name: "Workstation Pro Studio 16”",
    category: "Hardware Corporativo",
    price: 14890,
    rating: 5,
    reviews: 128,
    badge: "Mais Vendido",
    images: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=600&auto=format&fit=crop&q=80",
    ],
  },
  {
    id: "p2",
    name: "Monitor UltraWide 34” 4K USB-C",
    category: "Monitores & Displays",
    price: 5490,
    rating: 4.5,
    reviews: 84,
    badge: "-15% Hoje",
    images: [
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1585792180666-f7347c490ee2?w=600&auto=format&fit=crop&q=80",
    ],
  },
  {
    id: "p3",
    name: "Teclado Mecânico Wireless Low-Profile",
    category: "Periféricos",
    price: 980,
    rating: 5,
    reviews: 215,
    badge: "Lançamento",
    images: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1595225476474-87563907a212?w=600&auto=format&fit=crop&q=80",
    ],
  },
];

function CatalogTemplate() {
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("pix");

  return (
    <div id="catalog" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Catálogo B2B & Checkout Corporativo
          </h2>
          <p className="text-xs text-muted-foreground">
            Equipamentos corporativos com faturamento para CNPJ, 10% OFF no PIX e garantia on-site.
          </p>
        </div>
        <Badge label="Faturamento CNPJ" variant="neutral" size="sm" />
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {CATALOG_PRODUCTS.map((prod) => (
          <div
            key={prod.id}
            className="flex flex-col justify-between rounded-lg border border-border bg-surface p-4 transition-colors hover:border-border-strong"
          >
            <div>
              <div className="relative mb-3 overflow-hidden rounded-md">
                <HoverGallery images={prod.images} aspectClassName="aspect-[16/10]" />
                <div className="absolute top-2 left-2 z-10">
                  <Badge label={prod.badge} variant="neutral" size="xs" />
                </div>
              </div>
              <span className="text-[11px] font-medium text-muted-foreground">{prod.category}</span>
              <h3 className="text-sm font-semibold text-foreground mt-0.5">
                {prod.name}
              </h3>
              <div className="flex items-center gap-2 mt-1.5">
                <RatingField value={prod.rating} allowHalf readOnly size="sm" />
                <span className="text-xs text-muted-foreground">({prod.reviews})</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
              <div>
                <span className="text-[11px] text-muted-foreground block">Unitário</span>
                <span className="text-base font-semibold tabular-nums text-foreground">
                  R$ {prod.price.toLocaleString("pt-BR")}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  toast.success(`${prod.name} adicionado ao pedido!`);
                }}
              >
                Adicionar
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Checkout Box */}
      <div className="rounded-lg border border-border bg-surface p-5 space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Checkout B2B
          </h3>
          <p className="text-xs text-muted-foreground">
            Fluxo de fechamento com etapas e seleção de modalidade de pagamento.
          </p>
        </div>

        <Stepper
          activeStep={checkoutStep}
          steps={[
            { title: "Identificação CNPJ", description: "Dados de faturamento" },
            { title: "Pagamento", description: "PIX, Boleto ou Cartão" },
            { title: "Confirmação", description: "Emissão de NF-e" },
          ]}
        />

        <RadioGroupField
          label="Modalidade de Pagamento"
          variant="cards"
          columns={3}
          value={paymentMethod}
          onChange={setPaymentMethod}
          options={[
            {
              value: "pix",
              label: "PIX Corporativo (-10%)",
              description: "Aprovação instantânea com desconto aplicado na hora.",
            },
            {
              value: "boleto",
              label: "Boleto Faturado 28 dias",
              description: "Para empresas com limite de crédito aprovado.",
            },
            {
              value: "card",
              label: "Cartão Corporativo (até 12x)",
              description: "Parcelamento sem juros com confirmação imediata.",
            },
          ]}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
          <Button
            variant="outline"
            size="sm"
            disabled={checkoutStep === 0}
            onClick={() => setCheckoutStep((s) => Math.max(0, s - 1))}
          >
            Etapa Anterior
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (checkoutStep < 2) {
                setCheckoutStep((s) => s + 1);
              } else {
                toast.success("Pedido corporativo #98412 confirmado com sucesso!");
              }
            }}
          >
            {checkoutStep < 2 ? "Avançar Etapa" : "Finalizar Pedido"}
          </Button>
        </div>
      </div>
    </div>
  );
}
