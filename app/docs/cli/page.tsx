"use client";

import React from "react";
import CodeBlock from "@/components/CodeBlock";
import Alert from "@/components/Alert";
import Badge from "@/components/Badge";

const INIT_FLAGS = [
  {
    flag: "(sem flags)",
    desc: "Instala as peer dependencies principais (lucide-react, motion, zod) e configura lopes-ui/styles.css + @source no globals.css.",
  },
  {
    flag: "--tiptap",
    desc: "Adiciona as dependências do Tiptap v3 necessárias para o subpath lopes-ui/rich-text.",
  },
  {
    flag: "--spreadsheet",
    desc: "Adiciona @tanstack/react-table e @tanstack/react-virtual para o subpath lopes-ui/spreadsheet.",
  },
  {
    flag: "--code",
    desc: "Adiciona shiki para realce de sintaxe no subpath lopes-ui/code-block.",
  },
  {
    flag: "--all",
    desc: "Instala todos os grupos opcionais de uma só vez.",
  },
];

const TROUBLESHOOTING_ITEMS = [
  {
    issue: "Componentes renderizam sem estilo ou sem cores de fundo",
    cause: "Diretiva @source ausente ou apontando para caminho relativo incorreto em app/globals.css.",
    fix: 'Confirme que `@source "../node_modules/lopes-ui/dist";` existe logo abaixo de `@import "lopes-ui/styles.css";` (ajuste os `../` conforme a pasta do arquivo CSS).',
  },
  {
    issue: "Tokens semânticos não sobrescrevem o tema padrão",
    cause: "Blocos :root ou .dark foram declarados antes de `@import \"lopes-ui/styles.css\";`.",
    fix: 'Mantenha a ordem: primeiro `@import "tailwindcss";`, depois `@import "lopes-ui/styles.css";`, depois `@source`, e só então suas customizações em `:root` / `.dark`.',
  },
  {
    issue: "Erro de hidratação no atributo class do <html>",
    cause: "ThemeScript aplica `.dark` antes do React hidratar, mas falta `suppressHydrationWarning`.",
    fix: "Adicione `suppressHydrationWarning` diretamente na tag `<html lang=\"pt-BR\" suppressHydrationWarning>` no Root Layout.",
  },
  {
    issue: "Module not found ao importar lopes-ui/rich-text ou lopes-ui/spreadsheet",
    cause: "Peer dependencies opcionais do subpath ainda não foram instaladas no projeto consumidor.",
    fix: "Execute `npx lopes-ui init --tiptap` ou `npx lopes-ui init --spreadsheet` e rode `npx lopes-ui doctor` para validar.",
  },
  {
    issue: "Erro 'useState only works in Client Components' no Next.js App Router",
    cause: "Importação direta de código-fonte interno ou uso de hooks em Server Component.",
    fix: "Importe sempre dos entrypoints públicos (`lopes-ui`, `lopes-ui/hooks`, `lopes-ui/utils`) e adicione `'use client'` apenas nos arquivos que chamam hooks ou callbacks interativos.",
  },
];

export default function CliDocsPage() {
  return (
    <div className="space-y-12 pb-8">
      {/* 1. npx lopes-ui init */}
      <section id="init" className="scroll-mt-20 space-y-4">
        <div className="flex items-center gap-2">
          <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
            npx lopes-ui init
          </h2>
          <Badge label="Setup Automático" variant="primary" size="xs" />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          O comando{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            npx lopes-ui init
          </code>{" "}
          automatiza toda a preparação do projeto consumidor. Ele detecta automaticamente o gerenciador de pacotes em
          uso (<code className="font-mono text-xs">npm</code>, <code className="font-mono text-xs">pnpm</code>,{" "}
          <code className="font-mono text-xs">yarn</code> ou <code className="font-mono text-xs">bun</code>), instala as
          peer dependencies ausentes e injeta tanto{" "}
          <code className="font-mono text-xs">@import &quot;lopes-ui/styles.css&quot;;</code> quanto a diretiva{" "}
          <code className="font-mono text-xs">@source</code> com o caminho relativo exato no seu{" "}
          <code className="font-mono text-xs">globals.css</code>.
        </p>

        <CodeBlock
          filename="Terminal"
          language="bash"
          code={`# Setup padrão (core + Tailwind v4 tokens)
npx lopes-ui init

# Incluir dependências opcionais por módulo
npx lopes-ui init --tiptap
npx lopes-ui init --spreadsheet
npx lopes-ui init --code

# Ou instalar todos os subpaths opcionais de uma vez
npx lopes-ui init --all`}
        />

        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-muted/60 text-muted-foreground">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Flag</th>
                <th className="px-3.5 py-2.5 font-semibold">O que automatiza</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {INIT_FLAGS.map((item) => (
                <tr key={item.flag} className="align-top">
                  <td className="px-3.5 py-2.5 font-mono font-medium text-foreground whitespace-nowrap">
                    {item.flag}
                  </td>
                  <td className="px-3.5 py-2.5 text-muted-foreground">{item.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. npx lopes-ui doctor */}
      <section id="doctor" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          npx lopes-ui doctor
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Execute{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            npx lopes-ui doctor
          </code>{" "}
          a qualquer momento — especialmente após atualizar o Next.js, o Tailwind CSS ou a própria{" "}
          <code className="font-mono text-xs">lopes-ui</code> — para rodar um diagnóstico automático do ambiente.
        </p>

        <CodeBlock
          filename="Terminal"
          language="bash"
          code={`npx lopes-ui doctor

  lopes-ui — doctor

  ✓ React 19.2.x detectado (requisito: >=19)
  ✓ Tailwind CSS v4 configurado (@import "tailwindcss")
  ✓ Folha de tokens importada (@import "lopes-ui/styles.css")
  ✓ Diretiva @source aponta para node_modules/lopes-ui/dist
  ✓ Peer dependencies principais presentes (lucide-react, motion, zod)
  · Subpaths opcionais: spreadsheet (OK), rich-text (não instalado)

  Tudo pronto! Nenhum problema bloqueante encontrado.`}
        />

        <Alert
          variant="info"
          title="Ideal para pipelines de CI"
          description="O comando doctor retorna código de saída diferente de zero quando detecta ausência de @source, styles.css ou incompatibilidade de peer dependencies — útil para evitar regressões silenciosas de estilo em pull requests."
        />
      </section>

      {/* 3. Troubleshooting Tailwind v4 & RSC */}
      <section id="troubleshooting" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Troubleshooting (Tailwind v4 &amp; RSC)
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Abaixo estão os problemas mais comuns ao integrar bibliotecas baseadas em Tailwind CSS v4 com Next.js App
          Router e como resolvê-los rapidamente:
        </p>

        <div className="space-y-3">
          {TROUBLESHOOTING_ITEMS.map((item) => (
            <div key={item.issue} className="rounded-lg border border-border bg-surface p-4 space-y-1.5">
              <h3 className="text-sm font-semibold text-foreground">{item.issue}</h3>
              <p className="text-xs text-muted-foreground">
                <strong className="font-medium text-foreground">Causa:</strong> {item.cause}
              </p>
              <p className="text-xs text-muted-foreground">
                <strong className="font-medium text-foreground">Solução:</strong> {item.fix}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
