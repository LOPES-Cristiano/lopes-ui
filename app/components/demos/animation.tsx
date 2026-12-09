"use client";

import React, { useRef, useState } from "react";
import CodeBlock from "@/components/CodeBlock";
import TextRotate, { type TextRotateItem, type TextRotateHandle } from "@/components/TextRotate";
import Stepper from "@/components/Stepper";
import Timeline from "@/components/Timeline";
import CodeEditor, { type CodeEditorLanguage } from "@/components/CodeEditor";
import Marquee from "@/components/Marquee";
import Snippet, { CopyButton } from "@/components/Snippet";
import Tour from "@/components/Tour";
import AnimatedNumber from "@/components/AnimatedNumber";
import LeaderboardPodium from "@/components/LeaderboardPodium";
import MotionCollapse from "@/components/MotionCollapse";
import StaggerList, { StaggerItem } from "@/components/StaggerList";
import Button from "@/components/Button";
import toast from "@/components/Toast";
import { Terminal, CheckCircle2, ChevronDown, Plus, RotateCcw, X } from "lucide-react";
import { SectionHeader, DemoCard, PropsTable } from "@/app/showcase/_shared";

/** Seções de demonstração da categoria "animation". Cada chave é o id da seção (âncora usada na showcase e em /components). */
export function useAnimationSections(): Record<string, React.ReactNode> {
    return {
    "codeblock": (
<section id="codeblock" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="Código & Sintaxe"
            title="CodeBlock"
            description="Bloco de código com syntax highlighting (Shiki / GitHub Dark), cabeçalho minimalista estilo Vercel/shadcn, números de linha, recolher automático e abas multi-arquivo."
          />

          <DemoCard
            id="codeblock-basic"
            title="Básico"
            code={`import CodeBlock from "@/components/CodeBlock";

<CodeBlock
  filename="Button.tsx"
  language="tsx"
  lineNumbers
  code={'export function Demo() {\n  return <Button variant="primary">Salvar</Button>;\n}'}
/>`}
          >
            <CodeBlock
              filename="Button.tsx"
              language="tsx"
              code={`import { Button } from "lopes-ui";\n\nexport default function Demo() {\n  return (\n    <Button variant="primary" size="lg">\n      Salvar alterações\n    </Button>\n  );\n}`}
            />
          </DemoCard>

          <DemoCard
            id="codeblock-terminal"
            title="Terminal"
            code={`import CodeBlock from "@/components/CodeBlock";

<CodeBlock
  filename="terminal"
  language="bash"
  code="npm install shiki lucide-react tailwind-merge clsx"
/>`}
          >
            <CodeBlock
              filename="terminal"
              language="bash"
              code={`npm install shiki lucide-react tailwind-merge clsx`}
            />
          </DemoCard>

          <DemoCard
            id="codeblock-linenumbers"
            title="Números de linha"
            code={`import CodeBlock from "@/components/CodeBlock";

<CodeBlock
  filename="useAsyncButton.ts"
  language="ts"
  lineNumbers
  code={\`export function useAsyncButton(fn: () => Promise<void>) {
  const [loading, setLoading] = useState(false);
  return { loading, trigger: async () => { setLoading(true); await fn(); setLoading(false); } };
}\`}
/>`}
          >
            <CodeBlock
              filename="useAsyncButton.ts"
              language="ts"
              lineNumbers
              code={`import { useState, useCallback } from "react";\n\ntype AsyncButtonState = {\n  loading: boolean;\n  error: string | null;\n};\n\nexport function useAsyncButton(fn: () => Promise<void>) {\n  const [state, setState] = useState<AsyncButtonState>({\n    loading: false,\n    error: null,\n  });\n\n  const trigger = useCallback(async () => {\n    setState({ loading: true, error: null });\n    try {\n      await fn();\n    } catch (err) {\n      setState({ loading: false, error: String(err) });\n      return;\n    }\n    setState({ loading: false, error: null });\n  }, [fn]);\n\n  return { ...state, trigger };\n}`}
            />
          </DemoCard>

          <DemoCard
            id="codeblock-showmore"
            title="Recolher (maxLines)"
            code={`import CodeBlock from "@/components/CodeBlock";

<CodeBlock
  filename="globals.css"
  language="css"
  maxLines={6}
  code={cssSource}
/>`}
          >
            <CodeBlock
              filename="globals.css"
              language="css"
              maxLines={6}
              code={`@import "tailwindcss";\n\n:root {\n  --background: #ffffff;\n  --foreground: #171717;\n}\n\n@theme inline {\n  --color-background: var(--background);\n  --color-foreground: var(--foreground);\n  --font-sans: var(--font-geist-sans);\n  --font-mono: var(--font-geist-mono);\n}\n\nbody {\n  background: var(--background);\n  color: var(--foreground);\n  overflow-x: hidden;\n}`}
            />
          </DemoCard>
        </section>
    ),
    "snippet": (
<section id="snippet" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="CLI & Cópia Rápida"
            title="Snippet & CopyButton"
            description="Componente de linha de comando copiável em um clique e botão autônomo de cópia com feedback visual animado."
          />

          <DemoCard
            id="snippet-demo"
            title="Variantes de Snippet e CopyButton"
            code={`import Snippet, { CopyButton } from "@/components/Snippet";

<div className="flex flex-wrap items-center gap-3">
  <Snippet code="npx lopes-ui init --all" />
  <Snippet code="npm run build:lib" variant="dark" />
  <CopyButton value="https://acmecloud.io/api/v2" label="Copiar URL" />
</div>`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <Snippet code="npx lopes-ui init --all" />
              <Snippet code="npm run build:lib" variant="dark" />
              <CopyButton value="https://lopes-ui.com.br" label="Copiar URL" />
            </div>
          </DemoCard>
        </section>
    ),
    "code-editor": (
<section id="code-editor" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="IDE Interativa Next-Gen"
            title="CodeEditor"
            description="Editor de código com realce de sintaxe em tempo real sem latência (JSON, SQL, TypeScript, HTML, CSS, YAML, Bash), auto-fechamento de chaves/aspas, seletor de linguagem, botão Executar (Ctrl+Enter), validação ao vivo, busca case-sensitive e modo tela cheia."
          />

          <DemoCard
            id="code-editor-demo"
            title="Realce de Sintaxe ao Vivo, Troca de Linguagem & Execução (Ctrl+Enter)"
            code={`import { useState } from "react";
import CodeEditor, { type CodeEditorLanguage } from "@/components/CodeEditor";

const [lang, setLang] = useState<CodeEditorLanguage>("sql");
const [code, setCode] = useState("SELECT id, name, status FROM services LIMIT 20;");

<CodeEditor
  title="query_metrics.sql"
  language={lang}
  allowLanguageChange
  onLanguageChange={setLang}
  variant="dark"
  value={code}
  onChange={setCode}
  onExecute={(src) => console.log("Executando:", src)}
  height={360}
/>`}
          >
            <CodeEditorDemo />
          </DemoCard>

          <PropsTable
            rows={[
              ["language", "CodeEditorLanguage", "'plaintext'", "Linguagem ativa (json, sql, typescript, html, css, yaml, bash...)"],
              ["syntaxHighlight", "boolean", "true", "Ativa camada de realce de sintaxe sincronizada em tempo real"],
              ["allowLanguageChange", "boolean", "false", "Exibe seletor de linguagem no cabeçalho do editor"],
              ["autoCloseBrackets", "boolean", "true", "Auto-completa pares (), [], {}, aspas e indentação inteligente"],
              ["variant", "'default' | 'dark' | 'minimal'", "'default'", "Tema visual do editor (inclui modo IDE escuro permanente)"],
              ["onExecute", "(code: string) => void | Promise<void>", "—", "Habilita botão Executar e atalho Ctrl+Enter / Cmd+Enter"],
            ]}
          />
        </section>
    ),
    "stepper": (
<section id="stepper" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="Fluxo Multi-etapas"
            title="Stepper"
            description="Indicador de progresso por etapas nas orientações horizontal e vertical com 5 variantes visuais: default, outlined, minimal (barra segmentada), navigation (barra clicável com chevron) e dot (pontos de progresso)."
          />

          <DemoCard
            id="stepper-horizontal"
            title="5 Variantes Visuais Interativas (Default, Outlined, Minimal, Navigation & Dot)"
            code={`import { useState } from "react";
import Stepper from "@/components/Stepper";

const [activeStep, setActiveStep] = useState(1);

<Stepper
  activeStep={activeStep}
  onStepClick={setActiveStep}
  variant="default"
  steps={[
    { title: "Configuração", description: "Dados da organização" },
    { title: "Integrações", description: "Webhooks e chaves API" },
    { title: "Revisão", description: "Validação de permissões" },
    { title: "Concluído", description: "Workspace publicado" },
  ]}
/>`}
          >
            <StepperShowcaseDemo />
          </DemoCard>
        </section>
    ),
    "timeline": (
<section id="timeline" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="Cronologia"
            title="Timeline"
            description="Lista cronológica de eventos com suporte a ícones, cores semânticas, badges e layout alternado."
          />

          <DemoCard
            id="timeline-left"
            title="Rastreamento de Deploy & Provisionamento"
            code={`import Timeline from "@/components/Timeline";

<Timeline
  items={[
    { title: "Solicitação aprovada", description: "Cluster reservado em sa-east-1.", date: "08:30", color: "primary", badge: "Aprovado" },
    { title: "Certificado TLS emitido", description: "Domínio validado no edge.", date: "09:15", color: "info" },
    { title: "Em provisionamento", description: "Réplicas sincronizando.", date: "11:00", color: "warning", badge: "Em progresso" },
    { title: "Ativo em Produção", description: "Health-checks aprovados (SLA 99,99%).", date: "14:40", color: "success", badge: "Concluído" },
  ]}
/>`}
          >
            <Timeline
              items={[
                { title: "Solicitação aprovada", description: "API Gateway Edge Node + Cluster PostgreSQL reservados em São Paulo (SP).", date: "08:30", color: "primary", badge: "Aprovado" },
                { title: "Certificado TLS emitido", description: "Domínio validado e política WAF aplicada no edge.", date: "09:15", color: "info" },
                { title: "Em provisionamento", description: "Instâncias sendo replicadas na zona sa-east-1b.", date: "11:00", color: "warning", badge: "Em progresso" },
                { title: "Ativo em Produção", description: "Health-checks verdes e tráfego roteado com SLA 99,99%.", date: "14:40", color: "success", badge: "Concluído" },
              ]}
            />
          </DemoCard>
        </section>
    ),
    "tour": (
<section id="tour" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="Onboarding Guiado"
            title="Tour"
            description="Cartão interativo de onboarding passo a passo com indicadores de progresso, badges contextuais e navegação por etapas."
          />

          <DemoCard
            id="tour-demo"
            title="Demonstração Interativa de Onboarding"
            code={`import { useState } from "react";
import Tour from "@/components/Tour";

const [open, setOpen] = useState(false);
const [step, setStep] = useState(0);

<Tour
  open={open}
  currentStep={step}
  onStepChange={setStep}
  onSkip={() => setOpen(false)}
  onFinish={() => setOpen(false)}
  steps={[
    { target: "#search-btn", title: "1. Busca rápida", description: "Use Ctrl+K para navegar." },
    { target: "#filter-btn", title: "2. Filtros", description: "Refine os registros em tempo real." },
    { target: "#export-btn", title: "3. Exportação", description: "Exporte em CSV ou XLSX." },
  ]}
/>`}
          >
            <TourShowcaseDemo />
          </DemoCard>
        </section>
    ),
    "text-rotate": (
<section id="text-rotate" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="Tipografia Animada"
            title="TextRotate"
            description="Anima uma lista de textos com stagger por caractere, palavra ou linha. Suporta presets de animação e controle imperativo via ref."
          />

          <DemoCard
            id="text-rotate-inline"
            title="Inline numa frase & Stagger do centro"
            code={`import TextRotate from "@/components/TextRotate";

<p className="text-2xl font-semibold">
  Construa interfaces rápidas para{" "}
  <TextRotate
    inline
    staggerDuration={0.04}
    items={[
      { content: "Dashboards", className: "bg-success-soft text-success-soft-foreground px-2 rounded" },
      { content: "Portais", className: "bg-brand-soft text-brand-soft-foreground px-2 rounded" },
      { content: "ERPs", className: "bg-warning-soft text-warning-soft-foreground px-2 rounded" },
    ]}
  />
</p>`}
          >
            <div className="space-y-8">
              <p className="text-2xl font-semibold text-foreground">
                Construa interfaces rápidas para{" "}
                <TextRotate
                  inline
                  staggerDuration={0.04}
                  items={[
                    { content: "Dashboards", className: "bg-success-soft text-success-soft-foreground px-2 rounded-[var(--radius-control)]" },
                    { content: "Portais", className: "bg-brand-soft text-brand-soft-foreground px-2 rounded-[var(--radius-control)]" },
                    { content: "ERPs", className: "bg-warning-soft text-warning-soft-foreground px-2 rounded-[var(--radius-control)]" },
                    { content: "Apps Web", className: "bg-danger-soft text-danger-soft-foreground px-2 rounded-[var(--radius-control)]" },
                  ] satisfies TextRotateItem[]}
                />
              </p>

              <div id="text-rotate-standalone" className="pt-4 border-t border-border">
                <TextRotate
                  className="text-4xl sm:text-5xl font-black text-foreground tracking-tight"
                  align="center"
                  duration={2200}
                  staggerFrom="center"
                  staggerDuration={0.06}
                  items={["PRODUTOS", "ELETRÔNICOS", "PERIFÉRICOS", "SERVIÇOS", "QUALIDADE"]}
                />
              </div>
            </div>
          </DemoCard>

          <DemoCard
            id="text-rotate-manual"
            title="Controle Manual via Ref"
            code={`import { useRef } from "react";
import TextRotate, { type TextRotateRef } from "@/components/TextRotate";
import Button from "@/components/Button";

const rotateRef = useRef<TextRotateRef>(null);

<div className="flex items-center gap-3">
  <Button size="sm" variant="outline" onClick={() => rotateRef.current?.prev()}>Anterior</Button>
  <TextRotate ref={rotateRef} auto={false} items={["Deploy", "Monitor", "Scale"]} />
  <Button size="sm" variant="outline" onClick={() => rotateRef.current?.next()}>Próximo</Button>
</div>`}
          >
            <TextRotateManualDemo />
          </DemoCard>
        </section>
    ),
    "marquee": (
<section id="marquee" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="Movimento Contínuo"
            title="Marquee"
            description="Faixa de rolagem infinita suave (horizontal ou vertical) com pausa automática ao passar o mouse e máscaras de gradiente nas bordas."
          />

          <DemoCard
            id="marquee-demo"
            title="Faixa Infinita de Serviços & Regiões"
            code={`import Marquee from "@/components/Marquee";

const services = ["API Gateway", "APM Tracing", "PostgreSQL HA", "Object Storage", "Auto-Scaling"];

<Marquee duration={26} pauseOnHover>
  {services.map((service) => (
    <div key={service} className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold">
      {service}
    </div>
  ))}
</Marquee>`}
          >
            <Marquee duration={26} pauseOnHover>
              {[
                "API Gateway & Edge Routing",
                "Observability & APM Tracing",
                "PostgreSQL HA Clusters",
                "Object Storage Replicado",
                "São Paulo — SP (11)",
                "Curitiba — PR (41)",
                "Campinas — SP (19)",
                "Kubernetes & Auto-Scaling",
              ].map((tag) => (
                <div
                  key={tag}
                  className="flex items-center gap-2 rounded-[var(--radius-card)] border border-border bg-surface px-4 py-2 text-xs font-semibold text-foreground shadow-2xs"
                >
                  <CheckCircle2 size={14} className="text-success" />
                  <span>{tag}</span>
                </div>
              ))}
            </Marquee>
          </DemoCard>
        </section>
    ),
    "animated-number": (
      <section id="animated-number" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
        <SectionHeader
          label="KPIs & Transições Numéricas"
          title="AnimatedNumber"
          description="Contador numérico interpolado por mola (motion/react) com tabular-nums, formatação nativa pt-BR (moeda, percentual, decimal e inteiro) e respeito automático a prefers-reduced-motion."
        />
        <DemoCard
          id="animated-number-demo"
          title="Troca de Dezena & Metas (Produtos & Serviços)"
          code={`import AnimatedNumber from "@/components/AnimatedNumber";

<div className="grid grid-cols-3 gap-4">
  <AnimatedNumber value={176900.85} format="currency" className="text-xl font-bold font-mono" />
  <AnimatedNumber value={103.8} format="percent" className="text-xl font-bold font-mono text-success" />
  <AnimatedNumber value={142} format="integer" className="text-xl font-bold font-mono" />
</div>`}
        >
          <AnimatedNumberShowcaseDemo />
        </DemoCard>
      </section>
    ),
    "leaderboard-podium": (
      <section id="leaderboard-podium" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
        <SectionHeader
          label="Gamificação & Metas"
          title="LeaderboardPodium"
          description="Pódio Top-3 com pedestais responsivos (2º | 1º | 3º no mobile e cards no desktop), barras de progresso animadas no compositor e callback de inspeção."
        />
        <DemoCard
          id="leaderboard-podium-demo"
          title="Ranking de Vendedores — Praças RO & AM"
          code={`import LeaderboardPodium from "@/components/LeaderboardPodium";

<LeaderboardPodium
  variant="pedestal"
  title="Top 3 Executivos de Contas"
  subtitle="Trimestre atual · Enterprise Sales"
  items={[
    { id: 1, rank: 1, name: "Camila Souza", subtitle: "São Paulo / SP", value: 6420.5, valueLabel: "MRR", progressPct: 118.4, badgeTone: "emerald" },
    { id: 2, rank: 2, name: "Rafael Nascimento", subtitle: "Curitiba / PR", value: 5310.0, valueLabel: "MRR", progressPct: 106.2, badgeTone: "emerald" },
    { id: 3, rank: 3, name: "Juliana Mendes", subtitle: "Campinas / SP", value: 4490.8, valueLabel: "MRR", progressPct: 98.7, badgeTone: "amber" },
  ]}
  onItemClick={(item) => console.log(item.name)}
/>`}
        >
          <LeaderboardPodiumShowcaseDemo />
        </DemoCard>
      </section>
    ),
    "motion-collapse": (
      <section id="motion-collapse" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
        <SectionHeader
          label="Transição de Altura"
          title="MotionCollapse"
          description="Região expansível com animação fluida de altura e opacidade via motion/react, suporte a keepMounted (CSS grid-rows) e respeito automático a prefers-reduced-motion."
        />
        <DemoCard
          id="motion-collapse-demo"
          title="Expansão Suave & Modo keepMounted"
          code={`import { useState } from "react";
import MotionCollapse from "@/components/MotionCollapse";

const [open, setOpen] = useState(true);

<button type="button" onClick={() => setOpen((v) => !v)}>
  Especificações do Cluster
</button>
<MotionCollapse open={open} keepMounted innerClassName="px-4 pb-4 pt-2 border-t border-border">
  <p className="text-xs text-muted-foreground">
    16 vCPU · 64 GB RAM · Replicação síncrona Multi-AZ com failover automático.
  </p>
</MotionCollapse>`}
        >
          <MotionCollapseShowcaseDemo />
        </DemoCard>
        <PropsTable
          rows={[
            ["open", "boolean", "—", "Controla se a região está expandida ou recolhida"],
            ["duration", "number", "0.22", "Duração da transição em segundos"],
            ["keepMounted", "boolean", "false", "Mantém o conteúdo montado no DOM usando grid-template-rows"],
            ["innerClassName", "string", "—", "Classes no contêiner interno (local seguro para padding sem salto)"],
          ]}
        />
      </section>
    ),
    "stagger-list": (
      <section id="stagger-list" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
        <SectionHeader
          label="Entrada Escalonada"
          title="StaggerList & StaggerItem"
          description="Lista com entrada escalonada no compositor (opacity + translateY), limite máximo de itens atrasados para evitar lag em listas longas e animações opcionais de posição (animateLayout)."
        />
        <DemoCard
          id="stagger-list-demo"
          title="Lista Escalonada com Re-execução & Adição Dinâmica"
          code={`import StaggerList, { StaggerItem } from "@/components/StaggerList";

const services = [
  { id: "api", name: "API Gateway Edge Node", region: "sa-east-1" },
  { id: "db", name: "PostgreSQL HA Primary", region: "sa-east-1" },
  { id: "cache", name: "Redis Cache Cluster", region: "us-east-1" },
];

<StaggerList as="ul" staggerDelay={0.04} className="space-y-2">
  {services.map((item) => (
    <StaggerItem key={item.id} as="li" animateLayout className="rounded-lg border border-border p-3 text-sm">
      {item.name} — <span className="text-muted-foreground">{item.region}</span>
    </StaggerItem>
  ))}
</StaggerList>`}
        >
          <StaggerListShowcaseDemo />
        </DemoCard>
        <PropsTable
          rows={[
            ["staggerDelay", "number", "0.032", "Atraso em segundos entre a entrada de cada StaggerItem"],
            ["maxStaggerItems", "number", "12", "Limite de itens com delay incremental para listas longas"],
            ["offsetY", "number", "8", "Deslocamento vertical inicial em pixels"],
            ["animateLayout", "boolean", "false", "Prop de StaggerItem para animar mudanças de posição com mola"],
          ]}
        />
      </section>
    ),
  };
}

function AnimatedNumberShowcaseDemo() {
  const [presetIdx, setPresetIdx] = useState(0);
  const presets = [
    { label: "1ª Dezena", receita: 84250.4, pct: 94.2, pedidos: 68 },
    { label: "2ª Dezena", receita: 176900.85, pct: 103.8, pedidos: 142 },
    { label: "Mês Completo", receita: 289450.0, pct: 112.5, pedidos: 231 },
  ];
  const current = presets[presetIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {presets.map((p, i) => (
          <Button
            key={p.label}
            size="sm"
            variant={presetIdx === i ? "primary" : "outline"}
            onClick={() => setPresetIdx(i)}
          >
            {p.label}
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-[var(--radius-card)] border border-border bg-surface p-4">
          <span className="block text-xs text-muted-foreground">Faturamento Salão</span>
          <AnimatedNumber
            value={current.receita}
            format="currency"
            className="text-xl font-extrabold font-mono text-foreground"
          />
        </div>
        <div className="rounded-[var(--radius-card)] border border-border bg-surface p-4">
          <span className="block text-xs text-muted-foreground">Atingimento da Meta</span>
          <AnimatedNumber
            value={current.pct}
            format="percent"
            className="text-xl font-extrabold font-mono text-success"
          />
        </div>
        <div className="rounded-[var(--radius-card)] border border-border bg-surface p-4">
          <span className="block text-xs text-muted-foreground">Entregas Produtos & Serviços</span>
          <AnimatedNumber
            value={current.pedidos}
            format="integer"
            className="text-xl font-extrabold font-mono text-foreground"
          />
        </div>
      </div>
    </div>
  );
}

function LeaderboardPodiumShowcaseDemo() {
  return (
    <LeaderboardPodium
      variant="pedestal"
      title="Top 3 Vendedores — Salão & Eletro"
      subtitle="Competência atual · São Paulo & Paraná"
      items={[
        {
          id: 1,
          rank: 1,
          name: "Camila Souza",
          subtitle: "São Paulo / SP",
          value: 6420.5,
          valueLabel: "Comissão",
          progressPct: 118.4,
          badgeText: "Op. 36%",
          badgeTone: "emerald",
        },
        {
          id: 2,
          rank: 2,
          name: "Rafael Nascimento",
          subtitle: "Curitiba / PR",
          value: 5310.0,
          valueLabel: "Comissão",
          progressPct: 106.2,
          badgeText: "Op. 33%",
          badgeTone: "emerald",
        },
        {
          id: 3,
          rank: 3,
          name: "Juliana Mendes",
          subtitle: "Campinas / SP",
          value: 4490.8,
          valueLabel: "Comissão",
          progressPct: 98.7,
          badgeText: "Op. 31%",
          badgeTone: "amber",
        },
      ]}
      onItemClick={(it) => toast.success(`Selecionado: ${it.name} (${it.subtitle})`)}
    />
  );
}


function StepperShowcaseDemo() {
  const [active, setActive] = useState(1);
  const steps = [
    { title: "Pedido & Itens", description: "Produtos e Eletro selecionados" },
    { title: "Frete & Montagem", description: "Agendamento SP/PR" },
    { title: "Pagamento", description: "Aprovação financeira" },
    { title: "Concluído", description: "Pronto para expedição" },
  ];

  return (
    <div className="space-y-8">
      <Stepper activeStep={active} onStepClick={setActive} steps={steps} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border">
        <div>
          <p className="text-xs font-mono text-muted-foreground mb-3">variant=&quot;outlined&quot;</p>
          <Stepper
            variant="outlined"
            activeStep={active}
            onStepClick={setActive}
            steps={[{ title: "Separação" }, { title: "Rota" }, { title: "Montagem" }]}
          />
        </div>
        <div>
          <p className="text-xs font-mono text-muted-foreground mb-3">variant=&quot;minimal&quot; (Barra Segmentada)</p>
          <Stepper
            variant="minimal"
            activeStep={active}
            onStepClick={setActive}
            steps={steps}
          />
        </div>
      </div>

      <div className="space-y-6 pt-4 border-t border-border">
        <div>
          <p className="text-xs font-mono text-muted-foreground mb-3">
            variant=&quot;navigation&quot; (Ant Design Steps Navigation Bar)
          </p>
          <Stepper
            variant="navigation"
            activeStep={active}
            onStepClick={setActive}
            steps={steps}
          />
        </div>

        <div>
          <p className="text-xs font-mono text-muted-foreground mb-3">
            variant=&quot;dot&quot; (Ant Design Progress Dot)
          </p>
          <Stepper
            variant="dot"
            activeStep={active}
            onStepClick={setActive}
            steps={steps}
          />
        </div>
      </div>
    </div>
  );
}

function TourShowcaseDemo() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [onlyActive, setOnlyActive] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-border bg-surface-muted/40 p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            id="tour-demo-search"
            variant="outline"
            size="sm"
            onClick={() => toast("Busca rápida acionada!")}
          >
            Buscar registros (⌘K)
          </Button>
          <Button
            id="tour-demo-filter"
            variant={onlyActive ? "primary" : "outline"}
            size="sm"
            onClick={() => {
              setOnlyActive((v) => !v);
              toast(onlyActive ? "Mostrando todos os registros" : "Filtrando apenas ativos");
            }}
          >
            {onlyActive ? "Apenas ativos ✓" : "Filtrar ativos"}
          </Button>
          <Button
            id="tour-demo-export"
            variant="outline"
            size="sm"
            onClick={() => toast.success("Relatório exportado em CSV!")}
          >
            Exportar CSV
          </Button>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setStep(0);
            setOpen(true);
          }}
        >
          Iniciar Tour Guiado
        </Button>
      </div>

      <Tour
        open={open}
        currentStep={step}
        onStepChange={setStep}
        onSkip={() => setOpen(false)}
        onFinish={() => {
          setOpen(false);
          toast.success("Tour concluído com sucesso!");
        }}
        steps={[
          {
            target: "#tour-demo-search",
            title: "1. Busca Instantânea",
            badge: "Atalho",
            description:
              "Clique neste botão (ou use Ctrl+K) para pesquisar registros e comandos rapidamente. Você pode interagir com o botão mesmo com o tour aberto.",
          },
          {
            target: "#tour-demo-filter",
            title: "2. Filtros Rápidos",
            badge: "Filtro",
            description:
              "Ative ou desative o filtro de registros ativos com um clique para reduzir o ruído visual da tabela.",
          },
          {
            target: "#tour-demo-export",
            title: "3. Exportação Direta",
            badge: "Ação",
            description:
              "Exporte os resultados filtrados em CSV ou XLSX a qualquer momento.",
          },
        ]}
      />
    </div>
  );
}

