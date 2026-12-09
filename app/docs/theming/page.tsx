"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Palette, Sparkles } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import Alert from "@/components/Alert";
import Badge from "@/components/Badge";

const SEMANTIC_TOKENS = [
  {
    token: "--background",
    light: "#ffffff",
    dark: "#1e1e1e",
    usage: "Fundo principal da página (bg-background).",
  },
  {
    token: "--surface",
    light: "#ffffff",
    dark: "#252526",
    usage: "Superfície de cards, tabelas, painéis e inputs (bg-surface).",
  },
  {
    token: "--foreground",
    light: "#09090b",
    dark: "#d4d4d4",
    usage: "Cor primária de texto e ícones (text-foreground).",
  },
  {
    token: "--brand",
    light: "#4f46e5",
    dark: "#6366f1",
    usage: "Cor de destaque de marca, focos ativos e badges de ênfase (bg-brand / text-brand).",
  },
  {
    token: "--danger",
    light: "#dc2626",
    dark: "#f87171",
    usage: "Erros de validação, ações destrutivas e alertas críticos (bg-danger / text-danger).",
  },
  {
    token: "--success",
    light: "#047857",
    dark: "#34d399",
    usage: "Confirmações, status aprovados e métricas positivas (bg-success / text-success).",
  },
  {
    token: "--warning",
    light: "#b45309",
    dark: "#fbbf24",
    usage: "Avisos preventivos, pendências e atenção operacional (bg-warning / text-warning).",
  },
  {
    token: "--info",
    light: "#0369a1",
    dark: "#38bdf8",
    usage: "Dicas contextuais, estados informativos e notas de sistema (bg-info / text-info).",
  },
  {
    token: "--radius-*",
    light: "0.5rem / 0.875rem / 1rem",
    dark: "Mesmos valores",
    usage: "Geometria semântica: --radius-control, --radius-card e --radius-overlay.",
  },
  {
    token: "--shadow-*",
    light: "Camadas suaves (zinc)",
    dark: "Profundidade elevada",
    usage: "Elevação em 4 níveis: --shadow-control, --shadow-card, --shadow-floating e --shadow-overlay.",
  },
];

