"use client";

import React from "react";
import DataTable from "@/components/DataTable";
import type {
  DataTableColumn,
  DataTableAction,
  FilterField,
  DataTableTab,
} from "@/components/DataTable";
import Table from "@/components/Table";
import KanbanBoard, { type KanbanColumn } from "@/components/KanbanBoard";
import InboxList, { type InboxItem } from "@/components/InboxList";
import ActivityFeed, { type ActivityEvent } from "@/components/ActivityFeed";
import FilterBar, { type FilterChip } from "@/components/FilterBar";
import TreeView from "@/components/TreeView";
import Badge from "@/components/Badge";
import Spreadsheet, { type SpreadsheetColumn } from "@/components/spreadsheet";
import TransferList, { type TransferListItem } from "@/components/TransferList";
import Chart from "@/components/Chart";
import DescriptionList from "@/components/DescriptionList";
import JsonViewer from "@/components/JsonViewer";
import Barcode from "@/components/Barcode";
import ExpandableDataCard from "@/components/ExpandableDataCard";
import KpiCarousel, { type KpiCarouselItem } from "@/components/KpiCarousel";
import TouchChartCard, {
  type TouchChartSeries,
  type TouchChartReadout,
} from "@/components/TouchChartCard";

import Button from "@/components/Button";
import toast from "@/components/Toast";
import {
  Eye,
  Pencil,
  Trash2,
  Copy,
  ExternalLink,
  CheckCircle,
  UserPlus,
  FileCheck,
  AlertOctagon,
  MessageSquare,
  GitCommit,
  FileSearch,
  TrendingUp,
  Package,
  Truck,
  DollarSign,
  BarChart2,
} from "lucide-react";
import { SectionHeader, DemoCard, PropsTable } from "@/app/showcase/_shared";

type Employee = {
  id: number;
  name: string;
  role: string;
  dept: string;
  salary: number;
  score: number;
  status: "Ativo" | "Inativo" | "Férias";
  joined: string;
};

const EMPLOYEES: Employee[] = [
  {
    id: 1,
    name: "Ana Souza",
    role: "Eng. Frontend",
    dept: "Produto",
    salary: 12500,
    score: 92,
    status: "Ativo",
    joined: "2021-03-10",
  },
  {
    id: 2,
    name: "Bruno Lima",
    role: "Eng. Backend",
    dept: "Plataforma",
    salary: 13200,
    score: 88,
    status: "Ativo",
    joined: "2020-07-22",
  },
  {
    id: 3,
    name: "Carla Matos",
    role: "UX Designer",
    dept: "Produto",
    salary: 10800,
    score: 79,
    status: "Inativo",
    joined: "2022-01-05",
  },
  {
    id: 4,
    name: "Diego Ferreira",
    role: "DevOps",
    dept: "Infra",
    salary: 14000,
    score: 95,
    status: "Ativo",
    joined: "2019-11-30",
  },
  {
    id: 5,
    name: "Elisa Rocha",
    role: "Data Analyst",
    dept: "Analytics",
    salary: 11200,
    score: 84,
    status: "Férias",
    joined: "2021-08-14",
  },
  {
    id: 6,
    name: "Fábio Castro",
    role: "PM",
    dept: "Produto",
    salary: 15000,
    score: 91,
    status: "Ativo",
    joined: "2018-05-19",
  },
  {
    id: 7,
    name: "Gabriela Neves",
    role: "QA Engineer",
    dept: "Plataforma",
    salary: 10500,
    score: 76,
    status: "Ativo",
    joined: "2023-02-01",
  },
  {
    id: 8,
    name: "Henrique Dias",
    role: "Eng. Full Stack",
    dept: "Plataforma",
    salary: 13800,
    score: 89,
    status: "Ativo",
    joined: "2020-09-08",
  },
  {
    id: 9,
    name: "Isabela Torres",
    role: "UX Writer",
    dept: "Produto",
    salary: 9800,
    score: 83,
    status: "Inativo",
    joined: "2022-06-21",
  },
  {
    id: 10,
    name: "João Mendes",
    role: "Sec. Engineer",
    dept: "Infra",
    salary: 16000,
    score: 97,
    status: "Ativo",
    joined: "2017-12-03",
  },
  {
    id: 11,
    name: "Karen Alves",
    role: "Eng. Frontend",
    dept: "Produto",
    salary: 12000,
    score: 85,
    status: "Férias",
    joined: "2021-10-17",
  },
  {
    id: 12,
    name: "Lucas Pinto",
    role: "Data Engineer",
    dept: "Analytics",
    salary: 14500,
    score: 90,
    status: "Ativo",
    joined: "2020-04-29",
  },
];

const STATUS_COLOR: Record<string, "success" | "default" | "warning"> = {
  Ativo: "success",
  Inativo: "default",
  Férias: "warning",
};

const EMPLOYEE_COLS: DataTableColumn<Employee>[] = [
  {
    key: "id",
    label: "#",
    width: "56px",
    align: "center",
    sortable: true,
    required: true,
  },
  {
    key: "name",
    label: "Nome",
    sortable: true,
    required: true,
    render: (v) => (
      <span className="font-medium text-foreground">
        {v as string}
      </span>
    ),
  },
  { key: "role", label: "Cargo", sortable: true },
  { key: "dept", label: "Depto", sortable: true },
  {
    key: "salary",
    label: "Salário",
    sortable: true,
    align: "right",
    getValue: (r) => r.salary,
    render: (v) => `R$ ${(v as number).toLocaleString("pt-BR")}`,
    summary: "sum",
  },
  {
    key: "score",
    label: "Score",
    sortable: true,
    align: "right",
    getValue: (r) => r.score,
    render: (v) => {
      const n = v as number;
      const color =
        n >= 90
          ? "text-emerald-600"
          : n >= 80
            ? "text-amber-600"
            : "text-muted-foreground";
      return <span className={`font-semibold ${color}`}>{n}</span>;
    },
    summary: "avg",
  },
  {
    key: "status",
    label: "Status",
    sortable: true,
    align: "center",
    render: (v) => (
      <Badge
        variant={STATUS_COLOR[v as string] ?? "default"}
        size="xs"
        label={v as string}
      />
    ),
  },
  { key: "joined", label: "Admissão", sortable: true, hidden: true },
];

const EMPLOYEE_ACTIONS: DataTableAction<Employee>[] = [
  {
    label: "Ver perfil",
    icon: Eye,
    onClick: (r) => toast(`Perfil: ${r.name}`),
    inline: true,
  },
  {
    label: "Editar",
    icon: Pencil,
    onClick: (r) => toast(`Editando: ${r.name}`),
    inline: true,
  },
  {
    label: "Copiar ID",
    icon: Copy,
    onClick: (r) => {
      navigator.clipboard.writeText(String(r.id));
      toast("ID copiado!");
    },
  },
  {
    label: "Excluir",
    icon: Trash2,
    onClick: (r) => toast.error(`Excluído: ${r.name}`),
    danger: true,
    divider: true,
  },
];

// Sem flags inline — usada nos demos de "tudo no menu" e "tudo inline"
const EMPLOYEE_ACTIONS_SIMPLE: DataTableAction<Employee>[] = [
  {
    label: "Ver perfil",
    icon: Eye,
    onClick: (r) => toast(`Perfil: ${r.name}`),
  },
  {
    label: "Editar",
    icon: Pencil,
    onClick: (r) => toast(`Editando: ${r.name}`),
  },
  {
    label: "Excluir",
    icon: Trash2,
    onClick: (r) => toast.error(`Excluído: ${r.name}`),
    danger: true,
    divider: true,
  },
];

const EMPLOYEE_FILTERS: FilterField[] = [
  {
    key: "name",
    label: "Nome",
    type: "text",
    placeholder: "Buscar por nome...",
  },
  {
    key: "dept",
    label: "Depto",
    type: "select",
    options: [
      { label: "Produto", value: "Produto" },
      { label: "Plataforma", value: "Plataforma" },
      { label: "Infra", value: "Infra" },
      { label: "Analytics", value: "Analytics" },
    ],
  },
  {
    key: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Ativo", value: "Ativo" },
      { label: "Inativo", value: "Inativo" },
      { label: "Férias", value: "Férias" },
    ],
  },
  { key: "joined", label: "Admissão a partir de", type: "date" },
];

// ── Demo data for new components ──────────────────────────────────────────

const INITIAL_FILTERS: FilterChip[] = [
  { id: "status", label: "Status", value: "Ativo" },
  { id: "dept", label: "Depto", value: "Produto" },
  { id: "joined", label: "Admissão", value: "2021" },
  { id: "score", label: "Score", value: "≥ 80" },
];

function FilterBarDemo() {
  const [filters, setFilters] = React.useState<FilterChip[]>(INITIAL_FILTERS);
  return (
    <div className="space-y-3">
      <FilterBar
        filters={filters}
        onRemove={(id) => setFilters((f) => f.filter((c) => c.id !== id))}
        onClearAll={() => setFilters([])}
      />
      {filters.length === 0 && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setFilters(INITIAL_FILTERS)}
        >
          Restaurar filtros
        </Button>
      )}
    </div>
  );
}

// ── InboxList demo ─────────────────────────────────────────────────────────────

// Stable reference — never use Date.now() at module level in SSR'd components.
// Dates are always fixed relative to this anchor to avoid SSR/CSR hydration mismatches.
const INBOX_REF = new Date("2026-04-05T14:00:00.000Z").getTime();

const DEMO_INBOX: InboxItem[] = [
  {
    id: "1",
    from: "Ana Souza",
    subject: "Re: Deploy de produção",
    preview: "Já aprovei o PR, pode fazer o merge.",
    date: new Date(INBOX_REF - 900_000),
    unread: true,
    starred: false,
    hasAttachment: false,
  },
  {
    id: "2",
    from: "Suporte TI",
    subject: "[Incidente] Latência no SSO",
    preview: "Estamos investigando o problema.",
    date: new Date(INBOX_REF - 3_600_000),
    unread: true,
    starred: true,
    hasAttachment: false,
  },
  {
    id: "3",
    from: "Bruno Lima",
    subject: "Spec do módulo de relatórios",
    preview: "Segue o documento atualizado.",
    date: new Date(INBOX_REF - 86_400_000),
    unread: false,
    starred: false,
    hasAttachment: true,
  },
  {
    id: "4",
    from: "Carla Matos",
    subject: "Figma — componentes v3",
    preview: "Publiquei a nova versão do design system.",
    date: new Date(INBOX_REF - 172_800_000),
    unread: false,
    starred: true,
    hasAttachment: false,
  },
  {
    id: "5",
    from: "Diego Ferreira",
    subject: "Alerta de backup",
    preview: "Backup concluído com sucesso.",
    date: new Date(INBOX_REF - 345_600_000),
    unread: false,
    starred: false,
    hasAttachment: false,
  },
  {
    id: "6",
    from: "Equipe Produto",
    subject: "Sprint review sexta-feira",
    preview: "Confirma presença para às 14h?",
    date: new Date(INBOX_REF - 604_800_000),
    unread: false,
    starred: false,
    hasAttachment: false,
  },
];

function InboxListDemo() {
  const [items, setItems] = React.useState<InboxItem[]>(DEMO_INBOX);
  const [selected, setSelected] = React.useState<string>("1");
  return (
    <div className="rounded-[var(--radius-card)] border border-border overflow-hidden max-w-xl">
      <InboxList
        items={items}
        selectedId={selected}
        onSelect={setSelected}
        onToggleStar={(id) =>
          setItems((prev) =>
            prev.map((it) =>
              it.id === id ? { ...it, starred: !it.starred } : it,
            ),
          )
        }
      />
    </div>
  );
}

