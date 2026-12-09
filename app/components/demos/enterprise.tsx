"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Cookie,
  ShieldAlert,
  Store,
  Truck,
} from "lucide-react";
import { SectionHeader, DemoCard, PropsTable } from "@/app/showcase/_shared";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import ErrorBoundary from "@/components/ErrorBoundary";
import { AccessGuard } from "@/components/AccessGuard";
import { AccessControlProvider } from "@/components/useAccessControl";
import CookieBanner from "@/components/CookieBanner";
import ScopeSelector, { type ScopeLevelOption } from "@/components/ScopeSelector";
import TenantSwitcherModal, {
  TenantSwitcherTrigger,
  type TenantItem,
} from "@/components/TenantSwitcherModal";
import ActiveTimerWidget from "@/components/ActiveTimerWidget";
import RichTextViewer from "@/components/RichTextViewer";
import CnpjLookupModal, { type CnpjLookupFormData } from "@/components/CnpjLookupModal";
import SplitCounterBadge from "@/components/SplitCounterBadge";
import SelectField from "@/components/form/SelectField";
import SmartObject from "@/components/SmartObject";
import toast from "@/components/Toast";

const DEMO_TENANTS: TenantItem[] = [
  {
    id: 1,
    code: "FIL-01",
    name: "Matriz São Paulo — Av. Sete de Setembro",
    subtitle: "São Paulo / SP · (11) 3224-1000",
    isPrimary: true,
    badge: "Matriz",
  },
  {
    id: 2,
    code: "FIL-02",
    name: "Unidade Ribeirão Preto — Centro",
    subtitle: "Ribeirão Preto / RO · (11) 3535-2100",
  },
  {
    id: 3,
    code: "FIL-03",
    name: "Unidade Campinas — Casa & Eletro",
    subtitle: "Campinas / SP · (11) 3421-3300",
  },
  {
    id: 4,
    code: "FIL-04",
    name: "Unidade Joinville — Eletrônicos & Periféricos",
    subtitle: "Joinville / RO · (11) 3441-4800",
  },
  {
    id: 5,
    code: "FIL-05",
    name: "Unidade Curitiba — Av. Djalma Batista",
    subtitle: "Curitiba / PR · (41) 3633-9000",
  },
  {
    id: 6,
    code: "CD-01",
    name: "Centro de Distribuição Norte",
    subtitle: "São Paulo / SP · Logística & Montagem",
    badge: "CD",
  },
];

const DEMO_SCOPES: ScopeLevelOption[] = [
  {
    id: "fil-01",
    label: "Matriz São Paulo",
    description: "Filial #01 · São Paulo / SP · (11)",
    group: "Regional São Paulo (11)",
    badge: "Matriz",
    icon: Building2,
  },
  {
    id: "fil-02",
    label: "Unidade Ribeirão Preto",
    description: "Filial #02 · Ribeirão Preto/RO · (11)",
    group: "Regional São Paulo (11)",
    icon: Store,
  },
  {
    id: "fil-03",
    label: "Unidade Campinas",
    description: "Filial #03 · Campinas / SP · (11)",
    group: "Regional São Paulo (11)",
    icon: Store,
  },
  {
    id: "fil-04",
    label: "Unidade Joinville",
    description: "Filial #04 · Joinville/RO · (11)",
    group: "Regional São Paulo (11)",
    icon: Store,
  },
  {
    id: "fil-05",
    label: "Unidade Curitiba — Djalma Batista",
    description: "Filial #05 · Curitiba / PR · (41)",
    group: "Regional Paraná (41)",
    icon: Store,
  },
  {
    id: "cd-01",
    label: "CD Logística & Montagem",
    description: "Unidade #06 · São Paulo / SP",
    group: "Logística",
    badge: "CD",
    icon: Truck,
  },
];

