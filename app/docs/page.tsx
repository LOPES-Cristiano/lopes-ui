"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  FileText,
  Layers,
  Palette,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Terminal,
} from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import Alert from "@/components/Alert";
import Badge from "@/components/Badge";
import { SORTED_REGISTRY } from "@/app/components/registry";

const SUBPATHS = [
  {
    pkg: "lopes-ui",
    desc: "Componentes principais (formulários, ações, exibição, DataTable, navegação, overlays, RBAC e toasts).",
    deps: "lucide-react, motion, @radix-ui/*",
  },
  {
    pkg: "lopes-ui/styles.css",
    desc: "Folha de design tokens semânticos (claro/escuro), raios, sombras e utilitários para Tailwind CSS v4.",
    deps: "Tailwind CSS v4",
  },
  {
    pkg: "lopes-ui/primitives",
    desc: "Camada base headless/CVA sobre Radix UI para compor novos componentes com controle total do DOM.",
    deps: "@radix-ui/*, class-variance-authority",
  },
  {
    pkg: "lopes-ui/rich-text",
    desc: "RichTextEditor, RichTextField e toolbar modular baseados em Tiptap v3.",
    deps: "@tiptap/react, @tiptap/starter-kit",
  },
  {
    pkg: "lopes-ui/spreadsheet",
    desc: "Planilha analítica virtualizada com edição inline, filtros por operadores, agregação e exportação CSV.",
    deps: "@tanstack/react-table, @tanstack/react-virtual",
  },
  {
    pkg: "lopes-ui/code-block",
    desc: "Bloco de código com realce de sintaxe e botão copiar isolado para bundles leves.",
    deps: "Opcional (zero peso no core)",
  },
  {
    pkg: "lopes-ui/isometric",
    desc: "Motor vetorial isométrico 3D zero-dependência com materiais semânticos e interação direta.",
    deps: "Nenhuma dependência externa",
  },
  {
    pkg: "lopes-ui/hooks",
    desc: "Hooks utilitários (useAccessControl, mídia/viewport, atalhos de teclado e estado persistente).",
    deps: "React 19",
  },
  {
    pkg: "lopes-ui/utils",
    desc: "Helpers puros (cn, formatação de moeda/CNPJ/CPF, sanitização e utilitários de data).",
    deps: "clsx, tailwind-merge",
  },
];

