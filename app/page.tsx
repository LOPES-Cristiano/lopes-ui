"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Terminal } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import Chart from "@/components/Chart";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import Switch from "@/components/form/Switch";
import TextField from "@/components/form/TextField";
import { DOCS_PAGES } from "@/app/_components/docs-config";
import { SORTED_REGISTRY } from "@/app/components/registry";
import { cn } from "@/utils/cn";

const INSTALL_CODE = `npm install github:LOPES-Cristiano/lopes-ui`;
const INIT_CODE = `npx lopes-ui init

# Para usar o RichTextEditor (Tiptap):
npx lopes-ui init --tiptap

# Diagnosticar peer dependencies, Tailwind CSS v4 e RSC:
npx lopes-ui doctor`;
const USAGE_CODE = `import { Button, Chart, DataTable, toast, Toaster } from "lopes-ui";

export default function MyPage() {
  return (
    <>
      <Toaster position="top-right" />
      <Button variant="primary" onClick={() => toast.success("Salvo com sucesso!")}>
        Salvar alterações
      </Button>
    </>
  );
}`;

const PREVIEW_TABS = [
  { id: "overview", label: "Visão Geral" },
  { id: "forms", label: "Formulários" },
  { id: "rbac", label: "RBAC & Segurança" },
] as const;

type PreviewTabId = (typeof PREVIEW_TABS)[number]["id"];

function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label="Copiar comando de instalação"
      className="inline-flex h-10 sm:h-9 w-full sm:w-auto max-w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-muted/40 px-3 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
    >
      <Terminal className="size-3.5 shrink-0" aria-hidden="true" />
      <span className="truncate">{command}</span>
      {copied ? (
        <Check className="size-3.5 shrink-0 text-success" aria-hidden="true" />
      ) : (
        <Copy className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
      )}
    </button>
  );
}

