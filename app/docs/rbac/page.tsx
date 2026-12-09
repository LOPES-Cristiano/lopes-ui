"use client";

import React from "react";
import CodeBlock from "@/components/CodeBlock";
import Alert from "@/components/Alert";
import Badge from "@/components/Badge";

const RBAC_EXPORTS = [
  {
    name: "AccessControlProvider",
    role: "Provider global",
    desc: "Mantém a lista de tarefas (tasks), flag isAdmin, mapa permissionsMap, cache opcional por userId e política fail-closed (defaultAllow = false).",
  },
  {
    name: "useAccessControl",
    role: "Hook",
    desc: "Expõe canAccess(id), hasTask(code), hasAnyTask(codes), hasAllTasks(codes), isAdmin, loading e refresh().",
  },
  {
    name: "AccessGuard",
    role: "Proteção de rota / bloco",
    desc: "Protege páginas ou seções inteiras com task, componentId, anyOf ou allOf. Exibe AccessDeniedState (403) por padrão quando negado.",
  },
  {
    name: "Can",
    role: "Renderização condicional",
    desc: "Wrapper declarativo leve para exibir ou omitir trechos de JSX conforme task ou componentId, com prop fallback opcional.",
  },
  {
    name: "AccessDeniedState",
    role: "Tela de acesso negado",
    desc: "Estado 403 padronizado com título, recurso bloqueado, botão de retorno (onBack) e link seguro para a página inicial (homeHref).",
  },
];