export default function DocsPage() {
  return (
    <div className="space-y-12 pb-8">
      {/* 1. Visão Geral */}
      <section id="visao-geral" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Visão Geral &amp; Requisitos
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          A <strong className="font-semibold text-foreground">Lopes UI</strong> é uma biblioteca corporativa com{" "}
          <strong className="font-semibold text-foreground">{SORTED_REGISTRY.length} componentes</strong> acessíveis
          (WAI-ARIA), tipados em TypeScript estrito e estilizados com tokens semânticos em{" "}
          <strong className="font-semibold text-foreground">Tailwind CSS v4</strong>. Ela foi projetada para aplicações
          Next.js App Router com suporte nativo a temas claro/escuro, controle de acesso RBAC integrado nos próprios
          componentes e subpaths otimizados para tree-shaking.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {[
            { label: "React", value: "19+" },
            { label: "Next.js", value: "15 / 16 (App Router)" },
            { label: "Tailwind CSS", value: "v4" },
            { label: "TypeScript", value: "5.x Strict" },
          ].map((req) => (
            <div
              key={req.label}
              className="rounded-lg border border-border bg-surface px-3.5 py-2.5"
            >
              <span className="block text-[11px] font-medium text-muted-foreground">{req.label}</span>
              <span className="mt-0.5 block text-sm font-semibold text-foreground">{req.value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Instalação & CLI */}
      <section id="instalacao" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Instalação &amp; CLI
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Instale o pacote diretamente do repositório e execute o assistente <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">npx lopes-ui init</code> para configurar automaticamente o CSS de tokens, a diretiva <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">@source</code> do Tailwind v4 e validar as peer dependencies do projeto.
        </p>

        <CodeBlock
          filename="Terminal"
          language="bash"
          code={`# 1. Instalar a biblioteca
npm install github:LOPES-Cristiano/lopes-ui

# 2. Inicializar estilos e configuração no projeto
npx lopes-ui init`}
        />

        <Alert
          variant="info"
          title="Compatibilidade com React Server Components (RSC)"
          description="Os bundles compilados em dist/ já incluem a diretiva 'use client' automaticamente nos módulos interativos. Você pode importar componentes diretamente em páginas do Next.js App Router sem criar wrappers manuais."
        />
      </section>

      {/* 3. Configuração de CSS & Temas */}
      <section id="estilos-e-temas" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Estilos, Tailwind v4 &amp; Temas
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          No seu arquivo <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">app/globals.css</code>, importe o Tailwind v4, a folha de tokens da biblioteca e registre o diretório <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">dist</code> com <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">@source</code> para que todas as classes utilitárias dos componentes sejam geradas.
        </p>

        <CodeBlock
          filename="app/globals.css"
          language="css"
          lineNumbers
          code={`@import "tailwindcss";
@import "lopes-ui/styles.css";
@source "../node_modules/lopes-ui/dist";

/* Opcional: personalize a cor de marca e os raios da sua aplicação */
:root {
  --brand: #4f46e5;
  --brand-hover: #4338ca;
  --radius-control: 0.5rem;
  --radius-card: 0.75rem;
}

.dark {
  --brand: #6366f1;
  --brand-hover: #818cf8;
}`}
        />

        <p className="text-sm leading-relaxed text-muted-foreground">
          Para alternar entre modo claro e escuro, adicione a classe <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">dark</code> no elemento <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">&lt;html&gt;</code> ou utilize o componente pronto <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">&lt;ThemeToggle /&gt;</code>. Todos os tokens semânticos (<code className="font-mono text-xs">bg-surface</code>, <code className="font-mono text-xs">text-foreground</code>, <code className="font-mono text-xs">border-border</code>) respondem instantaneamente.
        </p>
      </section>

      {/* 4. Providers no Root Layout */}
      <section id="layout-providers" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Configuração do Root Layout
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Adicione o <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">&lt;Toaster /&gt;</code> (para notificações globais via <code className="font-mono text-xs">toast</code>) e o <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">&lt;AccessControlProvider /&gt;</code> (caso utilize RBAC nativo) no seu layout raiz:
        </p>

        <CodeBlock
          filename="app/layout.tsx"
          language="tsx"
          lineNumbers
          code={`import type { ReactNode } from "react";
import { AccessControlProvider, Toaster } from "lopes-ui";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="bg-background text-foreground antialiased">
        <AccessControlProvider
          initialTasks={["pedidos.read", "pedidos.write"]}
          defaultAllow={false}
        >
          {children}
          <Toaster position="top-right" variant="animated" />
        </AccessControlProvider>
      </body>
    </html>
  );
}`}
        />
      </section>

      {/* 5. Subpaths & Tree-Shaking */}
      <section id="subpaths" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Subpaths &amp; Tree-Shaking
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Dependências opcionais pesadas (Tiptap, TanStack Table/Virtual, cenas isométricas) ficam isoladas em entrypoints dedicados. Assim, aplicações que só usam formulários e botões não carregam nenhum byte extra.
        </p>

        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-muted/60 text-muted-foreground">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Entrypoint</th>
                <th className="px-3.5 py-2.5 font-semibold">Conteúdo</th>
                <th className="px-3.5 py-2.5 font-semibold">Dependências</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SUBPATHS.map((item) => (
                <tr key={item.pkg} className="align-top">
                  <td className="px-3.5 py-2.5 font-mono font-medium text-foreground whitespace-nowrap">
                    {item.pkg}
                  </td>
                  <td className="px-3.5 py-2.5 text-muted-foreground">{item.desc}</td>
                  <td className="px-3.5 py-2.5 font-mono text-[11px] text-muted-foreground whitespace-nowrap">
                    {item.deps}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6. Controle de Acesso RBAC */}
      <section id="rbac" className="scroll-mt-20 space-y-4">
        <div className="flex items-center gap-2">
          <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
            Controle de Acesso (RBAC) Nativo
          </h2>
          <Badge label="Integrado" variant="primary" size="xs" />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Os componentes interativos da Lopes UI aceitam <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">componentId</code> e <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">hideIfDenied</code>. Quando o usuário autenticado não possui a permissão declarada no <code className="font-mono text-xs">AccessControlProvider</code>, o botão, campo ou ação é automaticamente desabilitado ou ocultado — sem espalhar condicionais manuais pela UI.
        </p>

        <CodeBlock
          filename="components/OrderActions.tsx"
          language="tsx"
          lineNumbers
          code={`"use client";

import { AccessGuard, Button, toast } from "lopes-ui";

export function OrderActions({ orderId }: { orderId: string }) {
  return (
    <div className="flex items-center gap-2">
      {/* Fica desabilitado automaticamente se o usuário não tiver "pedidos.aprovar" */}
      <Button
        componentId="pedidos.aprovar"
        hideIfDenied={false}
        variant="primary"
        onClick={() => toast.success(\`Pedido \${orderId} aprovado!\`)}
      >
        Aprovar Pedido
      </Button>

      {/* Oculta o bloco inteiro caso falte a permissão */}
      <AccessGuard componentId="pedidos.cancelar">
        <Button
          variant="destructive"
          confirm={{
            title: "Cancelar pedido?",
            description: "Esta ação não pode ser desfeita.",
          }}
          onClick={() => toast.info("Pedido cancelado.")}
        >
          Cancelar
        </Button>
      </AccessGuard>
    </div>
  );
}`}
        />
      </section>

      {/* 7. Exemplo Completo: Formulário + Toast */}
      <section id="primeiro-componente" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Primeiro Componente na Prática
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Todos os campos de formulário (<code className="font-mono text-xs">TextField</code>, <code className="font-mono text-xs">SelectField</code>, <code className="font-mono text-xs">DatePickerField</code>, <code className="font-mono text-xs">CurrencyField</code>) compartilham a mesma API de <code className="font-mono text-xs">label</code>, <code className="font-mono text-xs">error</code>, <code className="font-mono text-xs">helpText</code> e <code className="font-mono text-xs">required</code>:
        </p>

        <CodeBlock
          filename="app/clientes/novo/page.tsx"
          language="tsx"
          lineNumbers
          code={`"use client";

import { useState } from "react";
import { Button, SelectField, TextField, toast } from "lopes-ui";

export default function NovoClientePage() {
  const [nome, setNome] = useState("");
  const [plano, setPlano] = useState<string | number>("enterprise");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await toast.promise(
      new Promise((resolve) => setTimeout(resolve, 600)),
      {
        loading: "Salvando cliente...",
        success: \`Cliente \${nome || "corporativo"} cadastrado!\`,
        error: "Não foi possível salvar.",
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <TextField
        label="Razão Social"
        placeholder="Ex: TechNova Cloud S.A."
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        required
      />
      <SelectField
        label="Plano"
        value={plano}
        onChange={(v) => v != null && setPlano(v)}
        options={[
          { value: "starter", label: "Starter" },
          { value: "business", label: "Business Pro" },
          { value: "enterprise", label: "Enterprise Anual" },
        ]}
      />
      <Button type="submit" variant="primary">
        Cadastrar Cliente
      </Button>
    </form>
  );
}`}
        />
      </section>

      {/* 8. Próximos Passos */}
      <section id="proximos-passos" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Próximos Passos
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {
              title: "Temas & Customização",
              desc: "Tokens semânticos, tema de marca em globals.css e Dark Mode sem FOUC.",
              href: "/docs/theming",
              icon: Palette,
            },
            {
              title: "Controle de Acesso (RBAC)",
              desc: "AccessGuard, Can, componentId/hideIfDenied e hidratação via /api/me.",
              href: "/docs/rbac",
              icon: ShieldCheck,
            },
            {
              title: "Formulários & Validação",
              desc: "API unificada de campos, react-hook-form + Zod e padrão Drawer form.",
              href: "/docs/forms",
              icon: FileText,
            },
            {
              title: "CLI (npx lopes-ui)",
              desc: "Setup automático com init, diagnóstico doctor e troubleshooting v4/RSC.",
              href: "/docs/cli",
              icon: Terminal,
            },
            {
              title: "Playground Interativo",
              desc: "Teste props ao vivo nos componentes principais e copie o código TSX gerado.",
              href: "/docs/playground",
              icon: SlidersHorizontal,
            },
            {
              title: "Design Tokens",
              desc: "Explore a paleta semântica claro/escuro, sombras e raios.",
              href: "/showcase/tokens",
              icon: Sparkles,
            },
            {
              title: `Catálogo A–Z (${SORTED_REGISTRY.length})`,
              desc: "Todos os componentes com demonstração ao vivo e tabela de props.",
              href: "/components",
              icon: Layers,
            },
            {
              title: "Templates Prontos",
              desc: "Cinco telas completas (Dashboard, CRM, Helpdesk, RBAC e B2B).",
              href: "/templates",
              icon: BookOpen,
            },
            {
              title: "UI Builder Visual",
              desc: "Monte interfaces arrastando componentes e exporte TSX limpo.",
              href: "/ui-builder",
              icon: Terminal,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group flex items-start gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-hover"
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface-muted text-foreground">
                  <Icon size={15} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">{card.title}</span>
                    <ArrowRight
                      size={14}
                      className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                    />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{card.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