// ── KanbanBoard demo ───────────────────────────────────────────────────────────

const DEMO_KANBAN: KanbanColumn[] = [
  {
    id: "backlog",
    title: "Backlog",
    color: "zinc",
    limit: 10,
    cards: [
      {
        id: "k1",
        title: "Refatorar módulo de autenticação",
        tags: ["backend", "segurança"],
        color: "indigo",
        assignee: { name: "Bruno Lima", initials: "BL" },
      },
      {
        id: "k2",
        title: "Criar endpoint de exportação CSV",
        description: "Exportar dados da tabela de funcionários.",
        tags: ["api"],
        color: "blue",
      },
      {
        id: "k3",
        title: "Atualizar dependências npm",
        tags: ["infra"],
        color: "zinc",
        assignee: { name: "Diego Ferreira", initials: "DF" },
      },
    ],
  },
  {
    id: "doing",
    title: "Em andamento",
    color: "blue",
    limit: 3,
    cards: [
      {
        id: "k4",
        title: "Implementar Drawer component",
        description: "Painel lateral com backdrop e animação.",
        tags: ["frontend", "ui"],
        color: "indigo",
        assignee: { name: "Ana Souza", initials: "AS" },
      },
      {
        id: "k5",
        title: "Testes E2E do fluxo de login",
        tags: ["qa"],
        color: "amber",
        assignee: { name: "Gabriela Neves", initials: "GN" },
      },
    ],
  },
  {
    id: "review",
    title: "Em revisão",
    color: "amber",
    limit: 5,
    cards: [
      {
        id: "k6",
        title: "Dashboard de métricas",
        description: "Gráficos de usuários ativos e receita.",
        tags: ["analytics", "frontend"],
        color: "emerald",
      },
    ],
  },
  {
    id: "done",
    title: "Concluído",
    color: "emerald",
    cards: [
      {
        id: "k7",
        title: "KanbanBoard component",
        tags: ["ui", "frontend"],
        color: "emerald",
        assignee: { name: "Ana Souza", initials: "AS" },
      },
      { id: "k8", title: "InboxList component", tags: ["ui"], color: "teal" },
    ],
  },
];

// ── PriceInput demo ────────────────────────────────────────────────────────────

const now = Date.now();
const DEMO_ACTIVITY: ActivityEvent[] = [
  {
    id: "a1",
    title: "Pedido #PD-2024-00841 aprovado",
    description: "Valor total: R$ 4.290,00 · 3 itens",
    icon: CheckCircle,
    color: "emerald",
    actor: { name: "Ana Souza", initials: "AS" },
    timestamp: new Date(now - 1000 * 60 * 5),
  },
  {
    id: "a2",
    title: "Novo usuário cadastrado",
    icon: UserPlus,
    color: "indigo",
    actor: { name: "Bruno Lima", initials: "BL" },
    timestamp: new Date(now - 1000 * 60 * 38),
  },
  {
    id: "a3",
    title: "Relatório mensal gerado",
    description: "Exportado em PDF — 24 páginas",
    icon: FileCheck,
    color: "blue",
    actor: { name: "Carla Matos", initials: "CM" },
    timestamp: new Date(now - 1000 * 60 * 60 * 2),
  },
  {
    id: "a4",
    title: "Alerta: falha no serviço de auth",
    description: "Timeout no OAuth2 por ~3 min. Resolvido automaticamente.",
    icon: AlertOctagon,
    color: "red",
    timestamp: new Date(now - 1000 * 60 * 60 * 5),
  },
  {
    id: "a5",
    title: "Comentário adicionado ao contrato #CT-0042",
    icon: MessageSquare,
    color: "zinc",
    actor: { name: "Diego Ferreira", initials: "DF" },
    timestamp: new Date(now - 1000 * 60 * 60 * 23),
  },
  {
    id: "a6",
    title: "Versão 2.4.1 publicada em produção",
    description: "Deploy concluído sem erros · 47ms de downtime",
    icon: GitCommit,
    color: "violet",
    timestamp: new Date(now - 1000 * 60 * 60 * 48),
  },
];

// ── LoginForm demo wrapper ────────────────────────────────────────────────────

function DataTableFullDemo() {
  return (
    <div className="space-y-14">
      {/* Full-featured */}
      <DemoCard
        id="datatable-full"
        title="Completo"
        code={`import DataTable, { type DataTableColumn } from "@/components/DataTable";

type Member = { id: number; name: string; role: string; salary: number };

const columns: DataTableColumn<Member>[] = [
  { key: "name", label: "Nome", sortable: true },
  { key: "role", label: "Cargo", sortable: true },
  {
    key: "salary",
    label: "Salário",
    align: "right",
    sortable: true,
    summary: "sum",
    render: (v) => \`R$ \${(v as number).toLocaleString("pt-BR")}\`,
  },
];

<DataTable<Member>
  title="Colaboradores"
  columns={columns}
  rows={members}
  rowKey={(r) => r.id}
  globalSearch
  columnToggle
  showSummary
  pagination
  defaultPageSize={10}
/>`}
      >
        <p className="text-xs text-muted-foreground mb-4">
          Ordenação + busca global + filtros + toggle de colunas + sumário +
          paginação + ações.
        </p>
        <DataTable<Employee>
          columns={EMPLOYEE_COLS}
          rows={EMPLOYEES}
          rowKey={(r) => r.id}
          actions={EMPLOYEE_ACTIONS}
          globalSearch
          filterFields={EMPLOYEE_FILTERS}
          columnToggle
          showSummary
          pagination
          defaultPageSize={5}
          pageSizeOptions={[5, 10, 25]}
          title="Funcionários"
          description="Lista completa com todas as funcionalidades ativas"
          toolbarSlot={
            <button
              type="button"
              onClick={() => toast("Exportado!")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-control)] border border-border bg-surface text-sm font-medium text-foreground hover:bg-surface-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <ExternalLink size={13} />
              Exportar
            </button>
          }
        />
      </DemoCard>

      {/* Simple — no toolbar */}
      <div id="datatable-simple">
        <h3 className="text-base font-semibold text-foreground mb-1">
          Simples (sem toolbar)
        </h3>
        <p className="text-xs text-muted-foreground mb-4">
          Apenas ordenação ativa, sem busca ou filtros.
        </p>
        <DataTable<Employee>
          columns={EMPLOYEE_COLS.slice(0, 5)}
          rows={EMPLOYEES.slice(0, 6)}
          rowKey={(r) => r.id}
          size="sm"
          showSummary
        />
      </div>

      {/* Striped + actions + no pagination */}
      <div id="datatable-striped">
        <h3 className="text-base font-semibold text-foreground mb-1">
          Striped com ações
        </h3>
        <DataTable<Employee>
          columns={EMPLOYEE_COLS.slice(0, 6)}
          rows={EMPLOYEES.slice(0, 8)}
          rowKey={(r) => r.id}
          variant="striped"
          size="sm"
          actions={EMPLOYEE_ACTIONS}
          globalSearch
        />
      </div>

      {/* Tabs by status */}
      <div id="datatable-tabs">
        <h3 className="text-base font-semibold text-foreground mb-1">
          Abas por situação
        </h3>
        <p className="text-xs text-muted-foreground mb-4">
          Tab bar que pré-filtra os dados por categoria — usando{" "}
          <code className="font-mono bg-muted text-foreground px-1 py-0.5 rounded">
            field + value
          </code>{" "}
          ou uma função{" "}
          <code className="font-mono bg-muted text-foreground px-1 py-0.5 rounded">filter</code>{" "}
          personalizada.
        </p>
        <DataTable<Employee>
          columns={EMPLOYEE_COLS.slice(0, 6)}
          rows={EMPLOYEES}
          rowKey={(r) => r.id}
          actions={EMPLOYEE_ACTIONS}
          globalSearch
          pagination
          defaultPageSize={5}
          pageSizeOptions={[5, 10, 25]}
          tabs={
            [
              { label: "Todos", showCount: true },
              {
                label: "Ativos",
                field: "status",
                value: "Ativo",
                showCount: true,
              },
              {
                label: "Inativos",
                field: "status",
                value: "Inativo",
                showCount: true,
              },
              {
                label: "Férias",
                field: "status",
                value: "Férias",
                showCount: true,
              },
            ] satisfies DataTableTab<Employee>[]
          }
        />
      </div>

      {/* Inline actions */}
      <div id="datatable-inline-actions">
        <h3 className="text-base font-semibold text-foreground mb-6">
          Modos de ações
        </h3>
        <div className="space-y-10">
          {/* 1. Tudo no menu */}
          <div id="datatable-actions-menu">
            <p className="text-sm font-medium text-foreground mb-1">
              Menu dropdown (padrão)
            </p>
            <p className="text-xs text-muted-foreground mb-3">
              Todas as ações ficam ocultadas no botão ⋯ — aparece ao passar o
              mouse sobre a linha.
            </p>
            <DataTable<Employee>
              columns={EMPLOYEE_COLS.slice(0, 5)}
              rows={EMPLOYEES.slice(0, 5)}
              rowKey={(r) => r.id}
              size="sm"
              hoverable
              actions={EMPLOYEE_ACTIONS_SIMPLE}
            />
          </div>

          {/* 2. Tudo inline */}
          <div id="datatable-actions-inline">
            <p className="text-sm font-medium text-foreground mb-1">
              Todos inline
            </p>
            <p className="text-xs text-muted-foreground mb-3">
              <code className="font-mono bg-muted text-foreground px-1 py-0.5 rounded">
                actionsDisplay=&quot;inline&quot;
              </code>{" "}
              força todos os botões sempre visíveis na linha, sem menu.
            </p>
            <DataTable<Employee>
              columns={EMPLOYEE_COLS.slice(0, 5)}
              rows={EMPLOYEES.slice(0, 5)}
              rowKey={(r) => r.id}
              size="sm"
              actionsDisplay="inline"
              actions={EMPLOYEE_ACTIONS_SIMPLE}
            />
          </div>

          {/* 3. Misto por ação */}
          <div id="datatable-actions-mixed">
            <p className="text-sm font-medium text-foreground mb-1">
              Misto (inline + menu na mesma linha)
            </p>
            <p className="text-xs text-muted-foreground mb-3">
              Marque{" "}
              <code className="font-mono bg-muted text-foreground px-1 py-0.5 rounded">
                inline: true
              </code>{" "}
              por ação para exibi-la como botão direto na linha. As demais
              continuam no ⋯. Aqui: <em>Ver</em> e <em>Editar</em> são inline;{" "}
              <em>Copiar ID</em> e <em>Excluir</em> ficam no menu.
            </p>
            <DataTable<Employee>
              columns={EMPLOYEE_COLS.slice(0, 5)}
              rows={EMPLOYEES.slice(0, 5)}
              rowKey={(r) => r.id}
              variant="striped"
              size="sm"
              actions={EMPLOYEE_ACTIONS}
            />
          </div>
        </div>
      </div>

      {/* Props table */}
      <div id="datatable-props">
        <h3 className="text-base font-semibold text-foreground mb-4">
          Props — DataTable
        </h3>
        <PropsTable
          rows={[
            [
              "columns",
              "DataTableColumn<T>[]",
              "—",
              "Definição das colunas (key, label, render, sortable, hidden, summary…)",
            ],
            ["rows", "T[]", "—", "Array de dados"],
            [
              "actions",
              "DataTableAction<T>[]",
              "—",
              "Ações por linha. Cada ação suporta inline:true (botão visível na linha) ou sem flag (menu ⋯)",
            ],
            [
              "actionsDisplay",
              "'menu' | 'inline'",
              "'menu'",
              "Atalho para colocar TODAS as ações como inline de uma vez",
            ],
            [
              "tabs",
              "DataTableTab<T>[]",
              "—",
              "Tab bar para pré-filtrar linhas por categoria (field+value ou filter fn)",
            ],
            [
              "globalSearch",
              "boolean",
              "false",
              "Barra de busca global na toolbar",
            ],
            [
              "filterFields",
              "FilterField[]",
              "—",
              "Campos do dialog de filtros (text, number, select, date, boolean)",
            ],
            [
              "columnToggle",
              "boolean",
              "false",
              "Painel de visibilidade de colunas",
            ],
            [
              "showSummary",
              "boolean",
              "false",
              "Linha de sumário (sum, avg, min, max, count) no rodapé da tabela",
            ],
            [
              "pagination",
              "boolean",
              "false",
              "Paginação com seletor de itens por página",
            ],
            ["defaultPageSize", "number", "10", "Tamanho inicial de página"],
            [
              "pageSizeOptions",
              "number[]",
              "[10,25,50,100]",
              "Opções do seletor de página",
            ],
            [
              "variant",
              "'default'|'striped'|'bordered'|'minimal'",
              "'default'",
              "Estilo visual",
            ],
            ["size", "'xs'|'sm'|'md'|'lg'", "'md'", "Densidade das células"],
            ["stickyHeader", "boolean", "false", "Cabeçalho fixo no scroll"],
            ["title", "ReactNode", "—", "Título exibido na toolbar"],
            [
              "toolbarSlot",
              "ReactNode",
              "—",
              "Slot extra na toolbar (ex: botão Exportar)",
            ],
          ]}
        />
      </div>
    </div>
  );
}