const DEMO_RICH_HTML = `
  <h3>Política de SLA e Provisionamento — Infraestrutura Cloud</h3>
  <p>Todos os ambientes de <strong>rede, bancos de dados, storage e observabilidade</strong> contam com ativação assistida nas regiões de <strong>São Paulo (11)</strong> e <strong>Paraná (41)</strong>.</p>
  <div class="rte-callout" data-callout="info">
    <p><strong>Operação contínua 24/7:</strong> A validação de certificados, regras WAF e replicação dos clusters (PostgreSQL HA, Redis e Object Storage) é executada automaticamente no provisionamento.</p>
  </div>
  <ul>
    <li><strong>API Gateways e Workers:</strong> provisionamento expresso em até 15 minutos em zonas de alta disponibilidade.</li>
    <li><strong>Clusters PostgreSQL e Storage:</strong> migração assistida com janela programada em até 48h após aprovação.</li>
  </ul>
  <table>
    <thead>
      <tr>
        <th>Região</th>
        <th>DDD</th>
        <th>SLA Ativação</th>
        <th>SLA Suporte</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>São Paulo, Ribeirão Preto, Campinas e Florianópolis (SC)</td>
        <td>(11)</td>
        <td>Até 15 min</td>
        <td>24/7 Crítico</td>
      </tr>
      <tr>
        <td>Curitiba e Região Metropolitana (PR)</td>
        <td>(41)</td>
        <td>Até 15 min</td>
        <td>24/7 Crítico</td>
      </tr>
    </tbody>
  </table>
`;

function BuggyPanel({ shouldCrash }: { shouldCrash: boolean }) {
  if (shouldCrash) {
    throw new Error(
      "Falha simulada ao carregar indicadores de expedição de equipamentos e acessórios.",
    );
  }
  return (
    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2.5">
      <CheckCircle2 size={16} className="shrink-0" />
      <span>
        Painel operacional ativo — 28 entregas de Produtos e Serviços roteirizadas hoje.
      </span>
    </div>
  );
}