export default function ThemingDocsPage() {
  return (
    <div className="space-y-12 pb-8">
      {/* 1. Arquitetura de Tokens Semânticos */}
      <section id="arquitetura-tokens" className="scroll-mt-20 space-y-4">
        <div className="flex items-center gap-2">
          <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
            Arquitetura de Tokens Semânticos
          </h2>
          <Badge label="Tailwind v4" variant="primary" size="xs" />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Toda a estilização da <strong className="font-semibold text-foreground">Lopes UI</strong> é baseada em
          variáveis CSS semânticas declaradas em{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            lopes-ui/styles.css
          </code>{" "}
          e mapeadas no bloco{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">@theme</code> do
          Tailwind CSS v4. Em vez de fixar cores literais nos componentes, cada superfície, borda, status, raio e sombra
          lê diretamente esses tokens — permitindo trocar toda a identidade visual sem sobrescrever classes utilitárias.
        </p>

        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-muted/60 text-muted-foreground">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Token</th>
                <th className="px-3.5 py-2.5 font-semibold">Claro (:root)</th>
                <th className="px-3.5 py-2.5 font-semibold">Escuro (.dark)</th>
                <th className="px-3.5 py-2.5 font-semibold">Papel Semântico</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SEMANTIC_TOKENS.map((item) => (
                <tr key={item.token} className="align-top">
                  <td className="px-3.5 py-2.5 font-mono font-medium text-foreground whitespace-nowrap">
                    {item.token}
                  </td>
                  <td className="px-3.5 py-2.5 font-mono text-[11px] text-muted-foreground whitespace-nowrap">
                    {item.light}
                  </td>
                  <td className="px-3.5 py-2.5 font-mono text-[11px] text-muted-foreground whitespace-nowrap">
                    {item.dark}
                  </td>
                  <td className="px-3.5 py-2.5 text-muted-foreground">{item.usage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Alert
          variant="info"
          title="Variantes complementares automáticas"
          description="Cada token de cor semântica possui pares derivados (-foreground, -hover, -active, -soft, -soft-foreground e -border) para garantir contraste AA/AAA em badges, alertas e estados de foco."
        />
      </section>

      {/* 2. Criando um Tema de Marca */}
      <section id="tema-customizado" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Criando um Tema de Marca em globals.css
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Para adaptar a biblioteca à identidade do seu produto, importe{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            lopes-ui/styles.css
          </code>{" "}
          logo após o Tailwind e sobrescreva apenas os tokens desejados em{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">:root</code> e{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">.dark</code>.
        </p>

        <CodeBlock
          filename="app/globals.css"
          language="css"
          lineNumbers
          code={`@import "tailwindcss";
@import "lopes-ui/styles.css";
@source "../node_modules/lopes-ui/dist";

/* Tema customizado — Ex.: SaaS Financeiro (Esmeralda) */
:root {
  --brand: #059669;
  --brand-hover: #047857;
  --brand-active: #065f46;
  --brand-soft: #ecfdf5;
  --brand-soft-foreground: #047857;
  --brand-border: #a7f3d0;

  /* Geometria mais compacta para aplicações densas */
  --radius-control: 0.375rem;
  --radius-card: 0.625rem;
  --radius-overlay: 0.75rem;
}

.dark {
  --brand: #10b981;
  --brand-hover: #34d399;
  --brand-active: #059669;
  --brand-soft: rgba(16, 185, 129, 0.16);
  --brand-soft-foreground: #6ee7b7;
  --brand-border: rgba(52, 211, 153, 0.35);

  /* Opcional: ajustar contraste de superfície no modo escuro */
  --background: #141416;
  --surface: #1c1c20;
}`}
        />
      </section>

      {/* 3. Configuração do Dark Mode */}
      <section id="dark-mode" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Configuração do Dark Mode
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          O modo escuro funciona por classe (<code className="font-mono text-xs">.dark</code> no{" "}
          <code className="font-mono text-xs">&lt;html&gt;</code>) via{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            @custom-variant dark
          </code>
          . Utilize{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            ThemeProvider
          </code>{" "}
          junto com{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            ThemeScript
          </code>{" "}
          e{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            suppressHydrationWarning
          </code>{" "}
          para evitar flash de tema claro (FOUC) durante a hidratação SSR e sincronizar preferências entre abas.
        </p>

        <CodeBlock
          filename="app/layout.tsx"
          language="tsx"
          lineNumbers
          code={`import type { ReactNode } from "react";
import { ThemeProvider, ThemeScript, Toaster } from "lopes-ui";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        {/* Aplica a classe .dark antes do primeiro paint para evitar FOUC */}
        <ThemeScript />
      </head>
      <body className="bg-background text-foreground antialiased">
        <ThemeProvider>
          {children}
          <Toaster position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}`}
        />

        <p className="text-sm leading-relaxed text-muted-foreground">
          Para permitir a troca pelo usuário, renderize{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            &lt;ThemeToggle /&gt;
          </code>{" "}
          ou consuma o hook{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">useTheme()</code>{" "}
          para controlar <code className="font-mono text-xs">light</code>,{" "}
          <code className="font-mono text-xs">dark</code> ou <code className="font-mono text-xs">system</code>:
        </p>

        <CodeBlock
          filename="components/TopbarThemeControls.tsx"
          language="tsx"
          lineNumbers
          code={`"use client";

import { Button, ThemeToggle, useTheme } from "lopes-ui";

export function TopbarThemeControls() {
  const { theme, mode, setTheme, toggle } = useTheme();

  return (
    <div className="flex items-center gap-2">
      {/* Botão pronto com ícone animado e acessibilidade */}
      <ThemeToggle />

      {/* Ou controle programático com modo "system" */}
      <Button variant="outline" size="sm" onClick={() => setTheme("system")}>
        Seguir sistema ({mode === "system" ? \`ativo: \${theme}\` : mode})
      </Button>
      <Button variant="ghost" size="sm" onClick={toggle}>
        Alternar
      </Button>
    </div>
  );
}`}
        />
      </section>

      {/* 4. Customizador Ao Vivo */}
      <section id="customizador-ao-vivo" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Customizador de Tema Ao Vivo
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Você pode experimentar combinações de cores de marca, arredondamento de bordas e alternância claro/escuro em
          tempo real usando o <strong className="font-semibold text-foreground">Customizador de Tema</strong> disponível
          na barra superior desta documentação (ícone de paleta ao lado do seletor de tema). Todas as alterações são
          aplicadas imediatamente em toda a interface para que você valide contraste e hierarquia antes de copiar o CSS
          para o seu projeto.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <Link
            href="/showcase/tokens"
            className="group flex items-start gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-hover"
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface-muted text-foreground">
              <Palette size={15} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-foreground">Explorar Design Tokens</span>
                <ArrowRight
                  size={14}
                  className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Visualize swatches interativos, escalas de raio e sombras com cópia em um clique.
              </p>
            </div>
          </Link>

          <Link
            href="/docs/cli"
            className="group flex items-start gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-hover"
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface-muted text-foreground">
              <Sparkles size={15} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-foreground">Diagnosticar CSS com a CLI</span>
                <ArrowRight
                  size={14}
                  className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Valide automaticamente @source, styles.css e peer dependencies com npx lopes-ui doctor.
              </p>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