function TextRotateManualDemo() {
  const rotateRef = useRef<TextRotateHandle>(null);
  return (
    <div className="space-y-6">
      <div className="flex justify-center">
        <TextRotate
          ref={rotateRef}
          auto={false}
          className="text-3xl font-bold text-foreground"
          align="center"
          staggerFrom="center"
          staggerDuration={0.05}
          items={["São Paulo (SP)", "Curitiba (PR)", "Campinas (SP)", "Joinville (SC)", "Florianópolis (SC)"]}
        />
      </div>
      <div className="flex justify-center gap-2">
        <Button variant="outline" size="sm" onClick={() => rotateRef.current?.previous()}>
          ← Anterior
        </Button>
        <Button variant="outline" size="sm" onClick={() => rotateRef.current?.reset()}>
          Reset
        </Button>
        <Button variant="primary" size="sm" onClick={() => rotateRef.current?.next()}>
          Próximo →
        </Button>
      </div>
    </div>
  );
}

const CODE_SAMPLES: Record<string, string> = {
  sql: `-- Consulta de Métricas por Região (Sul & Sudeste)
WITH metricas_mensais AS (
  SELECT
    r.uf,
    r.cidade,
    s.categoria,
    COUNT(o.id) AS total_eventos,
    SUM(o.valor_liquido) AS receita_brl,
    ROUND(AVG(o.latencia_ms), 2) AS latencia_media_ms
  FROM operacoes o
  JOIN regioes r ON r.id = o.regiao_id
  JOIN servicos s ON s.id = o.servico_id
  WHERE r.uf IN ('SP', 'PR', 'SC')
    AND o.status = 'CONCLUIDO'
    AND o.criado_em >= CURRENT_DATE - INTERVAL '30 days'
  GROUP BY r.uf, r.cidade, s.categoria
)
SELECT
  uf,
  cidade,
  categoria,
  total_eventos,
  receita_brl,
  latencia_media_ms
FROM metricas_mensais
ORDER BY receita_brl DESC
LIMIT 50;`,
  json: JSON.stringify(
    {
      library: "lopes-ui",
      version: "1.5.0",
      workspace: "Lopes Cloud Platform",
      regions: ["sa-east-1 (São Paulo)", "us-east-1 (Virgínia)"],
      editors: ["RichTextEditor", "RichTextField", "CodeEditor", "EmailComposer", "ChatComposer"],
      treeShakeable: true,
    },
    null,
    2,
  ),
  typescript: `import { RichTextEditor } from "lopes-ui/rich-text";
import { Tabs, StatsSegmentsCard } from "lopes-ui";

export function PainelRegioes() {
  const regioes = ["São Paulo / SP", "Curitiba / PR", "Florianópolis / SC"] as const;
  return regioes.map((r) => r.toUpperCase());
}`,
};