/** Seções de demonstração da categoria "enterprise". Cada chave é o id da seção (âncora usada na showcase e em /components). */
export function useEnterpriseSections(): Record<string, React.ReactNode> {
  // Tenant Switcher & Scope Selector
  const [tenantModalOpen, setTenantModalOpen] = useState(false);
  const [currentTenantId, setCurrentTenantId] = useState<string | number>(1);
  const [changingTenantId, setChangingTenantId] = useState<string | number | null>(null);
  const [scopeId, setScopeId] = useState<string | number | null>(null);
  const [catalogCategory, setCatalogCategory] = useState("api-gateway");

  // CnpjLookupModal
  const [cnpjOpen, setCnpjOpen] = useState(false);
  const [lastRegisteredCompany, setLastRegisteredCompany] =
    useState<CnpjLookupFormData | null>(null);

  // ActiveTimerWidget
  const [timerRunning, setTimerRunning] = useState(true);
  const [timerElapsed, setTimerElapsed] = useState(1945);
  const [timerStart, setTimerStart] = useState<number | null>(() => Date.now());

  // ErrorBoundary
  const [crashPanel, setCrashPanel] = useState(false);

  // RBAC AccessGuard
  const [grantCommercialMargin, setGrantCommercialMargin] = useState(false);

  // CookieBanner preview
  const [cookiePreviewOpen, setCookiePreviewOpen] = useState(false);

  const currentTenant =
    DEMO_TENANTS.find((t) => t.id === currentTenantId) ?? DEMO_TENANTS[0];

  const handleSelectTenant = async (tenant: TenantItem) => {
    setChangingTenantId(tenant.id);
    await new Promise((r) => setTimeout(r, 350));
    setCurrentTenantId(tenant.id);
    setChangingTenantId(null);
    setTenantModalOpen(false);
    toast.success(`Sessão alterada para ${tenant.name}`);
  };

    return {
    "tenant-scope": (
<section id="tenant-scope">
          <SectionHeader
            label="Multi-Unidade & Escopo"
            title="TenantSwitcherModal, ScopeSelector & Select Árvore"
            description="Seletores de contexto de sessão, escopo hierárquico de parâmetros (Global vs. Unidade) e SelectField com modo árvore expansível."
          />

          <DemoCard
            id="tenant-switcher-demo"
            title="Troca de Unidade na Sessão + Escopo de Parâmetros"
            code={`import { useState } from "react";
import ScopeSelector from "@/components/ScopeSelector";
import TenantSwitcherModal, { TenantSwitcherTrigger } from "@/components/TenantSwitcherModal";

const [open, setOpen] = useState(false);
const [tenantId, setTenantId] = useState<string | number>(1);
const [scopeId, setScopeId] = useState<string | number | null>(null);

<div className="flex flex-wrap items-center gap-4">
  <TenantSwitcherTrigger currentTenant={currentTenant} onClick={() => setOpen(true)} />
  <ScopeSelector
    value={scopeId}
    onChange={setScopeId}
    options={scopes}
    globalLabel="Empresa (todas as unidades)"
  />
</div>
<TenantSwitcherModal
  open={open}
  onClose={() => setOpen(false)}
  tenants={tenants}
  currentTenantId={tenantId}
  onSelect={(tenant) => { setTenantId(tenant.id); setOpen(false); }}
/>`}
          >
            <div className="flex flex-wrap items-center gap-4">
              <TenantSwitcherTrigger
                currentTenant={currentTenant}
                onClick={() => setTenantModalOpen(true)}
              />

              <ScopeSelector
                value={scopeId}
                onChange={setScopeId}
                options={DEMO_SCOPES}
                globalLabel="Empresa (todas as filiais SP/PR)"
                sectionLabel="Filiais & Centros de Distribuição"
                inheritanceBadge={
                  scopeId !== null ? (
                    <Badge dot tone="info" size="xs">
                      Sobrescreve global
                    </Badge>
                  ) : (
                    <Badge dot tone="neutral" size="xs">
                      Padrão global
                    </Badge>
                  )
                }
              />
            </div>

            <div className="mt-5 max-w-sm">
              <SelectField
                label="Linha de Produto (SelectField displayMode='tree')"
                displayMode="tree"
                searchable
                clearable
                value={catalogCategory}
                onChange={setCatalogCategory}
                groupMeta={{
                  "Rede & Edge": { badge: "3" },
                  "Dados & Storage": { badge: "3" },
                  "Observabilidade & Segurança": { badge: "3" },
                }}
                options={[
                  {
                    value: "api-gateway",
                    label: "API Gateway Edge Node",
                    group: "Rede & Edge",
                    description: "L7 / WAF",
                  },
                  {
                    value: "load-balancer",
                    label: "Load Balancer Multi-AZ",
                    group: "Rede & Edge",
                  },
                  {
                    value: "cdn-global",
                    label: "CDN Edge Cache Global",
                    group: "Rede & Edge",
                  },
                  {
                    value: "object-storage",
                    label: "Object Storage S3 20TB",
                    group: "Dados & Storage",
                  },
                  {
                    value: "postgres-ha",
                    label: "PostgreSQL Cluster HA",
                    group: "Dados & Storage",
                  },
                  {
                    value: "redis-cluster",
                    label: "Redis Cache Gerenciado",
                    group: "Dados & Storage",
                  },
                  {
                    value: "apm-tracing",
                    label: "Observability APM & Tracing",
                    group: "Observabilidade & Segurança",
                  },
                  {
                    value: "log-analytics",
                    label: "Centralização de Logs & SIEM",
                    group: "Observabilidade & Segurança",
                  },
                  {
                    value: "enterprise-sso",
                    label: "Licença Enterprise SSO",
                    group: "Observabilidade & Segurança",
                  },
                ]}
              />
            </div>

            <TenantSwitcherModal
              open={tenantModalOpen}
              onClose={() => setTenantModalOpen(false)}
              tenants={DEMO_TENANTS}
              currentTenantId={currentTenantId}
              changingTenantId={changingTenantId}
              onSelect={handleSelectTenant}
            />
          </DemoCard>
        </section>
    ),
    "cnpj-smart-object": (
<section id="cnpj-smart-object">
          <SectionHeader
            label="Cadastros & Entidades"
            title="CnpjLookupModal (CNPJ Alfanumérico 2026) & SplitCounterBadge"
            description="Modal de consulta rápida compatível com o novo padrão alfanumérico de CNPJ (RFB 2026), pílula multi-segmento de alçadas/bloqueios e referências ricas de entidades."
          />

          <DemoCard
            id="cnpj-lookup-demo"
            title="Consulta Rápida por CNPJ + Indicadores de Alçada"
            code={`import { useState } from "react";
import Button from "@/components/Button";
import CnpjLookupModal from "@/components/CnpjLookupModal";

const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>Consultar CNPJ</Button>
<CnpjLookupModal
  open={open}
  onClose={() => setOpen(false)}
  onLookupCnpj={async (cnpj) => ({
    cnpj,
    legalName: "ACME CLOUD TECNOLOGIA LTDA",
    tradeName: "Acme Cloud",
    city: "São Paulo",
    state: "SP",
  })}
  onConfirm={(company) => console.log("Selecionado:", company.legalName)}
/>`}
          >
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-4">
                <Button onClick={() => setCnpjOpen(true)}>
                  Abrir Cadastro Rápido por CNPJ
                </Button>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">Alçadas do Pedido:</span>
                  <SplitCounterBadge approvedCount={2} blockedCount={1} />
                  <SplitCounterBadge approvedCount={3} blockedCount={0} />
                  <SplitCounterBadge
                    segments={[
                      { id: "ok", count: 14, label: "entregues", tone: "success", icon: CheckCircle2 },
                      { id: "transit", count: 5, label: "em rota", tone: "info", icon: Truck },
                      { id: "late", count: 1, label: "reagendada", tone: "warning", icon: Clock },
                    ]}
                  />
                </div>
              </div>

              {lastRegisteredCompany && (
                <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-xs">
                  <p className="font-semibold text-foreground">
                    Fornecedor homologado: {lastRegisteredCompany.legalName}
                  </p>
                  <p className="text-muted-foreground mt-0.5 font-mono tabular-nums">
                    CNPJ {lastRegisteredCompany.cnpj} · {lastRegisteredCompany.city}/
                    {lastRegisteredCompany.state}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-border">
                <SmartObject
                  kind="PEDIDO"
                  ref_id="PED-69042"
                  title="Licenciamento Enterprise · 250 Assentos"
                  status="approved"
                  summary="R$ 14.890,00 · São Paulo / SP"
                />
                <SmartObject
                  kind="PRODUTO"
                  ref_id="SKU-8841"
                  title="Módulo Fiscal & Conciliação Cloud"
                  status="approved"
                  summary="Plano Anual · Ativo"
                />
                <SmartObject
                  kind="NFE"
                  ref_id="NFE-109482"
                  title="Nota de Serviço · Unidade Curitiba"
                  status="done"
                  summary="Emitida · Lote #412"
                />
                <SmartObject
                  kind="FILA"
                  ref_id="JOB-310"
                  title="Sincronização ERP · Filiais Sul/Sudeste"
                  status="analyzing"
                  summary="Fila assíncrona · 74% concluído"
                />
              </div>
            </div>

            <CnpjLookupModal
              open={cnpjOpen}
              onClose={() => setCnpjOpen(false)}
              validateCheckDigits={false}
              cityOptions={[
                { id: 3550308, name: "São Paulo", state: "SP" },
                { id: 3543402, name: "Ribeirão Preto", state: "SP" },
                { id: 3509502, name: "Campinas", state: "SP" },
                { id: 4209102, name: "Joinville", state: "SC" },
                { id: 4106902, name: "Curitiba", state: "PR" },
              ]}
              onLookupCnpj={async (clean) => {
                await new Promise((r) => setTimeout(r, 450));
                return {
                  cnpj: clean,
                  legalName: "INDÚSTRIA NORTE DE equipamentos e acessórios LTDA",
                  tradeName: "Eletrônicos Norte Confort",
                  postalCode: "76801059",
                  street: "Avenida Sete de Setembro",
                  number: "2450",
                  neighborhood: "Centro",
                  city: "São Paulo",
                  state: "RO",
                };
              }}
              onConfirm={(data) => {
                setLastRegisteredCompany(data);
                toast.success(`Empresa "${data.legalName}" selecionada!`);
              }}
            />
          </DemoCard>
        </section>
    ),
    "viewer-timer": (
<section id="viewer-timer">
          <SectionHeader
            label="Conteúdo Sanitizado & Produtividade"
            title="RichTextViewer & ActiveTimerWidget"
            description="Renderizador seguro de HTML rico via Sanitizer API nativa (sem dangerouslySetInnerHTML) e cronômetro multitarefa colapsável."
          />

          <DemoCard
            id="rich-text-viewer-demo"
            title="RichTextViewer (.rte-viewer com suporte a tabelas e callouts)"
            code={`import RichTextViewer from "@/components/RichTextViewer";

const html = \`
  <h3>Política de SLA — Infraestrutura Cloud</h3>
  <p>Operação monitorada <strong>24/7</strong> com replicação multi-zona.</p>
\`;

<RichTextViewer html={html} maxHeight={210} />`}
          >
            <RichTextViewer html={DEMO_RICH_HTML} maxHeight={210} />
          </DemoCard>

          <DemoCard
            id="active-timer-demo"
            title="ActiveTimerWidget (Modo Inline para Demonstração)"
            code={`import { useState } from "react";
import ActiveTimerWidget from "@/components/ActiveTimerWidget";

const [running, setRunning] = useState(true);
const [elapsed, setElapsed] = useState(1945);
const [startedAt, setStartedAt] = useState<number | null>(() => Date.now());

<ActiveTimerWidget
  inline
  code="DEM-408"
  title="Migração de Cluster PostgreSQL HA"
  subtitle="Operações Cloud"
  running={running}
  elapsedSeconds={elapsed}
  startedAt={startedAt}
  onPause={() => { setRunning(false); setStartedAt(null); }}
  onResume={() => { setRunning(true); setStartedAt(Date.now()); }}
  onStop={(total) => console.log("Total (s):", total)}
/>`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <ActiveTimerWidget
                inline
                code="DEM-408"
                title="Migração de Cluster — PostgreSQL HA Multi-AZ"
                subtitle="Unidade Curitiba · (41)"
                running={timerRunning}
                elapsedSeconds={timerElapsed}
                startedAt={timerStart}
                onPause={() => {
                  if (timerStart != null) {
                    setTimerElapsed(
                      (prev) => prev + Math.floor((Date.now() - timerStart) / 1000),
                    );
                  }
                  setTimerStart(null);
                  setTimerRunning(false);
                }}
                onResume={() => {
                  setTimerStart(Date.now());
                  setTimerRunning(true);
                }}
                onStop={(total) => {
                  setTimerRunning(false);
                  setTimerStart(null);
                  toast.success(`Tempo registrado: ${Math.floor(total / 60)} min`);
                }}
                onOpenTask={() => toast("Abrindo atividade DEM-408")}
              />
            </div>
          </DemoCard>
        </section>
    ),
    "access-guard": (
      <section id="access-guard">
        <SectionHeader
          label="Controle de Acesso (RBAC)"
          title="AccessGuard & Can"
          description="Guarda declarativa de rotas, painéis e seções por tarefa RBAC, integrada ao AccessControlProvider e ao estado 403."
        />

        <DemoCard
          id="access-guard-demo"
          title="AccessGuard & AccessDeniedState (403)"
          code={`import { AccessGuard } from "@/components/AccessGuard";
import { AccessControlProvider } from "@/components/useAccessControl";

<AccessControlProvider initialTasks={["ANALYTICS.REPORTS.VIEW"]}>
  <AccessGuard
    task="ANALYTICS.REPORTS.VIEW"
    deniedProps={{
      resourceName: "Painel Financeiro Consolidado",
      homeLabel: "Voltar ao início",
    }}
  >
    <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-xs">
      Acesso autorizado ao relatório consolidado.
    </div>
  </AccessGuard>
</AccessControlProvider>`}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                size="sm"
                variant={grantCommercialMargin ? "primary" : "outline"}
                leftIcon={<ShieldAlert size={14} />}
                onClick={() => setGrantCommercialMargin((v) => !v)}
              >
                {grantCommercialMargin
                  ? "Permissão COMERCIAL.MARGEM concedida (Clique para revogar)"
                  : "Conceder permissão COMERCIAL.MARGEM"}
              </Button>
            </div>

            <AccessControlProvider
              initialTasks={grantCommercialMargin ? ["COMERCIAL.MARGEM.VIEW"] : []}
            >
              <AccessGuard
                task="COMERCIAL.MARGEM.VIEW"
                deniedProps={{
                  resourceName: "Painel de Margem & Comissões de Produtos",
                  onGoHome: () => setGrantCommercialMargin(true),
                  homeLabel: "Liberar acesso na demonstração",
                }}
              >
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-xs text-foreground">
                  <strong>Acesso autorizado:</strong> Margem consolidada da linha de Eletrônicos
                  &amp; Periféricos (SP/PR): <span className="font-mono font-bold">34,8%</span>.
                </div>
              </AccessGuard>
            </AccessControlProvider>
          </div>
        </DemoCard>

        <PropsTable
          rows={[
            ["task", "string", "—", "Identificador único da permissão exigida para renderizar os filhos."],
            ["anyOf / allOf", "string[]", "—", "Lista de permissões alternativas (OU) ou obrigatórias (E)."],
            ["deniedProps", "Partial<StateProps>", "—", "Personaliza o estado 403 exibido quando o acesso é negado."],
          ]}
        />
      </section>
    ),
    "error-boundary": (
      <section id="error-boundary">
        <SectionHeader
          label="Resiliência"
          title="ErrorBoundary"
          description="Isolamento de falhas de renderização por painel, com recuperação local sem derrubar o restante da página."
        />

        <DemoCard
          id="error-boundary-demo"
          title="ErrorBoundary com Recuperação Local"
          code={`import { useState } from "react";
import ErrorBoundary from "@/components/ErrorBoundary";

const [resetKey, setResetKey] = useState(0);

<ErrorBoundary
  resetKeys={[resetKey]}
  onReset={() => setResetKey((k) => k + 1)}
  showDetails
>
  <MetricsPanel />
</ErrorBoundary>`}
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={crashPanel ? "secondary" : "destructive"}
                leftIcon={<AlertTriangle size={14} />}
                onClick={() => setCrashPanel((v) => !v)}
              >
                {crashPanel ? "Restaurar estado normal" : "Simular erro no painel"}
              </Button>
            </div>

            <ErrorBoundary
              resetKeys={[crashPanel]}
              onReset={() => setCrashPanel(false)}
              showDetails
            >
              <BuggyPanel shouldCrash={crashPanel} />
            </ErrorBoundary>
          </div>
        </DemoCard>

        <PropsTable
          rows={[
            ["fallback", "ReactNode | ((err, reset) => ReactNode)", "—", "Interface alternativa exibida quando ocorre um erro de renderização."],
            ["resetKeys", "unknown[]", "—", "Quando qualquer valor muda, o boundary reinicia automaticamente."],
            ["onReset", "() => void", "—", "Callback executado ao acionar a recuperação."],
            ["showDetails", "boolean", "false", "Exibe a mensagem técnica do erro para depuração."],
          ]}
        />
      </section>
    ),
    "cookie-banner": (
      <section id="cookie-banner">
        <SectionHeader
          label="Privacidade & LGPD"
          title="CookieBanner"
          description="Banner responsivo de consentimento de cookies com aceite rápido, apenas essenciais ou personalização por categoria."
        />

        <DemoCard
          id="cookie-banner-demo"
          title="CookieBanner (Consentimento Granular LGPD)"
          code={`import { useState } from "react";
import CookieBanner from "@/components/CookieBanner";

const [open, setOpen] = useState(true);

<CookieBanner
  open={open}
  storageKey="acme_cookie_consent"
  policyHref="/privacidade"
  onConsentChange={(prefs) => {
    setOpen(false);
    console.log("Decisão:", prefs.decision);
  }}
/>`}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Cookie size={14} />}
              onClick={() => setCookiePreviewOpen((v) => !v)}
            >
              {cookiePreviewOpen ? "Ocultar CookieBanner" : "Exibir CookieBanner"}
            </Button>
            <span className="text-xs text-muted-foreground">
              Suporta aceite rápido, apenas essenciais ou personalização por categoria.
            </span>
          </div>

          <CookieBanner
            open={cookiePreviewOpen}
            storageKey="lopes_ui_demo_cookie_consent"
            policyHref="#cookie-banner-demo"
            onConsentChange={(prefs) => {
              setCookiePreviewOpen(false);
              toast.success(`Preferência salva: ${prefs.decision}`);
            }}
          />
        </DemoCard>

        <PropsTable
          rows={[
            ["storageKey", "string", "—", "Chave de persistência das preferências (sincronizada via useSyncExternalStore)."],
            ["allowCustomize", "boolean", "true", "Permite ao usuário escolher categorias individualmente."],
            ["onConsentChange", "(prefs) => void", "—", "Callback disparado ao salvar a escolha de consentimento."],
          ]}
        />
      </section>
    ),
  };
}