export default function RbacDocsPage() {
  return (
    <div className="space-y-12 pb-8">
      {/* 1. Arquitetura RBAC */}
      <section id="arquitetura-rbac" className="scroll-mt-20 space-y-4">
        <div className="flex items-center gap-2">
          <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
            Arquitetura de Controle de Acesso
          </h2>
          <Badge label="Fail-Closed" variant="primary" size="xs" />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          A <strong className="font-semibold text-foreground">Lopes UI</strong> incorpora controle de acesso baseado em
          permissões (RBAC) diretamente na camada de componentes. Quando o{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            AccessControlProvider
          </code>{" "}
          está montado, a política padrão é <strong className="font-semibold text-foreground">fail-closed</strong> (
          <code className="font-mono text-xs">defaultAllow={"{false}"}</code>): qualquer ação sem permissão explícita é
          bloqueada. Além disso, a hierarquia nativa entende que uma permissão cheia de módulo (ex.:{" "}
          <code className="font-mono text-xs">FINANCEIRO</code>) concede leitura (
          <code className="font-mono text-xs">FINANCEIRO.VIEW</code>), mas nunca o contrário.
        </p>

        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-muted/60 text-muted-foreground">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">API</th>
                <th className="px-3.5 py-2.5 font-semibold">Tipo</th>
                <th className="px-3.5 py-2.5 font-semibold">Responsabilidade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {RBAC_EXPORTS.map((item) => (
                <tr key={item.name} className="align-top">
                  <td className="px-3.5 py-2.5 font-mono font-medium text-foreground whitespace-nowrap">
                    {item.name}
                  </td>
                  <td className="px-3.5 py-2.5 text-muted-foreground whitespace-nowrap">{item.role}</td>
                  <td className="px-3.5 py-2.5 text-muted-foreground">{item.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Alert
          variant="warning"
          title="RBAC na interface complementa — não substitui — o backend"
          description="Use o RBAC da Lopes UI para oferecer feedback claro e esconder/desabilitar controles indisponíveis ao perfil atual. Toda operação mutável deve continuar validando permissões no servidor."
        />
      </section>

      {/* 2. Enforcement no Nível do Componente */}
      <section id="nivel-componente" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Enforcement por componentId &amp; hideIfDenied
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Botões, campos de formulário, ações de tabela e cartões interativos aceitam{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">componentId</code>{" "}
          e{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">hideIfDenied</code>
          . Com <code className="font-mono text-xs">hideIfDenied={"{false}"}</code> (padrão), o controle permanece
          visível porém desabilitado para preservar a descoberta da interface; com{" "}
          <code className="font-mono text-xs">hideIfDenied={"{true}"}</code>, ele é removido do DOM.
        </p>

        <CodeBlock
          filename="components/BillingToolbar.tsx"
          language="tsx"
          lineNumbers
          code={`"use client";

import { AccessGuard, Button, Can, TextField } from "lopes-ui";

export function BillingToolbar() {
  return (
    <div className="space-y-4">
      {/* Campo desabilitado automaticamente sem a permissão de edição */}
      <TextField
        label="Limite de Crédito"
        componentId="faturamento.limite.editar"
        hideIfDenied={false}
        defaultValue="50.000,00"
      />

      <div className="flex items-center gap-2">
        {/* Ocultado completamente caso o perfil não possa estornar */}
        <Button
          variant="destructive"
          componentId="faturamento.estornar"
          hideIfDenied
        >
          Estornar Cobrança
        </Button>

        {/* Renderização condicional declarativa com fallback */}
        <Can
          task={["FATURAMENTO.EXPORTAR", "AUDITORIA.READ"]}
          fallback={<span className="text-xs text-muted-foreground">Exportação restrita</span>}
        >
          <Button variant="outline">Exportar CSV</Button>
        </Can>
      </div>

      {/* Bloqueia uma seção inteira com tela 403 amigável */}
      <AccessGuard
        allOf={["FATURAMENTO.VIEW", "CONCILIACAO.READ"]}
        deniedProps={{
          resourceName: "Painel de Conciliação Bancária",
          homeHref: "/dashboard",
        }}
      >
        <section>Conteúdo sensível de conciliação...</section>
      </AccessGuard>
    </div>
  );
}`}
        />
      </section>

      {/* 3. Hidratação com Sessão /api/me ou JWT no Next.js */}
      <section id="hidratacao-nextjs" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Hidratando Permissões no Next.js App Router
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Em aplicações Next.js, leia a sessão autenticada (cookie HttpOnly ou claims do JWT) no Server Component do
          layout ou consulte <code className="font-mono text-xs">/api/me</code> e passe{" "}
          <code className="font-mono text-xs">initialTasks</code>,{" "}
          <code className="font-mono text-xs">initialIsAdmin</code> e{" "}
          <code className="font-mono text-xs">userId</code> para um wrapper cliente. Usar{" "}
          <code className="font-mono text-xs">onRefresh</code> permite revalidar permissões em tempo real sem recarregar
          a página.
        </p>

        <CodeBlock
          filename="app/providers.tsx"
          language="tsx"
          lineNumbers
          code={`"use client";

import type { ReactNode } from "react";
import { AccessControlProvider } from "lopes-ui";

interface SessionAccess {
  userId: string;
  isAdmin: boolean;
  tasks: string[];
}

const PERMISSIONS_MAP: Record<string, string | string[]> = {
  "faturamento.estornar": "FATURAMENTO.ESTORNO",
  "faturamento.limite.editar": ["FATURAMENTO.ADMIN", "CREDITO.WRITE"],
  "contratos.row.editar": "CONTRATOS.WRITE",
  "contratos.row.cancelar": "CONTRATOS.DELETE",
};

export function AppProviders({
  session,
  children,
}: {
  session: SessionAccess;
  children: ReactNode;
}) {
  return (
    <AccessControlProvider
      userId={session.userId}
      initialTasks={session.tasks}
      initialIsAdmin={session.isAdmin}
      cacheKey="app_rbac_cache"
      permissionsMap={PERMISSIONS_MAP}
      defaultAllow={false}
      onRefresh={async () => {
        const res = await fetch("/api/me", { credentials: "include" });
        if (!res.ok) return;
        const data = (await res.json()) as SessionAccess;
        return { tasks: data.tasks, isAdmin: data.isAdmin };
      }}
    >
      {children}
    </AccessControlProvider>
  );
}`}
        />
      </section>

      {/* 4. Protegendo DataTable, Button, Drawer e SmartObject */}
      <section id="protegendo-componentes" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Protegendo DataTable, Button, Drawer e SmartObject
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Componentes compostos da Lopes UI propagam o{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">componentId</code>{" "}
          automaticamente para cada ação interna. Em{" "}
          <code className="font-mono text-xs">DataTable</code>, cada item de{" "}
          <code className="font-mono text-xs">rowActions</code> pode declarar sua própria chave; em{" "}
          <code className="font-mono text-xs">SmartObject</code>, cada botão de ação recebe seu{" "}
          <code className="font-mono text-xs">componentId</code> individual.
        </p>

        <CodeBlock
          filename="components/ContractsWorkspace.tsx"
          language="tsx"
          lineNumbers
          code={`"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button, DataTable, Drawer, SmartObject, toast } from "lopes-ui";

interface ContractRow {
  id: string;
  code: string;
  customer: string;
  amount: number;
}

export function ContractsWorkspace({ rows }: { rows: ContractRow[] }) {
  const [selected, setSelected] = useState<ContractRow | null>(null);

  return (
    <div className="space-y-6">
      <DataTable
        data={rows}
        columns={[
          { key: "code", header: "Contrato", sortable: true },
          { key: "customer", header: "Conta" },
        ]}
        rowActions={[
          {
            label: "Editar",
            icon: Pencil,
            componentId: "contratos.row.editar",
            onClick: (row) => setSelected(row),
          },
          {
            label: "Cancelar",
            icon: Trash2,
            danger: true,
            componentId: "contratos.row.cancelar",
            confirm: {
              title: "Cancelar contrato?",
              description: "A cobrança recorrente será interrompida imediatamente.",
            },
            onClick: (row) => toast.info(\`Contrato \${row.code} cancelado.\`),
          },
        ]}
      />

      <SmartObject
        kind="DOCUMENTO"
        code="CTR-2026-018"
        title="Renovação Anual Enterprise"
        status="analyzing"
        actions={[
          {
            id: "approve",
            label: "Aprovar Renovação",
            variant: "primary",
            componentId: "contratos.aprovar",
            onClick: () => toast.success("Renovação aprovada."),
          },
        ]}
      />

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? \`Editar \${selected.code}\` : "Editar Contrato"}
        componentId="contratos.drawer.editar"
        footer={({ requestClose }) => (
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={requestClose}>
              Fechar
            </Button>
            <Button
              variant="primary"
              componentId="contratos.row.editar"
              onClick={() => {
                toast.success("Alterações salvas.");
                requestClose();
              }}
            >
              Salvar
            </Button>
          </div>
        )}
      >
        <p className="text-sm text-muted-foreground">
          Formulário de edição do contrato selecionado.
        </p>
      </Drawer>
    </div>
  );
}`}
        />
      </section>
    </div>
  );
}