function CodeEditorDemo() {
  const [lang, setLang] = useState<CodeEditorLanguage>("sql");
  const [code, setCode] = useState<string>(CODE_SAMPLES.sql);
  const [darkMode, setDarkMode] = useState(true);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Terminal size={14} />
          <span>Experimente trocar a linguagem ou pressionar Ctrl+Enter para executar</span>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setDarkMode((d) => !d)}
        >
          {darkMode ? "Tema: Dark IDE" : "Tema: Adaptativo"}
        </Button>
      </div>

      <CodeEditor
        title={lang === "sql" ? "relatorio_metricas_cloud.sql" : lang === "json" ? "config.json" : "PainelRegioes.tsx"}
        language={lang}
        allowLanguageChange
        onLanguageChange={(next) => {
          setLang(next);
          if (CODE_SAMPLES[next]) setCode(CODE_SAMPLES[next]);
        }}
        variant={darkMode ? "dark" : "default"}
        value={code}
        onChange={setCode}
        onExecute={async (src) => {
          await new Promise((r) => setTimeout(r, 400));
          toast.success(`Executado com sucesso (${src.split("\n").length} linhas processadas)!`);
        }}
        height={520}
      />
    </div>
  );
}

function MotionCollapseShowcaseDemo() {
  const [openSpecs, setOpenSpecs] = useState(true);
  const [openDelivery, setOpenDelivery] = useState(false);

  return (
    <div className="space-y-4">
      <div className="rounded-[var(--radius-card)] border border-border bg-surface overflow-hidden">
        <button
          type="button"
          onClick={() => setOpenSpecs((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-foreground hover:bg-surface-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <span>Especificações — Cluster PostgreSQL HA 16 vCPU</span>
          <ChevronDown
            size={16}
            className={`text-muted-foreground transition-transform duration-200 ${openSpecs ? "rotate-180" : ""}`}
          />
        </button>
        <MotionCollapse open={openSpecs} innerClassName="px-4 pb-4 pt-1 border-t border-border">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-muted-foreground pt-2">
            <div>
              <span className="block font-semibold text-foreground">Capacidade</span>
              16 vCPU · 64 GB RAM · 2 TB NVMe
            </div>
            <div>
              <span className="block font-semibold text-foreground">Alta Disponibilidade</span>
              Replicação síncrona Multi-AZ · Failover &lt; 15s
            </div>
            <div>
              <span className="block font-semibold text-foreground">Disponibilidade</span>
              Regiões São Paulo (SP) e Curitiba (PR)
            </div>
          </div>
        </MotionCollapse>
      </div>

      <div className="rounded-[var(--radius-card)] border border-border bg-surface overflow-hidden">
        <button
          type="button"
          onClick={() => setOpenDelivery((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-foreground hover:bg-surface-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <span>Política de SLA & Suporte Enterprise (keepMounted)</span>
          <ChevronDown
            size={16}
            className={`text-muted-foreground transition-transform duration-200 ${openDelivery ? "rotate-180" : ""}`}
          />
        </button>
        <MotionCollapse
          open={openDelivery}
          keepMounted
          duration={0.28}
          innerClassName="px-4 pb-4 pt-2 border-t border-border"
        >
          <p className="text-xs text-muted-foreground leading-relaxed">
            Operação gerenciada 24/7 com suporte dedicado nas regiões de{" "}
            <strong className="text-foreground">São Paulo — DDD (11)</strong> e <strong className="text-foreground">Paraná — DDD (41)</strong>. O modo{" "}
            <code className="font-mono bg-surface-muted text-foreground px-1 rounded-[var(--radius-control)]">keepMounted</code>{" "}
            mantém o DOM montado para preservar foco e estado de formulários internos.
          </p>
        </MotionCollapse>
      </div>
    </div>
  );
}

const INITIAL_STAGGER_ITEMS = [
  { sku: "SRV-3091", name: "API Gateway Edge Node", branch: "São Paulo (SP)" },
  { sku: "DBX-8820", name: "PostgreSQL HA Primary", branch: "Curitiba (PR)" },
  { sku: "CCH-7740", name: "Redis Cache Cluster", branch: "São Paulo (SP)" },
  { sku: "OBS-6102", name: "Observability Collector", branch: "Curitiba (PR)" },
];

const EXTRA_CATALOG_ITEMS = [
  { sku: "WRK-9104", name: "Worker Queue Processor", branch: "Curitiba (PR)" },
  { sku: "STR-4412", name: "Object Storage CDN", branch: "Campinas (SP)" },
  { sku: "SEC-2280", name: "WAF & DDoS Edge Shield", branch: "Ribeirão Preto (SP)" },
  { sku: "AUT-5190", name: "Auth Identity Broker", branch: "São Paulo (SP)" },
];

function StaggerListShowcaseDemo() {
  const [runKey, setRunKey] = useState(0);
  const [extraIdx, setExtraIdx] = useState(0);
  const [items, setItems] = useState(INITIAL_STAGGER_ITEMS);

  const handleAdd = () => {
    const next = EXTRA_CATALOG_ITEMS[extraIdx % EXTRA_CATALOG_ITEMS.length];
    setItems((prev) => [{ ...next, sku: `${next.sku}-${extraIdx + 1}` }, ...prev]);
    setExtraIdx((i) => i + 1);
  };

  const handleRemove = (sku: string) => {
    setItems((prev) => prev.filter((item) => item.sku !== sku));
  };

  const handleReset = () => {
    setItems(INITIAL_STAGGER_ITEMS);
    setExtraIdx(0);
    setRunKey((k) => k + 1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="primary"
          leftIcon={<RotateCcw size={14} />}
          onClick={() => setRunKey((k) => k + 1)}
        >
          Re-executar entrada
        </Button>
        <Button
          size="sm"
          variant="outline"
          leftIcon={<Plus size={14} />}
          onClick={handleAdd}
        >
          Adicionar item ao topo
        </Button>
        {(items.length !== INITIAL_STAGGER_ITEMS.length || extraIdx > 0) && (
          <Button size="sm" variant="ghost" onClick={handleReset}>
            Restaurar padrão
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
          Todos os itens foram removidos. Clique em <strong>Adicionar item ao topo</strong> ou <strong>Restaurar padrão</strong>.
        </div>
      ) : (
        <StaggerList
          key={runKey}
          as="ul"
          staggerDelay={0.05}
          offsetY={10}
          className="space-y-2"
          ariaLabel="Serviços ativos"
        >
          {items.map((item) => (
            <StaggerItem
              key={item.sku}
              as="li"
              animateLayout
              className="flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-border bg-surface px-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {item.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  ID <span className="font-mono">{item.sku}</span> · {item.branch}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-[11px] font-semibold text-success-soft-foreground">
                  Ativo
                </span>
                <button
                  type="button"
                  onClick={() => handleRemove(item.sku)}
                  aria-label={`Remover ${item.name}`}
                  title="Remover item"
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--radius-control)] text-muted-foreground transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </div>
            </StaggerItem>
          ))}
        </StaggerList>
      )}
    </div>
  );
}