// ── Chat demo data ─────────────────────────────────────────────────────────────

/** Seções de demonstração da categoria "data". Cada chave é o id da seção (âncora usada na showcase e em /components). */
export function useDataSections(): Record<string, React.ReactNode> {
    return {
    "activity-feed": (
<section id="activity-feed" className="space-y-10 pb-10 sm:pb-14">
          <SectionHeader
            label="Portal"
            title="Activity Feed"
            description="Feed de eventos em tempo real para dashboards, páginas home e painéis de monitoramento. Suporta ícones por tipo, actor avatar, timestamps relativos e skeleton."
          />

          <DemoCard
            id="activity-feed-basic"
            title="Feed básico com ícones e atores"
            code={`import ActivityFeed, { type ActivityEvent } from "@/components/ActivityFeed";

const events: ActivityEvent[] = [
  { id: "1", actor: "Ana Souza", action: "publicou a release v2.4.1", timestamp: "há 10 min", tone: "success" },
  { id: "2", actor: "Bruno Lima", action: "aprovou o pull request #412", timestamp: "há 1 hora", tone: "info" },
];

<ActivityFeed events={events} />`}
          >
            <div className="p-6">
              <ActivityFeed events={DEMO_ACTIVITY} />
            </div>
          </DemoCard>

          <DemoCard
            id="activity-feed-max-height"
            title="Com altura máxima (scroll)"
            code={`import ActivityFeed from "@/components/ActivityFeed";

<ActivityFeed
  events={activityEvents}
  maxHeight="260px"
/>`}
          >
            <div className="p-6">
              <ActivityFeed events={DEMO_ACTIVITY} maxHeight="260px" />
            </div>
          </DemoCard>

          <DemoCard
            id="activity-feed-load-more"
            title="Com botão Carregar mais"
            code={`import ActivityFeed from "@/components/ActivityFeed";

<ActivityFeed
  events={activityEvents.slice(0, 3)}
  onLoadMore={() => fetchNextPage()}
/>`}
          >
            <div className="p-6">
              <ActivityFeed
                events={DEMO_ACTIVITY.slice(0, 3)}
                onLoadMore={() => toast("Carregar mais eventos…")}
              />
            </div>
          </DemoCard>

          <DemoCard
            id="activity-feed-skeleton"
            title="Estado de carregamento"
            code={`import ActivityFeed from "@/components/ActivityFeed";

<ActivityFeed events={[]} loading />`}
          >
            <div className="p-6">
              <ActivityFeed events={[]} loading />
            </div>
          </DemoCard>

          <div id="activity-feed-props" className="space-y-4">
            <h3 className="text-base font-semibold text-foreground">
              Props
            </h3>
            <PropsTable
              rows={[
                ["events", "ActivityEvent[]", "—", "Lista de eventos"],
                [
                  "loading",
                  "boolean",
                  "false",
                  "Exibe skeleton de carregamento",
                ],
                [
                  "maxHeight",
                  "string",
                  "—",
                  "Altura máx. com overflow-y-auto (ex: '300px')",
                ],
                [
                  "loadMoreLabel",
                  "string",
                  "'Carregar mais'",
                  "Label do botão de paginação",
                ],
                [
                  "onLoadMore",
                  "() => void",
                  "—",
                  "Callback ao clicar em carregar mais",
                ],
              ]}
            />
            <p className="text-xs text-muted-foreground">
              <strong>ActivityEvent:</strong>{" "}
              <code className="text-xs bg-muted text-foreground px-1 py-0.5 rounded">
                {
                  "{ id, title, description?, icon?, color?, actor?: { name, initials?, avatarUrl? }, timestamp }"
                }
              </code>
            </p>
          </div>
        </section>
    ),
    "filter-bar": (
<section id="filter-bar" className="scroll-mt-20">
          <SectionHeader
            label="Componente"
            title="Filter Bar"
            description="Chips de filtros ativos com botão de remoção individual e limpeza em massa."
          />

          <DemoCard
            id="filter-bar-demo"
            title="Demo interativo"
            code={`import { useState } from "react";
import FilterBar, { type FilterChip } from "@/components/FilterBar";

const [chips, setChips] = useState<FilterChip[]>([
  { id: "status", label: "Status", value: "Ativo" },
  { id: "region", label: "Região", value: "sa-east-1" },
]);

<FilterBar
  chips={chips}
  onRemove={(id) => setChips((prev) => prev.filter((c) => c.id !== id))}
  onClearAll={() => setChips([])}
/>`}
          >
            <FilterBarDemo />
          </DemoCard>

          <DemoCard
            id="filter-bar-readonly"
            title="Somente leitura (sem remoção)"
            code={`import FilterBar from "@/components/FilterBar";

<FilterBar
  filters={[
    { id: "status", label: "Status", value: "Ativo" },
    { id: "region", label: "Região", value: "sa-east-1" },
  ]}
/>`}
          >
            <FilterBar filters={INITIAL_FILTERS} />
          </DemoCard>

          <div id="filter-bar-props" className="space-y-4">
            <h3 className="text-base font-semibold text-foreground">
              Props
            </h3>
            <PropsTable
              rows={[
                ["filters", "FilterChip[]", "—", "Lista de filtros ativos"],
                ["onRemove", "(id) => void", "—", "Remove um chip pelo id"],
                ["onClearAll", "() => void", "—", "Limpa todos os chips"],
                [
                  "clearAllLabel",
                  "string",
                  '"Limpar tudo"',
                  "Texto do botão limpar",
                ],
                [
                  "hideClearAll",
                  "boolean",
                  "false",
                  "Oculta o botão limpar tudo",
                ],
              ]}
            />
          </div>
        </section>
    ),
    "datatable": (
<section id="datatable" className="space-y-10 pb-10 sm:pb-14">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-1">
              DataTable
            </h2>
            <p className="text-muted-foreground text-sm">
              Tabela completa com ordenação, busca global, filtros em dialog,
              visibilidade de colunas, sumário, paginação e menu de ações por
              linha.
            </p>
          </div>

          <DataTableFullDemo />
        </section>
    ),
    "inbox-list": (
<section id="inbox-list" className="scroll-mt-20">
          <SectionHeader
            label="Componente"
            title="Inbox List"
            description="Lista de e-mails com seleção, estrela, anexos, remetente, snippet e timestamps relativos em pt-BR."
          />

          <DemoCard
            id="inbox-list-demo"
            title="Demo interativo"
            code={`import { useState } from "react";
import InboxList, { type InboxItem } from "@/components/InboxList";

const [selectedId, setSelectedId] = useState<string>("m1");
const items: InboxItem[] = [
  { id: "m1", sender: "Ana Souza", subject: "Revisão do roadmap Q2", preview: "Segue o resumo atualizado...", timestamp: "09:42", unread: true },
  { id: "m2", sender: "Suporte Cloud", subject: "Manutenção programada", preview: "Janela confirmada para domingo.", timestamp: "ontem" },
];

<InboxList items={items} selectedId={selectedId} onSelect={(item) => setSelectedId(item.id)} />`}
          >
            <InboxListDemo />
          </DemoCard>

          <DemoCard
            id="inbox-list-skeleton"
            title="Skeleton"
            code={`import InboxList from "@/components/InboxList";

<InboxList items={[]} loading skeletonCount={5} />`}
          >
            <div className="rounded-[var(--radius-card)] border border-border overflow-hidden max-w-xl">
              <InboxList items={[]} loading skeletonCount={5} />
            </div>
          </DemoCard>

          <DemoCard
            id="inbox-list-empty"
            title="Estado vazio"
            code={`import InboxList from "@/components/InboxList";

<InboxList items={[]} />`}
          >
            <div className="rounded-[var(--radius-card)] border border-border overflow-hidden max-w-xl">
              <InboxList items={[]} />
            </div>
          </DemoCard>

          <div id="inbox-list-props" className="space-y-4">
            <h3 className="text-base font-semibold text-foreground">
              Props
            </h3>
            <PropsTable
              rows={[
                ["items", "InboxItem[]", "—", "Lista de mensagens"],
                ["selectedId", "string", "—", "ID da mensagem selecionada"],
                ["onSelect", "(id) => void", "—", "Callback ao selecionar"],
                ["onToggleStar", "(id) => void", "—", "Callback ao favoritar"],
                ["loading", "boolean", "false", "Exibe skeleton"],
                [
                  "skeletonCount",
                  "number",
                  "6",
                  "Quantidade de linhas skeleton",
                ],
              ]}
            />
          </div>
        </section>
    ),
    "kanban-board": (
<section id="kanban-board" className="scroll-mt-20">
          <SectionHeader
            label="Componente"
            title="Kanban Board"
            description="Quadro kanban com colunas, cartões arrastáveis (Drag & Drop nativo), tags, responsáveis e limite de WIP."
          />

          <DemoCard
            id="kanban-board-demo"
            title="Demo completo (arraste os cartões)"
            code={`import { useState } from "react";
import KanbanBoard, { type KanbanColumn } from "@/components/KanbanBoard";

const [columns, setColumns] = useState<KanbanColumn[]>([
  {
    id: "todo",
    title: "A fazer",
    cards: [{ id: "c1", title: "Configurar SSO SAML", priority: "high", tags: ["Auth"] }],
  },
  {
    id: "doing",
    title: "Em progresso",
    cards: [{ id: "c2", title: "Migrar webhooks v2", priority: "medium", tags: ["API"] }],
  },
  { id: "done", title: "Concluído", cards: [] },
]);

<KanbanBoard columns={columns} onColumnsChange={setColumns} />`}
          >
            <KanbanBoard
              columns={DEMO_KANBAN}
              onAddCard={(colId) => toast(`Adicionar à coluna: ${colId}`)}
              onCardClick={(card) => toast(`Cartão: ${card.title}`)}
            />
          </DemoCard>

          <div id="kanban-board-props" className="space-y-4">
            <h3 className="text-base font-semibold text-foreground">
              Props
            </h3>
            <PropsTable
              rows={[
                [
                  "columns",
                  "KanbanColumn[]",
                  "—",
                  "Dados iniciais das colunas e cartões",
                ],
                [
                  "onChange",
                  "(columns: KanbanColumn[]) => void",
                  "—",
                  "Callback após drag & drop",
                ],
                [
                  "onAddCard",
                  "(columnId: string) => void",
                  "—",
                  "Clique em 'Adicionar cartão'",
                ],
                [
                  "onCardClick",
                  "(card, columnId) => void",
                  "—",
                  "Clique em um cartão",
                ],
              ]}
            />
          </div>
        </section>
    ),
    "tables": (
<section id="tables" className="space-y-10 pb-10 sm:pb-14">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-1">
              Table
            </h2>
            <p className="text-muted-foreground text-sm">
              Tabela simples e altamente configurável, sem estado interno —
              ideal para listas estáticas ou controladas externamente.
            </p>
          </div>

          {/* Variants */}
          <DemoCard
            id="table-variants"
            title="Variantes"
            code={`import Table from "@/components/Table";

const rows = [
  { name: "Ana Souza", role: "Eng. Frontend", status: "Ativo" },
  { name: "Bruno Lima", role: "Eng. Backend", status: "Ativo" },
];

<Table
  variant="striped"
  size="sm"
  columns={[
    { key: "name", label: "Nome" },
    { key: "role", label: "Cargo" },
    { key: "status", label: "Status" },
  ]}
  data={rows}
  rowKey={(r) => r.name}
/>`}
          >
            <div className="space-y-6">
              {(
                [
                  { variant: "default", label: "Default" },
                  { variant: "striped", label: "Striped" },
                  { variant: "bordered", label: "Bordered" },
                  { variant: "minimal", label: "Minimal" },
                ] as const
              ).map(({ variant }) => (
                <div key={variant}>
                  <p className="text-xs font-mono font-medium text-muted-foreground mb-2">{`variant="${variant}"`}</p>
                  <Table
                    variant={variant}
                    size="sm"
                    columns={[
                      {
                        key: "name",
                        label: "Nome",
                        render: (v) => (
                          <span className="font-medium text-foreground">
                            {v as string}
                          </span>
                        ),
                      },
                      { key: "role", label: "Cargo" },
                      { key: "dept", label: "Depto" },
                      { key: "salary", label: "Salário", align: "right" },
                      {
                        key: "status",
                        label: "Status",
                        align: "center",
                        render: (v) => (
                          <Badge
                            variant={v === "Ativo" ? "success" : "default"}
                            size="xs"
                            label={v as string}
                          />
                        ),
                      },
                    ]}
                    rows={[
                      {
                        name: "Ana Souza",
                        role: "Eng. Frontend",
                        dept: "Produto",
                        salary: "R$ 12.500",
                        status: "Ativo",
                      },
                      {
                        name: "Bruno Lima",
                        role: "Eng. Backend",
                        dept: "Plataforma",
                        salary: "R$ 13.200",
                        status: "Ativo",
                      },
                      {
                        name: "Carla Matos",
                        role: "UX Designer",
                        dept: "Produto",
                        salary: "R$ 10.800",
                        status: "Inativo",
                      },
                      {
                        name: "Diego Ferreira",
                        role: "DevOps",
                        dept: "Infra",
                        salary: "R$ 14.000",
                        status: "Ativo",
                      },
                    ]}
                    rowKey={(r) => (r as { name: string }).name}
                  />
                </div>
              ))}
            </div>
          </DemoCard>

          {/* Sizes */}
          <div id="table-sizes">
            <h3 className="text-base font-semibold text-foreground mb-4">
              Tamanhos
            </h3>
            <div className="space-y-6">
              {(["xs", "sm", "md", "lg"] as const).map((size) => (
                <div key={size}>
                  <p className="text-xs font-mono font-medium text-muted-foreground mb-2">{`size="${size}"`}</p>
                  <Table
                    size={size}
                    columns={[
                      { key: "product", label: "Produto" },
                      { key: "qty", label: "Qtd", align: "right" },
                      { key: "price", label: "Preço", align: "right" },
                      { key: "total", label: "Total", align: "right" },
                    ]}
                    rows={[
                      {
                        product: "Notebook Pro",
                        qty: 2,
                        price: "R$ 4.500",
                        total: "R$ 9.000",
                      },
                      {
                        product: 'Monitor 27"',
                        qty: 1,
                        price: "R$ 1.800",
                        total: "R$ 1.800",
                      },
                      {
                        product: "Teclado Mecânico",
                        qty: 3,
                        price: "R$ 350",
                        total: "R$ 1.050",
                      },
                    ]}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Empty state */}
          <div id="table-empty">
            <h3 className="text-base font-semibold text-foreground mb-4">
              Estado vazio
            </h3>
            <Table
              columns={[
                { key: "name", label: "Nome" },
                { key: "email", label: "E-mail" },
                { key: "plan", label: "Plano" },
              ]}
              rows={[]}
              emptySlot={
                <div className="flex flex-col items-center gap-2 py-4">
                  <FileSearch size={28} className="text-muted-foreground/50" />
                  <p className="text-muted-foreground text-sm">
                    Nenhum usuário encontrado
                  </p>
                </div>
              }
            />
          </div>
        </section>
    ),
    "treeview": (
<section id="treeview" className="space-y-10 pb-10 sm:pb-14">
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              Tree View
            </h2>
            <p className="mt-1 text-muted-foreground">
              Visualização hierárquica de dados com suporte a expand/collapse,
              seleção, linhas conectoras e drag-and-drop.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
            {/* Simple sm */}
            <div id="treeview-simple-sm" className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Simple — sm
              </h3>
              <div className="rounded-[var(--radius-card)] border border-border bg-surface p-3.5">
                <TreeView
                  size="sm"
                  items={[
                    {
                      id: "src",
                      label: "src",
                      defaultExpanded: true,
                      children: [
                        {
                          id: "components",
                          label: "components",
                          defaultExpanded: true,
                          children: [
                            { id: "button", label: "Button.tsx" },
                            { id: "input", label: "Input.tsx" },
                            { id: "modal", label: "Modal.tsx", badge: 4 },
                          ],
                        },
                        {
                          id: "hooks",
                          label: "hooks",
                          children: [
                            { id: "useForm", label: "useForm.ts" },
                            { id: "useAuth", label: "useAuth.ts" },
                          ],
                        },
                        {
                          id: "types",
                          label: "types",
                          children: [{ id: "api-ts", label: "api.ts" }],
                        },
                      ],
                    },
                    {
                      id: "public",
                      label: "public",
                      children: [{ id: "logo", label: "logo.svg" }],
                    },
                    { id: "pkg", label: "package.json" },
                    { id: "tsconfig", label: "tsconfig.json" },
                    { id: "readme", label: "README.md" },
                  ]}
                />
              </div>
            </div>

            {/* Simple md */}
            <div id="treeview-simple-md" className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Simple — md (com linhas)
              </h3>
              <div className="rounded-[var(--radius-card)] border border-border bg-surface p-3.5">
                <TreeView
                  size="md"
                  showLines
                  items={[
                    {
                      id: "md-src",
                      label: "src",
                      defaultExpanded: true,
                      children: [
                        {
                          id: "md-app",
                          label: "app",
                          defaultExpanded: true,
                          children: [
                            { id: "md-page", label: "page.tsx" },
                            { id: "md-layout", label: "layout.tsx" },
                          ],
                        },
                        {
                          id: "md-comp",
                          label: "components",
                          children: [
                            { id: "md-btn", label: "Button.tsx" },
                            { id: "md-card", label: "Card.tsx" },
                          ],
                        },
                      ],
                    },
                    { id: "md-env", label: ".env.local" },
                    { id: "md-pkg", label: "package.json" },
                  ]}
                />
              </div>
            </div>

            {/* Multi-select */}
            <div id="treeview-multiselect" className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Seleção múltipla
              </h3>
              <div className="rounded-[var(--radius-card)] border border-border bg-surface p-3.5">
                <TreeView
                  size="sm"
                  selectionMode="multiple"
                  showLines
                  defaultSelectedKeys={new Set(["ms-btn", "ms-auth"])}
                  items={[
                    {
                      id: "ms-src",
                      label: "src",
                      defaultExpanded: true,
                      children: [
                        {
                          id: "ms-comp",
                          label: "components",
                          defaultExpanded: true,
                          children: [
                            { id: "ms-btn", label: "Button.tsx" },
                            { id: "ms-input", label: "Input.tsx" },
                            { id: "ms-sidebar", label: "Sidebar.tsx" },
                          ],
                        },
                        {
                          id: "ms-hooks",
                          label: "hooks",
                          defaultExpanded: true,
                          children: [
                            { id: "ms-form", label: "useForm.ts" },
                            { id: "ms-auth", label: "useAuth.ts" },
                          ],
                        },
                      ],
                    },
                    { id: "ms-pkg", label: "package.json" },
                  ]}
                />
              </div>
            </div>

            {/* DnD */}
            <div id="treeview-dnd" className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Drag &amp; Drop
              </h3>
              <div className="rounded-[var(--radius-card)] border border-border bg-surface p-3.5">
                <TreeView
                  size="sm"
                  draggable
                  defaultSelectedKeys={new Set()}
                  items={[
                    {
                      id: "dnd-pages",
                      label: "pages",
                      defaultExpanded: true,
                      children: [
                        { id: "dnd-home", label: "index.tsx" },
                        { id: "dnd-about", label: "about.tsx" },
                        { id: "dnd-contact", label: "contact.tsx" },
                        { id: "dnd-blog", label: "blog.tsx", badge: "new" },
                      ],
                    },
                    {
                      id: "dnd-api",
                      label: "api",
                      children: [
                        { id: "dnd-users", label: "users.ts" },
                        { id: "dnd-posts", label: "posts.ts" },
                      ],
                    },
                    { id: "dnd-config", label: "next.config.ts" },
                  ]}
                />
              </div>
            </div>
          </div>

          {/* Props */}
          <div id="treeview-props" className="space-y-4">
            <PropsTable
              rows={[
                ["items", "TreeNode[]", "—", "Nodes raiz da árvore"],
                ["size", "'sm' | 'md'", "'sm'", "Densidade visual"],
                [
                  "selectionMode",
                  "'none' | 'single' | 'multiple'",
                  "'none'",
                  "Modo de seleção (none esconde checkboxes)",
                ],
                ["selectedKeys", "Set<string>", "—", "Seleção controlada"],
                [
                  "defaultSelectedKeys",
                  "Set<string>",
                  "—",
                  "Seleção inicial (não controlada)",
                ],
                [
                  "onSelectionChange",
                  "(keys: Set<string>) => void",
                  "—",
                  "Callback de seleção",
                ],
                [
                  "showLines",
                  "boolean",
                  "false",
                  "Exibe linhas conectoras entre pai e filhos",
                ],
                [
                  "draggable",
                  "boolean",
                  "false",
                  "Habilita drag-and-drop para reordenar",
                ],
                [
                  "onMove",
                  "(dragId, targetId, pos) => void",
                  "—",
                  "Callback após mover um item",
                ],
                ["className", "string", "—", "Classes CSS adicionais"],
              ]}
            />
            <p className="text-xs text-muted-foreground mt-2">
              TreeNode:{" "}
              <code className="font-mono text-brand">
                {"{ id, label, icon?, children?, defaultExpanded?, badge? }"}
              </code>
            </p>
          </div>
        </section>
    ),
    "spreadsheet": (
<section
          id="spreadsheet"
          className="space-y-10 pb-10 sm:pb-14 scroll-mt-20"
        >
          <SectionHeader
            label="Grade Analítica"
            title="Spreadsheet"
            description="Planilha interativa de alta densidade com virtualização, colunas fixadas (pinned), grupos de cabeçalho, filtros por operadores (>, <, intervalo), edição inline, agregação de rodapé e exportação."
          />

          <DemoCard
            id="spreadsheet-demo"
            title="Alocação e Custos por Região Cloud"
            code={`import Spreadsheet, { type SpreadsheetColumn } from "@/components/spreadsheet";

type Resource = { sku: string; name: string; nodes: number; cost: number };

const columns: SpreadsheetColumn<Resource>[] = [
  { key: "sku", header: "SKU", width: 90, pinned: true },
  { key: "name", header: "Serviço", width: 220, pinned: true },
  { key: "nodes", header: "Nós", type: "integer", aggregate: "sum", editable: true },
  { key: "cost", header: "Custo Mensal", type: "currency", aggregate: "sum" },
];

<Spreadsheet
  title="Capacidade de Recursos"
  height={480}
  showFooter
  showRowNumbers
  rowKey={(r) => r.sku}
  columns={columns}
  rows={resources}
  onCellEdit={(row, col, val) => console.log(row.sku, col, val)}
/>`}
          >
            <Spreadsheet
                title="Capacidade de Recursos — Clusters & Serviços"
                description="Duplo clique em células editáveis ou filtre usando operadores numéricos (ex: >10)"
                height={620}
                rowHeight={28}
                showFooter
                showRowNumbers
                rowKey={(r) => r.sku}
                columns={
                  [
                    {
                      key: "sku",
                      header: "SKU",
                      width: 84,
                      pinned: true,
                      sortable: true,
                    },
                    {
                      key: "produto",
                      header: "Produto",
                      width: 210,
                      pinned: true,
                      sortable: true,
                      filterable: true,
                    },
                    {
                      key: "setor",
                      header: "Setor",
                      width: 125,
                      filterable: true,
                      filterType: "multiselect",
                    },
                    {
                      key: "usEast",
                      header: "US-East (Virginia)",
                      group: "Instâncias Ativas",
                      type: "integer",
                      width: 135,
                      align: "right",
                      aggregate: "sum",
                      editable: true,
                    },
                    {
                      key: "saEast",
                      header: "SA-East (São Paulo)",
                      group: "Instâncias Ativas",
                      type: "integer",
                      width: 135,
                      align: "right",
                      aggregate: "sum",
                      editable: true,
                    },
                    {
                      key: "euWest",
                      header: "EU-West (Dublin)",
                      group: "Instâncias Ativas",
                      type: "integer",
                      width: 135,
                      align: "right",
                      aggregate: "sum",
                      editable: true,
                    },
                    {
                      key: "preco",
                      header: "Preço Varejo",
                      type: "currency",
                      width: 120,
                      align: "right",
                      aggregate: "avg",
                      sortable: true,
                    },
                  ] satisfies SpreadsheetColumn<{
                    sku: string;
                    produto: string;
                    setor: string;
                    usEast: number;
                    saEast: number;
                    euWest: number;
                    preco: number;
                  }>[]
                }
                rows={[
                  {
                    sku: "SRV-101",
                    produto: "API Gateway Edge Node",
                    setor: "Rede",
                    usEast: 18,
                    saEast: 24,
                    euWest: 15,
                    preco: 1899.9,
                  },
                  {
                    sku: "SRV-204",
                    produto: "PostgreSQL HA Primary",
                    setor: "Banco de Dados",
                    usEast: 12,
                    saEast: 19,
                    euWest: 22,
                    preco: 2690.0,
                  },
                  {
                    sku: "SRV-309",
                    produto: "Redis Cache Cluster",
                    setor: "Cache",
                    usEast: 30,
                    saEast: 25,
                    euWest: 18,
                    preco: 1549.0,
                  },
                  {
                    sku: "SRV-412",
                    produto: "Worker Queue Processor",
                    setor: "Computação",
                    usEast: 9,
                    saEast: 14,
                    euWest: 11,
                    preco: 3499.0,
                  },
                  {
                    sku: "SRV-450",
                    produto: "Observability Collector",
                    setor: "Monitoramento",
                    usEast: 16,
                    saEast: 20,
                    euWest: 14,
                    preco: 2199.0,
                  },
                  {
                    sku: "SRV-188",
                    produto: "Object Storage CDN",
                    setor: "Storage",
                    usEast: 7,
                    saEast: 11,
                    euWest: 8,
                    preco: 2390.0,
                  },
                  {
                    sku: "SRV-502",
                    produto: "Auth Identity Broker",
                    setor: "Segurança",
                    usEast: 14,
                    saEast: 16,
                    euWest: 12,
                    preco: 1790.0,
                  },
                  {
                    sku: "SRV-518",
                    produto: "Event Stream Broker (Kafka)",
                    setor: "Mensageria",
                    usEast: 22,
                    saEast: 28,
                    euWest: 19,
                    preco: 3120.0,
                  },
                  {
                    sku: "SRV-601",
                    produto: "Search Index Cluster",
                    setor: "Busca",
                    usEast: 11,
                    saEast: 15,
                    euWest: 10,
                    preco: 2840.0,
                  },
                  {
                    sku: "SRV-634",
                    produto: "CI/CD Ephemeral Runners",
                    setor: "Computação",
                    usEast: 26,
                    saEast: 32,
                    euWest: 21,
                    preco: 1290.0,
                  },
                  {
                    sku: "SRV-710",
                    produto: "Analytics Warehouse Node",
                    setor: "Banco de Dados",
                    usEast: 8,
                    saEast: 12,
                    euWest: 9,
                    preco: 4590.0,
                  },
                  {
                    sku: "SRV-745",
                    produto: "WAF & DDoS Edge Shield",
                    setor: "Segurança",
                    usEast: 20,
                    saEast: 20,
                    euWest: 18,
                    preco: 1980.0,
                  },
                  {
                    sku: "SRV-812",
                    produto: "Media Transcoder Pool",
                    setor: "Computação",
                    usEast: 6,
                    saEast: 10,
                    euWest: 7,
                    preco: 2740.0,
                  },
                  {
                    sku: "SRV-890",
                    produto: "Backup Cold Archive",
                    setor: "Storage",
                    usEast: 15,
                    saEast: 18,
                    euWest: 16,
                    preco: 980.0,
                  },
                ]}
                onCellEdit={(row, col, val) =>
                  toast.success(
                    `Célula ${row.sku} [${col}] atualizada para ${val}`,
                  )
                }
              />
          </DemoCard>
        </section>
    ),
    "transfer-list": (
<section
          id="transfer-list"
          className="space-y-10 pb-10 sm:pb-14 scroll-mt-20"
        >
          <SectionHeader
            label="Associação Dupla"
            title="TransferList"
            description="Lista dupla para transferência e vinculação de itens (permissões, filiais autorizadas, produtos em campanha) com busca independente, seleção em lote e badges."
          />

          <DemoCard
            id="transfer-list-demo"
            title="Escopos e Permissões Vinculadas"
            code={`import { useState } from "react";
import TransferList, { type TransferListItem } from "@/components/TransferList";

const items: TransferListItem[] = [
  { id: "read:metrics", label: "Ler Métricas", description: "Painéis e alertas" },
  { id: "write:deploys", label: "Publicar Deploys", description: "Pipelines CI/CD" },
  { id: "admin:rbac", label: "Gerenciar RBAC", description: "Papéis e auditoria" },
];

const [selected, setSelected] = useState<string[]>(["read:metrics"]);

<TransferList
  items={items}
  value={selected}
  onChange={setSelected}
  leftTitle="Escopos disponíveis"
  rightTitle="Escopos concedidos"
  searchable
/>`}
          >
            <TransferListDemo />
          </DemoCard>
        </section>
    ),
    "charts": (
<section id="charts" className="space-y-10 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="Visualização Analítica 2D & 3D"
            title="Chart (10 Formatos · 2D Vetorial & 3D Isométrico)"
            description="Engine própria de gráficos responsivos com escala numérica automática, curvas suaves monotônicas, legenda interativa, fallback acessível em tabela e modo 3D isométrico nativo alimentado pelo kit isométrico da Lopes UI."
          />

          <DemoCard
            id="chart-area-bar"
            title="Barras Empilhadas & Área Suave — Com Seletor 2D / 3D Integrado"
            code={`import Chart from "@/components/Chart";

<Chart
  type="area"
  allowVariantToggle
  title="Receita Mensal vs. Meta (R$ mil)"
  height={250}
  data={[
    { label: "Jan", receita: 420, meta: 380 },
    { label: "Fev", receita: 485, meta: 420 },
    { label: "Mar", receita: 530, meta: 460 },
  ]}
  series={[
    { key: "receita", label: "Receita", color: "indigo" },
    { key: "meta", label: "Meta", color: "emerald", dashed: true },
  ]}
  valueFormatter={(v) => \`R$ \${v}k\`}
/>`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Chart
                type="area"
                allowVariantToggle
                title="Faturamento Mensal vs. Meta (R$ mil)"
                subtitle="Rede Lopes ERP — RO (11) e AM (41)"
                height={250}
                data={[
                  { label: "Jan", receita: 420, meta: 380 },
                  { label: "Fev", receita: 485, meta: 420 },
                  { label: "Mar", receita: 530, meta: 460 },
                  { label: "Abr", receita: 610, meta: 510 },
                  { label: "Mai", receita: 665, meta: 560 },
                  { label: "Jun", receita: 740, meta: 620 },
                ]}
                series={[
                  { key: "receita", label: "Receita Realizada", color: "indigo" },
                  { key: "meta", label: "Meta Mensal", color: "emerald", dashed: true },
                ]}
                valueFormatter={(v) => `R$ ${v}k`}
              />

              <Chart
                type="bar"
                variant="3d"
                allowVariantToggle
                stacked
                title="Vendas por Filial e Linha (3D Isométrico)"
                subtitle="Produtos, Eletrônicos e Acessórios — clique na legenda para filtrar"
                height={250}
                data={[
                  { label: "São Paulo", moveis: 210, eletro: 165, colchoes: 95 },
                  { label: "Curitiba", moveis: 260, eletro: 190, colchoes: 110 },
                  { label: "Campinas", moveis: 145, eletro: 115, colchoes: 70 },
                  { label: "Ribeirão Preto", moveis: 120, eletro: 98, colchoes: 55 },
                  { label: "Florianópolis", moveis: 135, eletro: 108, colchoes: 64 },
                ]}
                series={[
                  { key: "moveis", label: "Produtos & Salas", color: "indigo" },
                  { key: "eletro", label: "Acessórios", color: "sky" },
                  { key: "colchoes", label: "Periféricos & Eletrônicos", color: "amber" },
                ]}
                valueFormatter={(v) => `R$ ${v}k`}
              />
            </div>
          </DemoCard>

          <DemoCard
            id="chart-3d-cylinders-composed"
            title="Colunas 3D Cilíndricas & Gráfico Composto (Barras + Linha de Meta)"
            code={`import Chart from "@/components/Chart";

<Chart
  type="bar"
  variant="3d"
  barShape="cylinder"
  allowVariantToggle
  showValues
  title="Deploys por Região"
  height={250}
  data={[
    { label: "São Paulo", deploys: 480, color: "indigo" },
    { label: "Curitiba", deploys: 620, color: "emerald" },
    { label: "Campinas", deploys: 390, color: "sky" },
  ]}
/>`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Chart
                type="bar"
                variant="3d"
                barShape="cylinder"
                allowVariantToggle
                showValues
                title="Entregas Montadas por CD (Cilindros 3D)"
                subtitle="Unidades expedidas e montadas no mês"
                height={250}
                data={[
                  { label: "CD PVH", entregas: 480, color: "indigo" },
                  { label: "CD Curitiba", entregas: 620, color: "emerald" },
                  { label: "CD Campinas", entregas: 340, color: "sky" },
                  { label: "CD Joinville", entregas: 290, color: "amber" },
                  { label: "CD Florianópolis", entregas: 375, color: "violet" },
                ]}
                series={[{ key: "entregas", label: "Entregas", color: "indigo" }]}
                valueFormatter={(v) => `${v} un.`}
              />

              <Chart
                type="composed"
                allowVariantToggle
                title="Ticket Médio Realizado vs. Meta (Composto)"
                subtitle="Barras de faturamento combinadas com linha de objetivo"
                height={250}
                data={[
                  { label: "Salas", realizado: 3250, meta: 2900 },
                  { label: "Quartos", realizado: 2840, meta: 2700 },
                  { label: "Cozinhas", realizado: 2490, meta: 2550 },
                  { label: "Lavanderia", realizado: 2180, meta: 2100 },
                  { label: "Eletrônicos", realizado: 3620, meta: 3200 },
                ]}
                series={[
                  { key: "realizado", label: "Ticket Realizado", color: "indigo", renderAs: "bar" },
                  { key: "meta", label: "Meta", color: "rose", renderAs: "line", dashed: true },
                ]}
                valueFormatter={(v) => `R$ ${v.toLocaleString("pt-BR")}`}
              />
            </div>
          </DemoCard>

          <DemoCard
            id="chart-donut"
            title="Rosca (Donut 3D Isométrico) & Pizza (Pie) com Explode Interativo"
            code={`import Chart from "@/components/Chart";

<Chart
  type="donut"
  variant="3d"
  allowVariantToggle
  title="Participação por Serviço"
  height={220}
  data={[
    { label: "API Gateway", value: 420, color: "indigo" },
    { label: "PostgreSQL HA", value: 315, color: "emerald" },
    { label: "Observability", value: 225, color: "amber" },
  ]}
/>`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Chart
                type="donut"
                variant="3d"
                allowVariantToggle
                title="Participação por Categoria (Donut 3D)"
                subtitle="Passe o mouse para destacar e explodir a fatia 3D"
                height={220}
                data={[
                  { label: "API Gateway & Rede", value: 420, color: "indigo" },
                  { label: "PostgreSQL & Storage", value: 315, color: "emerald" },
                  { label: "Observability & APM", value: 225, color: "amber" },
                  { label: "Licenças Enterprise", value: 145, color: "sky" },
                ]}
                centerLabel="R$ 1,10 mi"
                centerSublabel="Faturamento Total"
                valueFormatter={(v) => `R$ ${v}k`}
              />

              <Chart
                type="pie"
                allowVariantToggle
                title="Mix de Pagamento no Crediário & PDV"
                subtitle="Distribuição percentual dos pedidos aprovados"
                height={220}
                data={[
                  { label: "Crediário Próprio", value: 48, color: "indigo" },
                  { label: "Cartão de Crédito", value: 29, color: "sky" },
                  { label: "Pix à Vista", value: 16, color: "emerald" },
                  { label: "Boleto / Convênio", value: 7, color: "amber" },
                ]}
                valueFormatter={(v) => `${v}%`}
              />
            </div>
          </DemoCard>

          <DemoCard
            id="chart-advanced-forms"
            title="Barras Horizontais, Radial / Gauge, Radar & Funil Comercial (2D / 3D)"
            code={`import Chart from "@/components/Chart";

<Chart
  type="horizontal-bar"
  allowVariantToggle
  title="Ranking de Serviços Provisionados"
  height={240}
  data={[
    { label: "API Gateway Edge", value: 312, color: "indigo" },
    { label: "PostgreSQL HA 2TB", value: 268, color: "emerald" },
    { label: "Redis Cache Cluster", value: 224, color: "sky" },
  ]}
/>`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Chart
                type="horizontal-bar"
                allowVariantToggle
                title="Ranking de Serviços Mais Provisionados"
                subtitle="Instâncias ativas nos últimos 30 dias (SP + PR)"
                height={240}
                data={[
                  { label: "API Gateway Edge Node", value: 312, color: "indigo" },
                  { label: "PostgreSQL HA 2TB", value: 268, color: "emerald" },
                  { label: "Redis Cache Cluster", value: 224, color: "sky" },
                  { label: "Object Storage 20TB", value: 189, color: "amber" },
                  { label: "Observability APM", value: 164, color: "violet" },
                ]}
                series={[{ key: "value", label: "Unidades", color: "indigo" }]}
                valueFormatter={(v) => `${v} un.`}
              />

              <Chart
                type="radial"
                variant="3d"
                allowVariantToggle
                title="Atingimento de Metas Operacionais"
                subtitle="Anéis concêntricos 3D (escala 0–100%)"
                height={220}
                maxReference={100}
                data={[
                  { label: "SLA de Entrega (48h)", value: 94, color: "emerald" },
                  { label: "Meta de Vendas SP/PR", value: 86, color: "indigo" },
                  { label: "Montagem no Prazo", value: 79, color: "sky" },
                  { label: "NPS Pós-Venda", value: 91, color: "amber" },
                ]}
                centerLabel="88%"
                centerSublabel="Índice Geral"
                valueFormatter={(v) => `${v}%`}
              />

              <Chart
                type="radar"
                allowVariantToggle
                title="Comparativo de Performance: São Paulo vs. Curitiba"
                subtitle="Avaliação multidimensional das praças (0–100)"
                height={260}
                data={[
                  { label: "Conversão", pvh: 88, mao: 82 },
                  { label: "Ticket Médio", pvh: 84, mao: 93 },
                  { label: "Entrega", pvh: 92, mao: 78 },
                  { label: "Montagem", pvh: 90, mao: 86 },
                  { label: "NPS", pvh: 95, mao: 89 },
                  { label: "Estoque", pvh: 81, mao: 91 },
                ]}
                series={[
                  { key: "pvh", label: "São Paulo (SP)", color: "indigo" },
                  { key: "mao", label: "Curitiba (PR)", color: "emerald" },
                ]}
                valueFormatter={(v) => `${v} pts`}
              />

              <Chart
                type="funnel"
                variant="3d"
                allowVariantToggle
                title="Funil Comercial — Orçamento até Entrega (3D)"
                subtitle="Taxa de conversão entre etapas da jornada de compra"
                height={260}
                data={[
                  { label: "Orçamentos", value: 2450, color: "indigo" },
                  { label: "Análise Crédito", value: 1780, color: "sky" },
                  { label: "Pedidos Fechados", value: 1290, color: "emerald" },
                  { label: "Faturados", value: 1180, color: "amber" },
                  { label: "Entregues & Montados", value: 1120, color: "violet" },
                ]}
                valueFormatter={(v) => v.toLocaleString("pt-BR")}
              />
            </div>
          </DemoCard>

          <PropsTable
            rows={[
              [
                "type",
                "'bar' | 'horizontal-bar' | 'area' | 'line' | 'composed' | 'donut' | 'pie' | 'radial' | 'radar' | 'funnel'",
                "'bar'",
                "Formato visual do gráfico (10 tipos nativos)",
              ],
              [
                "variant",
                "'2d' | '3d'",
                "'2d'",
                "Alterna entre 2D vetorial 1:1 e 3D isométrico (iso-kit)",
              ],
              [
                "allowVariantToggle",
                "boolean",
                "false",
                "Exibe o seletor rápido 2D / 3D no cabeçalho do gráfico",
              ],
              [
                "barShape",
                "'prism' | 'cylinder'",
                "'prism'",
                "Geometria das colunas no modo 3D isométrico",
              ],
              [
                "curve",
                "'smooth' | 'linear' | 'step'",
                "'smooth'",
                "Interpolação monotônica de curvas em área, linha e composto",
              ],
              [
                "data",
                "ChartDataPoint[]",
                "—",
                "Vetor de objetos com 'label' e chaves numéricas",
              ],
              [
                "series",
                "ChartSeries[]",
                "auto",
                "Definição das séries (key, label, color, renderAs, dashed)",
              ],
              [
                "stacked",
                "boolean",
                "false",
                "Empilha barras em 'bar' e 'horizontal-bar' (2D e 3D)",
              ],
              [
                "showBench",
                "boolean",
                "true",
                "Exibe a bancada/base isométrica nos gráficos 3D",
              ],
              [
                "interactiveLegend",
                "boolean",
                "true",
                "Permite clicar na legenda para filtrar séries",
              ],
              [
                "valueFormatter",
                "(v: number) => string",
                "toLocaleString",
                "Formata os valores nos tooltips, legendas e rótulos",
              ],
            ]}
          />
        </section>
    ),
    "description-list": (
<section
          id="description-list"
          className="space-y-10 pb-10 sm:pb-14 scroll-mt-20"
        >
          <SectionHeader
            label="Metadados & Detalhes"
            title="DescriptionList"
            description="Lista estruturada de pares chave/valor (horizontal, grid ou empilhada) com suporte integrado a cópia rápida (copyValue), linhas zebradas e badges."
          />

          <DemoCard
            id="description-list-demo"
            title="Layouts Horizontal e Grid com Cópia Rápida"
            code={`import DescriptionList from "@/components/DescriptionList";

<DescriptionList
  layout="grid"
  columns={2}
  items={[
    { label: "Organização", value: "Acme Cloud Ltda." },
    { label: "Plano", value: "Enterprise Annual" },
    { label: "Workspace ID", value: "ws_9f28a41c", copyable: true },
    { label: "Região", value: "sa-east-1 (São Paulo)" },
  ]}
/>`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DescriptionList
                title="Detalhes do Cluster de Produção"
                subtitle="Região SA-East (São Paulo)"
                striped
                items={[
                  {
                    label: "Cluster ID",
                    value: "cls_prod_98a7f6b5",
                    copyValue: "cls_prod_98a7f6b5",
                  },
                  { label: "Versão do Runtime", value: "Node.js 22.4 LTS" },
                  {
                    label: "Status Operacional",
                    value: (
                      <Badge
                        variant="success"
                        size="xs"
                        label="Operacional (99,99%)"
                      />
                    ),
                  },
                  {
                    label: "Endpoint Primário",
                    value: "https://api.lopes-ui.dev",
                    copyValue: "https://api.lopes-ui.dev",
                  },
                ]}
              />

              <DescriptionList
                title="Resumo de Faturamento Corporativo"
                subtitle="Layout em Grade (layout='grid')"
                layout="grid"
                columns={2}
                items={[
                  {
                    label: "Razão Social",
                    value: "LOPES DISTRIBUIDORA Ltda.",
                  },
                  {
                    label: "Praças de Atuação",
                    value: "BRASIL",
                  },
                  {
                    label: "Segmento",
                    value: "Produtos, Eletrônicos, Periféricos & Eletro",
                  },
                  { label: "Próxima Auditoria", value: "01/01/2027" },
                ]}
              />
            </div>
          </DemoCard>

          <DemoCard
            id="description-list-table"
            title="Ficha Cadastral Bordeada — Ant Design Descriptions (layout='table')"
            code={`import DescriptionList from "@/components/DescriptionList";
import Badge from "@/components/Badge";

<DescriptionList
  title="Contrato #CTR-69042 — Cloud Enterprise"
  layout="table"
  columns={3}
  extra={<Badge variant="success" size="xs" label="Ativo" />}
  items={[
    { label: "Cliente", value: "Mariana Oliveira" },
    { label: "Telefone", value: "(11) 99245-1820", copyValue: "(11) 99245-1820" },
    { label: "Região", value: "sa-east-1 (São Paulo)" },
  ]}
/>`}
          >
            <DescriptionList
              title="Contrato #CTR-69042 — Provisionamento Cloud Enterprise"
              subtitle="Infraestrutura B2B de Alta Disponibilidade · Região São Paulo (SP)"
              layout="table"
              columns={3}
              extra={
                <Badge variant="success" size="xs" label="NF-e Autorizada" />
              }
              items={[
                { label: "Cliente", value: "Mariana Oliveira" },
                {
                  label: "WhatsApp",
                  value: "(11) 99245-1820",
                  copyValue: "(11) 99245-1820",
                },
                { label: "Região Origem", value: "SP-SA1-01 · São Paulo" },
                {
                  label: "Ambiente Principal",
                  value: "Produção Multi-AZ & Observability",
                },
                { label: "Nível de SLA", value: "99,99% (Ativo)" },
                { label: "Valor Total", value: "R$ 7.789,90" },
                {
                  label: "Recursos Provisionados",
                  value:
                    "1x API Gateway Edge Node (32 vCPU) + 1x Cluster PostgreSQL HA NVMe 2TB",
                  span: 3,
                },
              ]}
            />
          </DemoCard>
        </section>
    ),
    "json-viewer": (
<section
          id="json-viewer"
          className="space-y-10 pb-10 sm:pb-14 scroll-mt-20"
        >
          <SectionHeader
            label="Inspeção de Payloads"
            title="JsonViewer"
            description="Árvore interativa para inspeção de objetos JSON, logs de auditoria, webhooks e retornos fiscais com busca em tempo real, expansão por nível e cópia rápida de valor ou JSONPath."
          />

          <DemoCard
            id="json-viewer-demo"
            title="Payload de Pedido & Logística (Busca ao vivo + Copy Path)"
            code={`import JsonViewer from "@/components/JsonViewer";

const payload = {
  event: "deployment.completed",
  service: "api-gateway",
  version: "2.4.1",
  metrics: { latencyMs: 38, errorRate: 0.001 },
};

<JsonViewer data={payload} searchable defaultExpandDepth={2} />`}
          >
            <JsonViewer
              title="contrato_69042_sp.json"
              defaultExpandDepth={2}
              data={{
                pedido: "CTR-69042",
                empresa: "Lopes Cloud Systems",
                slogan: "Infraestrutura previsível para operações críticas",
                filial: {
                  codigo: "SP-SA1-01",
                  cidade: "São Paulo",
                  uf: "SP",
                  telefone: "(11) 3000 0000",
                },
                cliente: {
                  nome: "Mariana Oliveira",
                  contato: "(11) 9 1234 5678",
                  bairro: "Bela Vista",
                },
                itens: [
                  {
                    sku: "CLD-3091",
                    descricao: "API Gateway Edge Node 32 vCPU",
                    qtd: 1,
                    valorUnitario: 3490.0,
                    altaDisponibilidade: true,
                  },
                  {
                    sku: "CLD-8820",
                    descricao: "Cluster PostgreSQL HA NVMe 2TB",
                    qtd: 1,
                    valorUnitario: 4299.9,
                    regiao: "sa-east-1",
                  },
                ],
                pagamento: {
                  modalidade: "Faturamento Mensal B2B",
                  aprovado: true,
                  total: 7789.9,
                },
              }}
            />
          </DemoCard>
        </section>
    ),
    "barcode": (
<section
          id="barcode"
          className="space-y-10 pb-10 sm:pb-14 scroll-mt-20"
        >
          <SectionHeader
            label="Automação & Etiquetas"
            title="Barcode (Code-128B & Code-128C SVG)"
            description="Gerador vetorial puro de códigos de barras padrão ISO/IEC 15417 Code-128 (zero dependências externas), com compressão automática de pares numéricos Code-128C ideal para chaves de NF-e de 44 dígitos, DANFE e etiquetas de estoque."
          />

          <DemoCard
            id="barcode-demo"
            title="Chave de Acesso NF-e (44 dígitos Code-128C) & Etiqueta SKU de Produtos"
            code={`import Barcode from "@/components/Barcode";

<Barcode
  label="CHAVE DE ACESSO NF-e (DANFE)"
  sublabel="Filial São Paulo (SP) · Série 001"
  value="11261004821953000190550010000690421008492017"
  groupDigits={4}
  height={54}
  copyable
  printable
/>`}
          >
            <div className="flex flex-wrap items-start gap-6">
              <Barcode
                label="CHAVE DE ACESSO NF-e (DANFE)"
                sublabel="Filial São Paulo (SP) · Série 001"
                value="11261004821953000190550010000690421008492017"
                groupDigits={4}
                height={54}
                barWidth={1.65}
                copyable
                printable
              />

              <Barcode
                label="ETIQUETA DE ATIVO — DATACENTER"
                sublabel="Cluster PostgreSQL HA 16 vCPU · Curitiba (PR)"
                value="CLD-PR-DBX-69042"
                height={54}
                barWidth={1.7}
                copyable
                printable
              />
            </div>
          </DemoCard>
        </section>
    ),
    "expandable-data-card": (
      <section
        id="expandable-data-card"
        className="space-y-10 pb-10 sm:pb-14 scroll-mt-20"
      >
        <SectionHeader
          label="Cards Analíticos Mobile-First"
          title="ExpandableDataCard"
          description="Card analítico e operacional expansível desenhado para substituir tabelas largas em telas compactas, com métrica principal animada, barra de progresso, destaques inline e detalhes recolhíveis via MotionCollapse."
        />

        <DemoCard
          id="expandable-data-card-demo"
          title="Desempenho por Filial & Categoria — Produtos & Serviços (SP/PR)"
          code={`import ExpandableDataCard from "@/components/ExpandableDataCard";
import Badge from "@/components/Badge";

<ExpandableDataCard
  code="REG-SP01"
  tone="brand"
  title="Região São Paulo — Rede & API Gateway"
  primaryLabel="Faturamento"
  primaryValue={{ value: 482900.5, format: "currency" }}
  status={<Badge variant="success" size="xs" label="Acima da meta" />}
  progress={86.4}
  defaultExpanded
  details={[
    { label: "API Gateway", value: "R$ 198.400,00", mono: true },
    { label: "PostgreSQL HA", value: "R$ 154.200,50", mono: true },
  ]}
/>`}
        >
          <ExpandableDataCardShowcaseDemo />
        </DemoCard>

        <PropsTable
          rows={[
            ["code", "ReactNode", "—", "Selo de código ou ranking no topo esquerdo (ex.: FIL-RO01, #1)"],
            ["tone", "'default' | 'brand' | 'success' | 'warning' | 'danger' | 'info'", "'default'", "Tom visual aplicado ao selo e à barra de progresso"],
            ["primaryValue", "ReactNode | ExpandableDataAnimatedValue", "—", "Métrica principal à direita (aceita configuração de AnimatedNumber)"],
            ["progress", "number", "—", "Percentual (0–100) exibido como barra animada na GPU"],
            ["highlights", "ExpandableDataMetric[]", "—", "Métricas compactas sempre visíveis na face do card"],
            ["details", "ExpandableDataMetric[]", "—", "Pares chave/valor revelados suavemente ao expandir"],
            ["actions", "ReactNode", "—", "Botões de ação touch-friendly no rodapé do card"],
          ]}
        />
      </section>
    ),
    "kpi-carousel": (
      <section
        id="kpi-carousel"
        className="space-y-10 pb-10 sm:pb-14 scroll-mt-20"
      >
        <SectionHeader
          label="KPIs Responsivos"
          title="KpiCarousel"
          description="Grade de KPIs no desktop que se transforma automaticamente em carrossel horizontal com scroll-snap e indicadores animados (spring) no mobile, com suporte integrado a AnimatedNumber."
        />

        <DemoCard
          id="kpi-carousel-demo"
          title="Indicadores de Vendas por Praça (Troque o filtro para animar os valores)"
          code={`import KpiCarousel from "@/components/KpiCarousel";
import { TrendingUp, Server } from "lucide-react";

<KpiCarousel
  desktopColumns={4}
  mobileCardWidth="peek"
  items={[
    { id: "mrr", title: "MRR Consolidado", numericValue: 482900, numberFormat: "currency", trend: { value: 12.4, label: "vs mês ant." }, icon: TrendingUp, color: "emerald" },
    { id: "nodes", title: "Clusters Ativos", numericValue: 126, numberFormat: "integer", trend: { value: 7.4, label: "sa-east-1" }, icon: Server, color: "indigo" },
  ]}
/>`}
        >
          <KpiCarouselShowcaseDemo />
        </DemoCard>

        <PropsTable
          rows={[
            ["items", "KpiCarouselItem[]", "—", "Lista declarativa de cards KPI (suporta numericValue + numberFormat)"],
            ["desktopColumns", "2 | 3 | 4 | 5 | 6", "auto", "Número de colunas em telas >= md"],
            ["mobileCardWidth", "'peek' | 'compact' | 'half'", "'peek'", "Largura dos slides no mobile ('peek' revela o próximo card)"],
            ["showDots", "boolean", "true", "Exibe indicadores de paginação interativos no mobile"],
          ]}
        />
      </section>
    ),
    "touch-chart-card": (
      <section
        id="touch-chart-card"
        className="space-y-10 pb-10 sm:pb-14 scroll-mt-20"
      >
        <SectionHeader
          label="Gráficos Touch-Friendly"
          title="TouchChartCard"
          description="Moldura responsiva para gráficos com chips interativos de séries (mostrar/ocultar) e barra fixa de leitura (activeReadout) acima do gráfico para que o dedo nunca cubra os valores no mobile."
        />

        <DemoCard
          id="touch-chart-card-demo"
          title="Faturamento por Linha de Produto — São Paulo (SP) & Curitiba (PR)"
          code={`import TouchChartCard from "@/components/TouchChartCard";

<TouchChartCard
  title="Receita por Serviço Cloud"
  series={[
    { key: "gateway", label: "API Gateway", color: "#4f46e5" },
    { key: "postgres", label: "PostgreSQL HA", color: "#10b981" },
  ]}
  hiddenSeriesKeys={hiddenKeys}
  onToggleSeries={(key) => toggleSeries(key)}
  activeReadout={readout}
  onClearReadout={() => setReadout(null)}
>
  {/* Seu gráfico interativo aqui */}
</TouchChartCard>`}
        >
          <TouchChartCardShowcaseDemo />
        </DemoCard>

        <PropsTable
          rows={[
            ["series", "TouchChartSeries[]", "—", "Séries exibidas como chips interativos de filtro"],
            ["hiddenSeriesKeys", "ReadonlySet<string> | string[]", "—", "Chaves das séries atualmente ocultas"],
            ["onToggleSeries", "(key: string) => void", "—", "Callback ao clicar em um chip de série"],
            ["activeReadout", "TouchChartReadout | null", "—", "Barra fixa de inspeção exibida acima da área do gráfico"],
            ["onClearReadout", "() => void", "—", "Callback para limpar a inspeção ativa"],
            ["chartHeightClassName", "string", "'h-[230px] sm:h-[300px]'", "Altura responsiva do contêiner do gráfico"],
          ]}
        />
      </section>
    ),
  };
}


function TransferListDemo() {
  const [source, setSource] = React.useState<TransferListItem[]>([
    {
      id: "jpr",
      title: "users.read — Leitura de Usuários",
      subtitle: "Diretório global e perfis de acesso",
      tag: "CORE",
      tagTone: "success",
    },
    {
      id: "pvh",
      title: "billing.read — Consulta de Faturas",
      subtitle: "Relatórios financeiros e histórico",
      tag: "FIN",
      tagTone: "success",
    },
    {
      id: "mao1",
      title: "audit.export — Exportação de Logs",
      subtitle: "Trilhas de auditoria e segurança",
      tag: "SEC",
      tagTone: "info",
    },
  ]);
  const [target, setTarget] = React.useState<TransferListItem[]>([
    {
      id: "ari",
      title: "users.write — Gestão de Usuários",
      subtitle: "Criação, bloqueio e reset de credenciais",
      tag: "CORE",
      tagTone: "success",
    },
    {
      id: "caco",
      title: "webhooks.manage — Gestão de Webhooks",
      subtitle: "Configuração de endpoints e retentativas",
      tag: "API",
      tagTone: "success",
    },
    {
      id: "hta",
      title: "tokens.issue — Emissão de API Keys",
      subtitle: "Chaves de integração com escopo restrito",
      tag: "SEC",
      tagTone: "info",
    },
    {
      id: "itc",
      title: "clusters.deploy — Deploy em Produção",
      subtitle: "Publicação de releases e rollback",
      tag: "OPS",
      tagTone: "info",
    },
  ]);

  return (
    <TransferList
      sourceTitle="Escopos Atribuídos ao Papel"
      targetTitle="Escopos Disponíveis no Sistema"
      sourceItems={source}
      targetItems={target}
      height={340}
      onChange={(nextSource, nextTarget) => {
        setSource(nextSource);
        setTarget(nextTarget);
      }}
    />
  );
}

function ExpandableDataCardShowcaseDemo() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <ExpandableDataCard
        code="REG-SP01"
        tone="brand"
        title="Região São Paulo — Rede & API Gateway"
        subtitle="Av. Paulista · São Paulo (SP) · (11) 3214-8800"
        primaryLabel="Faturamento"
        primaryValue={{ value: 482900.5, format: "currency" }}
        status={<Badge variant="success" size="xs" label="Acima da meta" />}
        progress={86.4}
        progressLabel="86,4% meta"
        defaultExpanded
        highlights={[
          { label: "Ticket Médio", value: "R$ 2.840", mono: true },
          { label: "Contratos SP", value: "170 contas", tone: "success" },
        ]}
        details={[
          { label: "API Gateway & Rede", value: "R$ 198.400,00", mono: true, tone: "brand" },
          { label: "PostgreSQL & Dados", value: "R$ 154.200,50", mono: true },
          { label: "Observability & APM", value: "R$ 89.300,00", mono: true },
          { label: "Deploys Gerenciados", value: "42 clusters ativos", tone: "info" },
        ]}
        actions={
          <Button
            size="sm"
            variant="outline"
            onClick={() => toast.success("Relatório da Região São Paulo (SP) aberto!")}
          >
            Ver detalhamento
          </Button>
        }
      />

      <ExpandableDataCard
        code="REG-PR02"
        tone="success"
        title="Região Curitiba — Dados & Observabilidade"
        subtitle="Batel · Curitiba (PR) · (41) 3642-7100"
        primaryLabel="Faturamento"
        primaryValue={{ value: 394200.0, format: "currency" }}
        status={<Badge variant="info" size="xs" label="Em ritmo" />}
        progress={78.8}
        progressLabel="78,8% meta"
        highlights={[
          { label: "Ticket Médio", value: "R$ 3.120", mono: true },
          { label: "Contratos PR", value: "126 contas", tone: "info" },
        ]}
        details={[
          { label: "Object Storage S3", value: "R$ 146.800,00", mono: true },
          { label: "Kubernetes & Workers", value: "R$ 138.900,00", mono: true },
          { label: "Licenças Enterprise SSO", value: "R$ 108.500,00", mono: true },
          { label: "Tempo Médio Ativação", value: "15 min (automatizado)", tone: "success" },
        ]}
        actions={
          <Button
            size="sm"
            variant="outline"
            onClick={() => toast.success("Relatório da Filial Curitiba (PR) aberto!")}
          >
            Ver detalhamento
          </Button>
        }
      />
    </div>
  );
}

function KpiCarouselShowcaseDemo() {
  const [region, setRegion] = React.useState<"all" | "ro" | "am">("all");

  const dataByRegion: Record<"all" | "ro" | "am", KpiCarouselItem[]> = {
    all: [
      {
        id: "faturamento",
        title: "Faturamento Produtos & Serviços",
        numericValue: 877100.5,
        numberFormat: "currency",
        trend: { value: 14.2, label: "vs. mês anterior" },
        icon: DollarSign,
        color: "emerald",
        progress: 88,
        progressLabel: "88% da meta",
      },
      {
        id: "pedidos",
        title: "Pedidos Entregues",
        numericValue: 296,
        numberFormat: "integer",
        unit: "entregas",
        trend: { value: 9.6, label: "RO + AM" },
        icon: Truck,
        color: "indigo",
      },
      {
        id: "margem",
        title: "Margem Operacional",
        numericValue: 34.8,
        numberFormat: "percent",
        trend: { value: 2.1, label: "equipamentos e acessórios" },
        icon: TrendingUp,
        color: "blue",
      },
      {
        id: "montagens",
        title: "Montagens no Prazo",
        numericValue: 96.4,
        numberFormat: "percent",
        trend: { value: 1.8, label: "SLA 48h" },
        icon: Package,
        color: "amber",
      },
    ],
    ro: [
      {
        id: "faturamento",
        title: "Faturamento — São Paulo (11)",
        numericValue: 482900.5,
        numberFormat: "currency",
        trend: { value: 16.4, label: "São Paulo & Campinas" },
        icon: DollarSign,
        color: "emerald",
        progress: 92,
        progressLabel: "92% da meta",
      },
      {
        id: "pedidos",
        title: "Pedidos Entregues (SP)",
        numericValue: 170,
        numberFormat: "integer",
        unit: "entregas",
        trend: { value: 11.2, label: "frota própria" },
        icon: Truck,
        color: "indigo",
      },
      {
        id: "margem",
        title: "Margem Operacional (SP)",
        numericValue: 35.4,
        numberFormat: "percent",
        trend: { value: 2.6, label: "salas e dormitórios" },
        icon: TrendingUp,
        color: "blue",
      },
      {
        id: "montagens",
        title: "Montagens no Prazo (SP)",
        numericValue: 97.1,
        numberFormat: "percent",
        trend: { value: 2.0, label: "SLA 48h" },
        icon: Package,
        color: "amber",
      },
    ],
    am: [
      {
        id: "faturamento",
        title: "Faturamento — Paraná (41)",
        numericValue: 394200.0,
        numberFormat: "currency",
        trend: { value: 11.8, label: "Curitiba & Florianópolis" },
        icon: DollarSign,
        color: "emerald",
        progress: 83,
        progressLabel: "83% da meta",
      },
      {
        id: "pedidos",
        title: "Pedidos Entregues (PR)",
        numericValue: 126,
        numberFormat: "integer",
        unit: "entregas",
        trend: { value: 7.4, label: "CD Curitiba" },
        icon: Truck,
        color: "indigo",
      },
      {
        id: "margem",
        title: "Margem Operacional (PR)",
        numericValue: 34.0,
        numberFormat: "percent",
        trend: { value: 1.5, label: "linha branca" },
        icon: TrendingUp,
        color: "blue",
      },
      {
        id: "montagens",
        title: "Montagens no Prazo (PR)",
        numericValue: 95.5,
        numberFormat: "percent",
        trend: { value: 1.4, label: "SLA 48h" },
        icon: Package,
        color: "amber",
      },
    ],
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: "Consolidado RO + AM" },
            { id: "ro", label: "São Paulo (11)" },
            { id: "am", label: "Paraná (41)" },
          ] as const
        ).map((tab) => (
          <Button
            key={tab.id}
            size="sm"
            variant={region === tab.id ? "primary" : "outline"}
            onClick={() => setRegion(tab.id)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      <KpiCarousel
        items={dataByRegion[region]}
        desktopColumns={4}
        mobileCardWidth="peek"
        ariaLabel="Indicadores comerciais de Produtos e Serviços"
      />
    </div>
  );
}

const TOUCH_CHART_SERIES: TouchChartSeries[] = [
  { key: "gateway", label: "API Gateway & Rede", color: "#4f46e5" },
  { key: "postgres", label: "PostgreSQL & Dados", color: "#10b981" },
  { key: "observability", label: "Observability & APM", color: "#f59e0b" },
];

const TOUCH_CHART_DATA = [
  { label: "Jan", gateway: 142, postgres: 118, observability: 86 },
  { label: "Fev", gateway: 158, postgres: 132, observability: 94 },
  { label: "Mar", gateway: 174, postgres: 145, observability: 102 },
  { label: "Abr", gateway: 196, postgres: 162, observability: 115 },
];

function TouchChartCardShowcaseDemo() {
  const [hiddenKeys, setHiddenKeys] = React.useState<string[]>([]);
  const [inspectedMonth, setInspectedMonth] = React.useState<string | null>("Abr");

  const toggleSeries = (key: string) => {
    setHiddenKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const visibleSeries = TOUCH_CHART_SERIES.filter((s) => !hiddenKeys.includes(s.key));
  const inspectedRow = TOUCH_CHART_DATA.find((d) => d.label === inspectedMonth);

  const activeReadout: TouchChartReadout | null = inspectedRow
    ? {
        label: `Inspeção · ${inspectedRow.label} / 2026 (em R$ mil)`,
        items: visibleSeries.map((s) => ({
          key: s.key,
          label: s.label,
          color: s.color,
          value: `R$ ${inspectedRow[s.key as "gateway" | "postgres" | "observability"]}k`,
        })),
      }
    : null;

  return (
    <TouchChartCard
      title="Vendas por Departamento (R$ mil)"
      subtitle="Lojas São Paulo (SP) e Curitiba (PR) · Clique nos chips para filtrar séries"
      icon={<BarChart2 size={16} />}
      series={TOUCH_CHART_SERIES}
      hiddenSeriesKeys={hiddenKeys}
      onToggleSeries={toggleSeries}
      activeReadout={activeReadout}
      onClearReadout={() => setInspectedMonth(null)}
      showIdleHintOnMobile
      chartHeightClassName="h-[250px] sm:h-[280px]"
      headerExtra={
        <div className="flex items-center gap-1">
          {TOUCH_CHART_DATA.map((row) => (
            <Button
              key={row.label}
              size="sm"
              variant={inspectedMonth === row.label ? "primary" : "ghost"}
              onClick={() => setInspectedMonth(row.label)}
            >
              {row.label}
            </Button>
          ))}
        </div>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground">
          <span>Base consolidada: Soluções Corporativas & Operações</span>
          <span className="font-mono font-semibold text-foreground">
            SP (11) · PR (41)
          </span>
        </div>
      }
    >
      <Chart
        type="bar"
        bordered={false}
        height={220}
        data={TOUCH_CHART_DATA}
        series={visibleSeries.map((s) => ({
          key: s.key,
          label: s.label,
          color: s.key === "gateway" ? "indigo" : s.key === "postgres" ? "emerald" : "amber",
        }))}
        valueFormatter={(v) => `R$ ${v}k`}
      />
    </TouchChartCard>
  );
}