export default function Home() {
  const [previewTab, setPreviewTab] = useState<PreviewTabId>("overview");
  const [rbacEnabled, setRbacEnabled] = useState(true);
  const [auditLogs, setAuditLogs] = useState(true);

  return (
    <main className="flex-1 min-w-0 bg-background">
      {/* Hero */}
      <section className="mx-auto max-w-5xl px-4 pb-10 pt-10 text-center sm:px-8 sm:pt-24 sm:pb-16">
        <Link
          href="/showcase/animations"
          className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 sm:mb-6 sm:px-3.5 sm:py-1"
        >
          <span className="size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
          <span className="truncate">Lopes UI v1.5 — {SORTED_REGISTRY.length} componentes & Animated</span>
          <ArrowRight className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Link>

        <h1 className="mx-auto max-w-3xl text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
          A base para seus produtos em React e Next.js
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty sm:mt-5 sm:text-lg">
          Componentes acessíveis, tipados e prontos para produção com Tailwind CSS v4, Radix UI,
          controle de acesso RBAC nativo e tokens claro/escuro consistentes.
        </p>

        <div className="mt-7 flex flex-col items-stretch justify-center gap-2.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <Link
            href="/docs"
            className="inline-flex h-10 sm:h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-[var(--shadow-control)] transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            Documentação
          </Link>
          <Link
            href="/components"
            className="inline-flex h-10 sm:h-9 items-center justify-center rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground shadow-2xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            Explorar Componentes
          </Link>
          <Link
            href="/docs/playground"
            className="inline-flex h-10 sm:h-9 items-center justify-center rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground shadow-2xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            Playground Interativo
          </Link>
          <CopyCommand command="npx lopes-ui init" />
        </div>
      </section>

      {/* Live Preview Window (shadcn-style) */}
      <section className="mx-auto max-w-[90rem] px-4 pb-12 sm:px-8 sm:pb-16">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex w-full items-center gap-1 overflow-x-auto rounded-lg border border-border bg-muted/40 p-1 sm:w-auto">
            {PREVIEW_TABS.map((tab) => {
              const active = previewTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPreviewTab(tab.id)}
                  className={cn(
                    "min-h-9 flex-1 whitespace-nowrap cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 sm:min-h-0 sm:flex-initial sm:py-1",
                    active
                      ? "bg-background text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/docs/playground"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <span>Playground Interativo</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/ui-builder"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <span>Abrir no UI Builder</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-background shadow-[var(--shadow-card)]">
          {previewTab === "overview" && (
            <div className="grid grid-cols-1 divide-y divide-border lg:grid-cols-3 lg:divide-x lg:divide-y-0">
              <div className="min-w-0 p-4 sm:p-6 lg:col-span-2">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Receita consolidada</p>
                    <p className="mt-0.5 text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                      R$ 740.000
                    </p>
                  </div>
                  <Badge label="+18,4% este mês" variant="success" size="sm" />
                </div>
                <Chart
                  type="area"
                  height={200}
                  bordered={false}
                  showLegend={false}
                  data={[
                    { label: "Jan", valor: 320 },
                    { label: "Fev", valor: 410 },
                    { label: "Mar", valor: 390 },
                    { label: "Abr", valor: 520 },
                    { label: "Mai", valor: 610 },
                    { label: "Jun", valor: 740 },
                  ]}
                  series={[{ key: "valor", label: "Receita", color: "indigo" }]}
                  valueFormatter={(v) => `R$ ${v}k`}
                />
              </div>

              <div className="flex min-w-0 flex-col justify-between gap-6 p-4 sm:p-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Controles do Sistema</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Configurações rápidas com componentes de formulário.
                    </p>
                  </div>

                  <div className="space-y-3 rounded-lg border border-border p-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-foreground">RBAC Automático</p>
                        <p className="text-[11px] text-muted-foreground">Ocultar ações sem permissão</p>
                      </div>
                      <Switch checked={rbacEnabled} onChange={setRbacEnabled} aria-label="RBAC Automático" />
                    </div>
                    <div className="border-t border-border pt-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-foreground">Auditoria em tempo real</p>
                        <p className="text-[11px] text-muted-foreground">Registrar eventos críticos</p>
                      </div>
                      <Switch checked={auditLogs} onChange={setAuditLogs} aria-label="Auditoria em tempo real" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
                  <span className="font-mono text-[11px] text-muted-foreground">v1.5.0</span>
                  <div className="flex items-center gap-2">
                    <Link
                      href="/showcase/data"
                      className="inline-flex h-8 items-center rounded-md border border-border px-2.5 text-xs font-medium text-foreground hover:bg-muted"
                    >
                      Ver Dados & Gráficos
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {previewTab === "forms" && (
            <div className="grid grid-cols-1 gap-5 p-4 sm:gap-6 sm:p-6 md:grid-cols-2">
              <div className="min-w-0 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Cadastro de Unidade</h3>
                  <p className="text-xs text-muted-foreground">
                    Validação, máscaras brasileiras e estados acessíveis prontos para uso.
                  </p>
                </div>
                <TextField label="Nome da filial" defaultValue="Unidade Centro — São Paulo (SP)" />
                <TextField label="Telefone comercial" defaultValue="(11) 3214-8800" />
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Button variant="primary" size="sm">
                    Salvar unidade
                  </Button>
                  <Link
                    href="/showcase/forms"
                    className="inline-flex h-8 items-center rounded-md px-3 text-xs font-medium text-muted-foreground hover:text-foreground"
                  >
                    Ver todos os campos →
                  </Link>
                </div>
              </div>
              <div className="min-w-0 rounded-lg border border-border bg-muted/30 p-3 sm:p-4">
                <CodeBlock
                  filename="UnidadeForm.tsx"
                  language="tsx"
                  code={`<TextField\n  label="Nome da filial"\n  defaultValue="Unidade Centro — São Paulo (SP)"\n/>\n<TextField\n  label="Telefone comercial"\n  defaultValue="(11) 3214-8800"\n/>`}
                />
              </div>
            </div>
          )}

          {previewTab === "rbac" && (
            <div className="grid grid-cols-1 gap-5 p-4 sm:gap-6 sm:p-6 md:grid-cols-2">
              <div className="min-w-0 space-y-3">
                <Badge label="AccessControlProvider" variant="info" size="xs" />
                <h3 className="text-base font-semibold text-foreground">
                  Controle de acesso nativo via <code className="font-mono text-sm">componentId</code>
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Passe <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground">componentId</code>{" "}
                  diretamente em botões, abas, campos ou modais para ocultar ou desabilitar ações sem lógica repetida nas telas.
                </p>
                <div className="pt-1">
                  <Link
                    href="/showcase/enterprise"
                    className="inline-flex h-9 sm:h-8 items-center gap-1.5 rounded-md border border-border px-3 text-xs font-medium text-foreground hover:bg-muted"
                  >
                    Explorar Padrões Corporativos
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
              <div className="min-w-0 rounded-lg border border-border bg-muted/30 p-3 sm:p-4">
                <CodeBlock
                  filename="ExportButton.tsx"
                  language="tsx"
                  code={`<Button componentId="erp.vendas.exportar">\n  Exportar relatório\n</Button>`}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Documentation Index Grid */}
      <section className="border-t border-border bg-muted/20 py-16">
        <div className="mx-auto max-w-[90rem] px-4 sm:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Documentação por Categoria
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Navegue por fundações, categorias de componentes e laboratórios interativos.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/docs"
                className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Guias & Documentação
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/components"
                className="inline-flex items-center gap-1 text-sm font-medium text-foreground hover:underline"
              >
                Índice completo A–Z ({SORTED_REGISTRY.length})
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {DOCS_PAGES.map((doc) => (
              <Link
                key={doc.href}
                href={doc.href}
                className="group flex flex-col justify-between gap-2 rounded-[var(--radius-card)] border border-border bg-background p-5 transition-colors hover:border-foreground/25 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-foreground">{doc.title}</h3>
                    {doc.label && (
                      <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-medium text-brand">
                        {doc.label}
                      </span>
                    )}
                  </div>
                  {doc.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {doc.description}
                    </p>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 pt-2 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                  Abrir
                  <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Installation */}
      <section id="instalacao" className="mx-auto max-w-4xl scroll-mt-20 px-4 py-16 sm:px-8 sm:py-20">
        <div className="mb-10">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Instalação
          </h2>
          <p className="mt-2 text-base text-muted-foreground">
            Instale via GitHub, execute o comando <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">init</code> para configurar Tailwind CSS v4 e peer dependencies, e comece a importar.
          </p>
        </div>

        <div className="space-y-8 border-l border-border pl-5 sm:pl-6">
          <div className="relative min-w-0 space-y-2">
            <span className="absolute -left-[29px] sm:-left-[33px] top-0 flex size-4 items-center justify-center rounded-full border border-border bg-background text-[10px] font-semibold text-foreground">
              1
            </span>
            <h3 className="text-sm font-semibold text-foreground">Instale o pacote</h3>
            <CodeBlock filename="terminal" language="bash" code={INSTALL_CODE} />
          </div>

          <div className="relative min-w-0 space-y-2">
            <span className="absolute -left-[29px] sm:-left-[33px] top-0 flex size-4 items-center justify-center rounded-full border border-border bg-background text-[10px] font-semibold text-foreground">
              2
            </span>
            <h3 className="text-sm font-semibold text-foreground">Configure e valide com a CLI</h3>
            <p className="text-xs text-muted-foreground">
              Adiciona o <code className="rounded bg-muted px-1 font-mono text-foreground">@source</code> no{" "}
              <code className="rounded bg-muted px-1 font-mono text-foreground">globals.css</code>, instala dependências faltantes e verifica o ambiente com{" "}
              <Link
                href="/docs/cli"
                className="font-mono text-foreground underline underline-offset-4 transition-colors hover:text-brand"
              >
                npx lopes-ui doctor
              </Link>
              .
            </p>
            <CodeBlock filename="terminal" language="bash" code={INIT_CODE} />
          </div>

          <div className="relative min-w-0 space-y-2">
            <span className="absolute -left-[29px] sm:-left-[33px] top-0 flex size-4 items-center justify-center rounded-full border border-border bg-background text-[10px] font-semibold text-foreground">
              3
            </span>
            <h3 className="text-sm font-semibold text-foreground">Importe e use</h3>
            <CodeBlock filename="MyPage.tsx" language="tsx" code={USAGE_CODE} />
          </div>
        </div>
      </section>
    </main>
  );
}
