"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  BarChart3,
  CreditCard,
  MousePointerClick,
  PanelTop,
  RotateCcw,
  SlidersHorizontal,
  Tag,
  TextCursorInput,
  ToggleRight,
} from "lucide-react";
import Alert, { type AlertAccent, type AlertVariant } from "@/components/Alert";
import Badge, { type BadgeSize, type BadgeVariant } from "@/components/Badge";
import Button, { type ButtonProps } from "@/components/Button";
import Card, {
  CardBody,
  CardFooter,
  CardHeader,
  type CardColor,
  type CardRadius,
  type CardShadow,
  type CardVariant,
} from "@/components/Card";
import CodeBlock from "@/components/CodeBlock";
import Progress, { type ProgressTone } from "@/components/Progress";
import Tabs from "@/components/Tabs";
import SelectField, { type SelectOption } from "@/components/form/SelectField";
import SliderField from "@/components/form/SliderField";
import Switch from "@/components/form/Switch";
import TextField from "@/components/form/TextField";

// ── Types & Defaults ──────────────────────────────────────────────────────────

type PlaygroundId =
  | "button"
  | "badge"
  | "alert"
  | "card"
  | "textField"
  | "tabs"
  | "switch"
  | "progress";

type ButtonVariantOption = NonNullable<ButtonProps["variant"]>;
type ControlSize = "sm" | "md" | "lg";
type PlaygroundTabsVariant = "pills" | "underline" | "segmented";

type ButtonState = {
  variant: ButtonVariantOption;
  size: ControlSize;
  loading: boolean;
  disabled: boolean;
  label: string;
};

type BadgeState = {
  variant: BadgeVariant;
  size: BadgeSize;
  dot: boolean;
  solid: boolean;
  label: string;
};

type AlertState = {
  variant: AlertVariant;
  accent: AlertAccent;
  dismissible: boolean;
  title: string;
  description: string;
};

type CardState = {
  variant: CardVariant;
  color: CardColor;
  shadow: CardShadow;
  radius: CardRadius;
  accent: boolean;
  hoverable: boolean;
};

type TextFieldState = {
  label: string;
  placeholder: string;
  size: ControlSize;
  required: boolean;
  disabled: boolean;
  error: string;
};

type TabsState = {
  variant: PlaygroundTabsVariant;
};

type SwitchState = {
  size: ControlSize;
  disabled: boolean;
  label: string;
  description: string;
};

type ProgressState = {
  value: number;
  tone: ProgressTone;
  striped: boolean;
  showValue: boolean;
};

const DEFAULT_BUTTON: ButtonState = {
  variant: "primary",
  size: "md",
  loading: false,
  disabled: false,
  label: "Salvar alterações",
};

const DEFAULT_BADGE: BadgeState = {
  variant: "primary",
  size: "md",
  dot: true,
  solid: false,
  label: "Em produção",
};

const DEFAULT_ALERT: AlertState = {
  variant: "info",
  accent: "left",
  dismissible: true,
  title: "Sincronização concluída",
  description: "Todos os registros do workspace foram atualizados com sucesso.",
};

const DEFAULT_CARD: CardState = {
  variant: "default",
  color: "primary",
  shadow: "sm",
  radius: "xl",
  accent: true,
  hoverable: true,
};

const DEFAULT_TEXT_FIELD: TextFieldState = {
  label: "E-mail corporativo",
  placeholder: "nome@empresa.com.br",
  size: "md",
  required: true,
  disabled: false,
  error: "",
};

const DEFAULT_TABS: TabsState = {
  variant: "pills",
};

const DEFAULT_SWITCH: SwitchState = {
  size: "md",
  disabled: false,
  label: "Notificações em tempo real",
  description: "Receba alertas imediatos sobre aprovações e eventos críticos.",
};

const DEFAULT_PROGRESS: ProgressState = {
  value: 68,
  tone: "primary",
  striped: false,
  showValue: true,
};

// ── Selector & Options Metadata ───────────────────────────────────────────────

const COMPONENTS: Array<{
  id: PlaygroundId;
  name: string;
  summary: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}> = [
  { id: "button", name: "Button", summary: "Ações primárias, estados de loading e variantes", icon: MousePointerClick },
  { id: "badge", name: "Badge", summary: "Etiquetas de status, indicadores e contadores", icon: Tag },
  { id: "alert", name: "Alert", summary: "Feedback contextual com destaque e descarte", icon: AlertCircle },
  { id: "card", name: "Card", summary: "Contêiner estruturado com sombra, raio e acento", icon: CreditCard },
  { id: "textField", name: "TextField", summary: "Campo de texto com validação, tamanhos e estado", icon: TextCursorInput },
  { id: "tabs", name: "Tabs", summary: "Navegação por abas em pills, underline ou segmented", icon: PanelTop },
  { id: "switch", name: "Switch", summary: "Alternador booleano acessível com descrição", icon: ToggleRight },
  { id: "progress", name: "Progress", summary: "Barra de progresso linear com tons e faixas", icon: BarChart3 },
];

const BUTTON_VARIANT_OPTIONS: SelectOption[] = [
  { value: "primary", label: "primary" },
  { value: "brand", label: "brand" },
  { value: "secondary", label: "secondary" },
  { value: "outline", label: "outline" },
  { value: "dashed", label: "dashed" },
  { value: "tonal", label: "tonal" },
  { value: "ghost", label: "ghost" },
  { value: "destructive", label: "destructive" },
  { value: "success", label: "success" },
  { value: "warning", label: "warning" },
  { value: "info", label: "info" },
  { value: "link", label: "link" },
];

const SIZE_OPTIONS: SelectOption[] = [
  { value: "sm", label: "sm" },
  { value: "md", label: "md" },
  { value: "lg", label: "lg" },
];

const BADGE_VARIANT_OPTIONS: SelectOption[] = [
  { value: "default", label: "default" },
  { value: "primary", label: "primary" },
  { value: "success", label: "success" },
  { value: "warning", label: "warning" },
  { value: "danger", label: "danger" },
  { value: "info", label: "info" },
  { value: "violet", label: "violet" },
  { value: "teal", label: "teal" },
  { value: "outline", label: "outline" },
];

const BADGE_SIZE_OPTIONS: SelectOption[] = [
  { value: "xs", label: "xs" },
  { value: "sm", label: "sm" },
  { value: "md", label: "md" },
  { value: "lg", label: "lg" },
];

const ALERT_VARIANT_OPTIONS: SelectOption[] = [
  { value: "info", label: "info" },
  { value: "tip", label: "tip" },
  { value: "success", label: "success" },
  { value: "warning", label: "warning" },
  { value: "danger", label: "danger" },
  { value: "neutral", label: "neutral" },
];

const ALERT_ACCENT_OPTIONS: SelectOption[] = [
  { value: "none", label: "none" },
  { value: "left", label: "left" },
  { value: "top", label: "top" },
];

const CARD_VARIANT_OPTIONS: SelectOption[] = [
  { value: "default", label: "default" },
  { value: "outlined", label: "outlined" },
  { value: "elevated", label: "elevated" },
  { value: "filled", label: "filled" },
  { value: "ghost", label: "ghost" },
];

const CARD_COLOR_OPTIONS: SelectOption[] = [
  { value: "default", label: "default" },
  { value: "primary", label: "primary" },
  { value: "success", label: "success" },
  { value: "warning", label: "warning" },
  { value: "danger", label: "danger" },
  { value: "info", label: "info" },
  { value: "violet", label: "violet" },
  { value: "pink", label: "pink" },
  { value: "teal", label: "teal" },
];

const CARD_SHADOW_OPTIONS: SelectOption[] = [
  { value: "none", label: "none" },
  { value: "sm", label: "sm" },
  { value: "md", label: "md" },
  { value: "lg", label: "lg" },
  { value: "xl", label: "xl" },
];

const CARD_RADIUS_OPTIONS: SelectOption[] = [
  { value: "none", label: "none" },
  { value: "sm", label: "sm" },
  { value: "md", label: "md" },
  { value: "lg", label: "lg" },
  { value: "xl", label: "xl" },
  { value: "2xl", label: "2xl" },
];

const TABS_VARIANT_OPTIONS: SelectOption[] = [
  { value: "pills", label: "pills" },
  { value: "underline", label: "underline" },
  { value: "segmented", label: "segmented" },
];

const PROGRESS_TONE_OPTIONS: SelectOption[] = [
  { value: "default", label: "default" },
  { value: "primary", label: "primary" },
  { value: "info", label: "info" },
  { value: "success", label: "success" },
  { value: "warning", label: "warning" },
  { value: "danger", label: "danger" },
];

// ── Code Generation Helpers ───────────────────────────────────────────────────

function quoteAttr(value: string): string {
  return JSON.stringify(value);
}

function formatPropsLines(props: string[]): string {
  if (props.length === 0) return "";
  return `\n${props.map((line) => `      ${line}`).join("\n")}\n    `;
}

// ── Page Component ────────────────────────────────────────────────────────────

export default function PlaygroundPage() {
  const [selected, setSelected] = useState<PlaygroundId>("button");

  const [buttonState, setButtonState] = useState<ButtonState>(DEFAULT_BUTTON);
  const [badgeState, setBadgeState] = useState<BadgeState>(DEFAULT_BADGE);
  const [alertState, setAlertState] = useState<AlertState>(DEFAULT_ALERT);
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [alertRenderKey, setAlertRenderKey] = useState(0);
  const [cardState, setCardState] = useState<CardState>(DEFAULT_CARD);
  const [textFieldState, setTextFieldState] = useState<TextFieldState>(DEFAULT_TEXT_FIELD);
  const [textFieldPreviewValue, setTextFieldPreviewValue] = useState("");
  const [tabsState, setTabsState] = useState<TabsState>(DEFAULT_TABS);
  const [switchState, setSwitchState] = useState<SwitchState>(DEFAULT_SWITCH);
  const [switchChecked, setSwitchChecked] = useState(true);
  const [progressState, setProgressState] = useState<ProgressState>(DEFAULT_PROGRESS);

  const activeMeta = COMPONENTS.find((c) => c.id === selected) ?? COMPONENTS[0];

  function handleReset() {
    switch (selected) {
      case "button":
        setButtonState(DEFAULT_BUTTON);
        break;
      case "badge":
        setBadgeState(DEFAULT_BADGE);
        break;
      case "alert":
        setAlertState(DEFAULT_ALERT);
        setAlertDismissed(false);
        setAlertRenderKey((k) => k + 1);
        break;
      case "card":
        setCardState(DEFAULT_CARD);
        break;
      case "textField":
        setTextFieldState(DEFAULT_TEXT_FIELD);
        setTextFieldPreviewValue("");
        break;
      case "tabs":
        setTabsState(DEFAULT_TABS);
        break;
      case "switch":
        setSwitchState(DEFAULT_SWITCH);
        setSwitchChecked(true);
        break;
      case "progress":
        setProgressState(DEFAULT_PROGRESS);
        break;
    }
  }

  const generatedCode = useMemo(() => {
    switch (selected) {
      case "button": {
        const props: string[] = [
          `variant=${quoteAttr(buttonState.variant)}`,
          `size=${quoteAttr(buttonState.size)}`,
        ];
        if (buttonState.loading) props.push("loading");
        if (buttonState.disabled) props.push("disabled");
        return `import { Button } from "lopes-ui";

export function Playground() {
  return (
    <Button${formatPropsLines(props)}>
      ${buttonState.label || "Botão"}
    </Button>
  );
}`;
      }
      case "badge": {
        const props: string[] = [
          `label=${quoteAttr(badgeState.label || "Status")}`,
          `variant=${quoteAttr(badgeState.variant)}`,
          `size=${quoteAttr(badgeState.size)}`,
        ];
        if (badgeState.dot) props.push("dot");
        if (badgeState.solid) props.push("solid");
        return `import { Badge } from "lopes-ui";

export function Playground() {
  return (
    <Badge${formatPropsLines(props)}/>
  );
}`;
      }
      case "alert": {
        const props: string[] = [
          `variant=${quoteAttr(alertState.variant)}`,
          `accent=${quoteAttr(alertState.accent)}`,
        ];
        if (alertState.dismissible) props.push("dismissible");
        if (alertState.title) props.push(`title=${quoteAttr(alertState.title)}`);
        if (alertState.description) props.push(`description=${quoteAttr(alertState.description)}`);
        return `import { Alert } from "lopes-ui";

export function Playground() {
  return (
    <Alert${formatPropsLines(props)}/>
  );
}`;
      }
      case "card": {
        const props: string[] = [
          `variant=${quoteAttr(cardState.variant)}`,
          `color=${quoteAttr(cardState.color)}`,
          `shadow=${quoteAttr(cardState.shadow)}`,
          `radius=${quoteAttr(cardState.radius)}`,
        ];
        if (cardState.accent) props.push("accent");
        if (cardState.hoverable) props.push("hoverable");
        return `import { Badge, Button, Card, CardBody, CardFooter, CardHeader } from "lopes-ui";

export function Playground() {
  return (
    <Card${formatPropsLines(props)}>
      <CardHeader
        title="Plano Enterprise"
        description="Faturamento anual com SLA dedicado e SSO corporativo."
        action={<Badge label="Ativo" variant="success" size="xs" dot />}
      />
      <CardBody className="pt-0 text-xs text-muted-foreground">
        Inclui auditoria completa, ambientes ilimitados e suporte prioritário 24/7.
      </CardBody>
      <CardFooter align="right" divider>
        <Button size="sm" variant="outline">
          Detalhes
        </Button>
        <Button size="sm" variant="primary">
          Gerenciar
        </Button>
      </CardFooter>
    </Card>
  );
}`;
      }
      case "textField": {
        const props: string[] = [];
        if (textFieldState.label) props.push(`label=${quoteAttr(textFieldState.label)}`);
        if (textFieldState.placeholder) props.push(`placeholder=${quoteAttr(textFieldState.placeholder)}`);
        props.push(`size=${quoteAttr(textFieldState.size)}`);
        if (textFieldState.required) props.push("required");
        if (textFieldState.disabled) props.push("disabled");
        if (textFieldState.error) props.push(`error=${quoteAttr(textFieldState.error)}`);
        return `import { TextField } from "lopes-ui";

export function Playground() {
  return (
    <TextField${formatPropsLines(props)}/>
  );
}`;
      }
      case "tabs": {
        return `import { Tabs } from "lopes-ui";

export function Playground() {
  return (
    <Tabs
      variant=${quoteAttr(tabsState.variant)}
      defaultValue="overview"
      items={[
        {
          value: "overview",
          label: "Visão Geral",
          content: <p className="text-sm text-muted-foreground">Resumo operacional e métricas do workspace.</p>,
        },
        {
          value: "members",
          label: "Membros",
          content: <p className="text-sm text-muted-foreground">Gerencie convites, papéis e permissões RBAC.</p>,
        },
        {
          value: "integrations",
          label: "Integrações",
          content: <p className="text-sm text-muted-foreground">Webhooks, chaves de API e conectores ativos.</p>,
        },
      ]}
    />
  );
}`;
      }
      case "switch": {
        const props: string[] = [
          `size=${quoteAttr(switchState.size)}`,
          "defaultChecked",
        ];
        if (switchState.disabled) props.push("disabled");
        if (switchState.label) props.push(`label=${quoteAttr(switchState.label)}`);
        if (switchState.description) props.push(`description=${quoteAttr(switchState.description)}`);
        return `import { Switch } from "lopes-ui";

export function Playground() {
  return (
    <Switch${formatPropsLines(props)}/>
  );
}`;
      }
      case "progress": {
        const props: string[] = [
          `value={${progressState.value}}`,
          `tone=${quoteAttr(progressState.tone)}`,
        ];
        if (progressState.striped) props.push("striped");
        if (progressState.showValue) props.push("showValue");
        return `import { Progress } from "lopes-ui";

export function Playground() {
  return (
    <Progress${formatPropsLines(props)}/>
  );
}`;
      }
    }
  }, [
    selected,
    buttonState,
    badgeState,
    alertState,
    cardState,
    textFieldState,
    tabsState,
    switchState,
    progressState,
  ]);

  return (
    <div className="space-y-8 pb-8">
      {/* 1. Component Selector Strip */}
      <section aria-label="Seleção de componente" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 data-toc="2" className="text-sm font-semibold tracking-tight text-foreground">
            Escolha um componente
          </h2>
          <span className="text-xs text-muted-foreground">
            {COMPONENTS.length} componentes interativos
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Componentes do playground"
          className="flex flex-wrap gap-2"
        >
          {COMPONENTS.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === selected;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelected(item.id)}
                className={[
                  "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  isActive
                    ? "border-brand bg-brand-soft text-brand-soft-foreground"
                    : "border-border bg-surface text-muted-foreground hover:border-border-strong hover:bg-surface-hover hover:text-foreground",
                ].join(" ")}
              >
                <Icon size={14} className="shrink-0" />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Workspace: Preview Canvas (7 cols) + Props Controls (5 cols) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Live Preview Canvas */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface lg:col-span-7">
          <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-muted/40 px-4 py-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground">{activeMeta.name}</span>
                <Badge label="Preview ao vivo" variant="neutral" size="xs" />
              </div>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">{activeMeta.summary}</p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              leftIcon={<RotateCcw size={13} />}
              onClick={handleReset}
            >
              Resetar
            </Button>
          </div>

          <div
            className="relative flex min-h-[300px] flex-1 items-center justify-center p-6 sm:p-8"
            style={{
              backgroundImage:
                "radial-gradient(color-mix(in srgb, var(--foreground) 12%, transparent) 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          >
            {selected === "button" && (
              <Button
                variant={buttonState.variant}
                size={buttonState.size}
                loading={buttonState.loading}
                disabled={buttonState.disabled}
              >
                {buttonState.label || "Botão"}
              </Button>
            )}

            {selected === "badge" && (
              <Badge
                label={badgeState.label || "Status"}
                variant={badgeState.variant}
                size={badgeState.size}
                dot={badgeState.dot}
                solid={badgeState.solid}
              />
            )}

            {selected === "alert" && (
              <div className="w-full max-w-lg">
                {alertDismissed ? (
                  <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-surface/90 p-6 text-center">
                    <p className="text-xs text-muted-foreground">
                      O alerta foi dispensado pelo botão de fechar.
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setAlertDismissed(false);
                        setAlertRenderKey((k) => k + 1);
                      }}
                    >
                      Exibir alerta novamente
                    </Button>
                  </div>
                ) : (
                  <Alert
                    key={alertRenderKey}
                    variant={alertState.variant}
                    accent={alertState.accent}
                    dismissible={alertState.dismissible}
                    title={alertState.title || undefined}
                    description={alertState.description || undefined}
                    onDismiss={() => setAlertDismissed(true)}
                  />
                )}
              </div>
            )}

            {selected === "card" && (
              <div className="w-full max-w-sm">
                <Card
                  variant={cardState.variant}
                  color={cardState.color}
                  shadow={cardState.shadow}
                  radius={cardState.radius}
                  accent={cardState.accent}
                  hoverable={cardState.hoverable}
                >
                  <CardHeader
                    title="Plano Enterprise"
                    description="Faturamento anual com SLA dedicado e SSO corporativo."
                    action={<Badge label="Ativo" variant="success" size="xs" dot />}
                  />
                  <CardBody className="pt-0 text-xs leading-relaxed text-muted-foreground">
                    Inclui auditoria completa, ambientes ilimitados e suporte prioritário 24/7.
                  </CardBody>
                  <CardFooter align="right" divider>
                    <Button size="sm" variant="outline">
                      Detalhes
                    </Button>
                    <Button size="sm" variant="primary">
                      Gerenciar
                    </Button>
                  </CardFooter>
                </Card>
              </div>
            )}

            {selected === "textField" && (
              <div className="w-full max-w-sm rounded-lg border border-border/70 bg-surface p-4 shadow-[var(--shadow-card)]">
                <TextField
                  label={textFieldState.label}
                  placeholder={textFieldState.placeholder}
                  size={textFieldState.size}
                  required={textFieldState.required}
                  disabled={textFieldState.disabled}
                  error={textFieldState.error || undefined}
                  value={textFieldPreviewValue}
                  onChange={(e) => setTextFieldPreviewValue(e.target.value)}
                />
              </div>
            )}

            {selected === "tabs" && (
              <div className="w-full max-w-md rounded-lg border border-border/70 bg-surface p-4 shadow-[var(--shadow-card)]">
                <Tabs
                  variant={tabsState.variant}
                  defaultValue="overview"
                  items={[
                    {
                      value: "overview",
                      label: "Visão Geral",
                      content: (
                        <p className="pt-2 text-xs leading-relaxed text-muted-foreground">
                          Resumo operacional, métricas de SLA e indicadores recentes do workspace.
                        </p>
                      ),
                    },
                    {
                      value: "members",
                      label: "Membros",
                      content: (
                        <p className="pt-2 text-xs leading-relaxed text-muted-foreground">
                          Gerencie convites pendentes, papéis da equipe e permissões RBAC.
                        </p>
                      ),
                    },
                    {
                      value: "integrations",
                      label: "Integrações",
                      content: (
                        <p className="pt-2 text-xs leading-relaxed text-muted-foreground">
                          Webhooks de saída, chaves de API e conectores sincronizados.
                        </p>
                      ),
                    },
                  ]}
                />
              </div>
            )}

            {selected === "switch" && (
              <div className="w-full max-w-sm rounded-lg border border-border/70 bg-surface p-4 shadow-[var(--shadow-card)]">
                <Switch
                  size={switchState.size}
                  disabled={switchState.disabled}
                  label={switchState.label}
                  description={switchState.description}
                  checked={switchChecked}
                  onChange={setSwitchChecked}
                />
              </div>
            )}

            {selected === "progress" && (
              <div className="w-full max-w-md rounded-lg border border-border/70 bg-surface p-5 shadow-[var(--shadow-card)]">
                <Progress
                  value={progressState.value}
                  tone={progressState.tone}
                  striped={progressState.striped}
                  showValue={progressState.showValue}
                  label="Importação de registros"
                />
              </div>
            )}
          </div>
        </div>

        {/* Live Props Controls Panel */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-border bg-surface-muted/40 px-4 py-3">
            <SlidersHorizontal size={14} className="text-muted-foreground" />
            <h3 className="text-sm font-semibold text-foreground">Propriedades</h3>
          </div>

          <div className="flex-1 space-y-4 p-4">
            {selected === "button" && (
              <>
                <SelectField
                  label="variant"
                  size="sm"
                  options={BUTTON_VARIANT_OPTIONS}
                  value={buttonState.variant}
                  onChange={(v) =>
                    setButtonState((prev) => ({ ...prev, variant: v as ButtonVariantOption }))
                  }
                />
                <SelectField
                  label="size"
                  size="sm"
                  options={SIZE_OPTIONS}
                  value={buttonState.size}
                  onChange={(v) =>
                    setButtonState((prev) => ({ ...prev, size: v as ControlSize }))
                  }
                />
                <TextField
                  label="label"
                  size="sm"
                  value={buttonState.label}
                  onChange={(e) =>
                    setButtonState((prev) => ({ ...prev, label: e.target.value }))
                  }
                />
                <div className="space-y-3 border-t border-border pt-3">
                  <Switch
                    size="sm"
                    label="loading"
                    description="Exibe spinner e bloqueia cliques repetidos."
                    checked={buttonState.loading}
                    onChange={(checked) =>
                      setButtonState((prev) => ({ ...prev, loading: checked }))
                    }
                  />
                  <Switch
                    size="sm"
                    label="disabled"
                    description="Desabilita a interação do botão."
                    checked={buttonState.disabled}
                    onChange={(checked) =>
                      setButtonState((prev) => ({ ...prev, disabled: checked }))
                    }
                  />
                </div>
              </>
            )}

            {selected === "badge" && (
              <>
                <SelectField
                  label="variant"
                  size="sm"
                  options={BADGE_VARIANT_OPTIONS}
                  value={badgeState.variant}
                  onChange={(v) =>
                    setBadgeState((prev) => ({ ...prev, variant: v as BadgeVariant }))
                  }
                />
                <SelectField
                  label="size"
                  size="sm"
                  options={BADGE_SIZE_OPTIONS}
                  value={badgeState.size}
                  onChange={(v) =>
                    setBadgeState((prev) => ({ ...prev, size: v as BadgeSize }))
                  }
                />
                <TextField
                  label="label"
                  size="sm"
                  value={badgeState.label}
                  onChange={(e) =>
                    setBadgeState((prev) => ({ ...prev, label: e.target.value }))
                  }
                />
                <div className="space-y-3 border-t border-border pt-3">
                  <Switch
                    size="sm"
                    label="dot"
                    description="Mostra indicador colorido antes do texto."
                    checked={badgeState.dot}
                    onChange={(checked) =>
                      setBadgeState((prev) => ({ ...prev, dot: checked }))
                    }
                  />
                  <Switch
                    size="sm"
                    label="solid"
                    description="Alterna para preenchimento sólido de alto contraste."
                    checked={badgeState.solid}
                    onChange={(checked) =>
                      setBadgeState((prev) => ({ ...prev, solid: checked }))
                    }
                  />
                </div>
              </>
            )}

            {selected === "alert" && (
              <>
                <SelectField
                  label="variant"
                  size="sm"
                  options={ALERT_VARIANT_OPTIONS}
                  value={alertState.variant}
                  onChange={(v) =>
                    setAlertState((prev) => ({ ...prev, variant: v as AlertVariant }))
                  }
                />
                <SelectField
                  label="accent"
                  size="sm"
                  options={ALERT_ACCENT_OPTIONS}
                  value={alertState.accent}
                  onChange={(v) =>
                    setAlertState((prev) => ({ ...prev, accent: v as AlertAccent }))
                  }
                />
                <TextField
                  label="title"
                  size="sm"
                  value={alertState.title}
                  onChange={(e) =>
                    setAlertState((prev) => ({ ...prev, title: e.target.value }))
                  }
                />
                <TextField
                  label="description"
                  size="sm"
                  value={alertState.description}
                  onChange={(e) =>
                    setAlertState((prev) => ({ ...prev, description: e.target.value }))
                  }
                />
                <div className="border-t border-border pt-3">
                  <Switch
                    size="sm"
                    label="dismissible"
                    description="Exibe o botão para dispensar o alerta."
                    checked={alertState.dismissible}
                    onChange={(checked) => {
                      setAlertState((prev) => ({ ...prev, dismissible: checked }));
                      if (alertDismissed) {
                        setAlertDismissed(false);
                        setAlertRenderKey((k) => k + 1);
                      }
                    }}
                  />
                </div>
              </>
            )}

            {selected === "card" && (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <SelectField
                    label="variant"
                    size="sm"
                    options={CARD_VARIANT_OPTIONS}
                    value={cardState.variant}
                    onChange={(v) =>
                      setCardState((prev) => ({ ...prev, variant: v as CardVariant }))
                    }
                  />
                  <SelectField
                    label="color"
                    size="sm"
                    options={CARD_COLOR_OPTIONS}
                    value={cardState.color}
                    onChange={(v) =>
                      setCardState((prev) => ({ ...prev, color: v as CardColor }))
                    }
                  />
                  <SelectField
                    label="shadow"
                    size="sm"
                    options={CARD_SHADOW_OPTIONS}
                    value={cardState.shadow}
                    onChange={(v) =>
                      setCardState((prev) => ({ ...prev, shadow: v as CardShadow }))
                    }
                  />
                  <SelectField
                    label="radius"
                    size="sm"
                    options={CARD_RADIUS_OPTIONS}
                    value={cardState.radius}
                    onChange={(v) =>
                      setCardState((prev) => ({ ...prev, radius: v as CardRadius }))
                    }
                  />
                </div>
                <div className="space-y-3 border-t border-border pt-3">
                  <Switch
                    size="sm"
                    label="accent"
                    description="Aplica destaque semântico na borda e superfície."
                    checked={cardState.accent}
                    onChange={(checked) =>
                      setCardState((prev) => ({ ...prev, accent: checked }))
                    }
                  />
                  <Switch
                    size="sm"
                    label="hoverable"
                    description="Eleva levemente o card ao passar o cursor."
                    checked={cardState.hoverable}
                    onChange={(checked) =>
                      setCardState((prev) => ({ ...prev, hoverable: checked }))
                    }
                  />
                </div>
              </>
            )}

            {selected === "textField" && (
              <>
                <TextField
                  label="label"
                  size="sm"
                  value={textFieldState.label}
                  onChange={(e) =>
                    setTextFieldState((prev) => ({ ...prev, label: e.target.value }))
                  }
                />
                <TextField
                  label="placeholder"
                  size="sm"
                  value={textFieldState.placeholder}
                  onChange={(e) =>
                    setTextFieldState((prev) => ({ ...prev, placeholder: e.target.value }))
                  }
                />
                <SelectField
                  label="size"
                  size="sm"
                  options={SIZE_OPTIONS}
                  value={textFieldState.size}
                  onChange={(v) =>
                    setTextFieldState((prev) => ({ ...prev, size: v as ControlSize }))
                  }
                />
                <TextField
                  label="error"
                  size="sm"
                  placeholder="Ex.: Informe um e-mail válido"
                  value={textFieldState.error}
                  onChange={(e) =>
                    setTextFieldState((prev) => ({ ...prev, error: e.target.value }))
                  }
                />
                <div className="space-y-3 border-t border-border pt-3">
                  <Switch
                    size="sm"
                    label="required"
                    description="Marca o campo como obrigatório."
                    checked={textFieldState.required}
                    onChange={(checked) =>
                      setTextFieldState((prev) => ({ ...prev, required: checked }))
                    }
                  />
                  <Switch
                    size="sm"
                    label="disabled"
                    description="Bloqueia a edição do input."
                    checked={textFieldState.disabled}
                    onChange={(checked) =>
                      setTextFieldState((prev) => ({ ...prev, disabled: checked }))
                    }
                  />
                </div>
              </>
            )}

            {selected === "tabs" && (
              <SelectField
                label="variant"
                size="sm"
                options={TABS_VARIANT_OPTIONS}
                value={tabsState.variant}
                onChange={(v) =>
                  setTabsState({ variant: v as PlaygroundTabsVariant })
                }
              />
            )}

            {selected === "switch" && (
              <>
                <SelectField
                  label="size"
                  size="sm"
                  options={SIZE_OPTIONS}
                  value={switchState.size}
                  onChange={(v) =>
                    setSwitchState((prev) => ({ ...prev, size: v as ControlSize }))
                  }
                />
                <TextField
                  label="label"
                  size="sm"
                  value={switchState.label}
                  onChange={(e) =>
                    setSwitchState((prev) => ({ ...prev, label: e.target.value }))
                  }
                />
                <TextField
                  label="description"
                  size="sm"
                  value={switchState.description}
                  onChange={(e) =>
                    setSwitchState((prev) => ({ ...prev, description: e.target.value }))
                  }
                />
                <div className="border-t border-border pt-3">
                  <Switch
                    size="sm"
                    label="disabled"
                    description="Impede a alteração de estado do controle."
                    checked={switchState.disabled}
                    onChange={(checked) =>
                      setSwitchState((prev) => ({ ...prev, disabled: checked }))
                    }
                  />
                </div>
              </>
            )}

            {selected === "progress" && (
              <>
                <SliderField
                  label="value"
                  min={0}
                  max={100}
                  step={1}
                  value={progressState.value}
                  formatValue={(v) => `${v}%`}
                  onChange={(value) =>
                    setProgressState((prev) => ({ ...prev, value }))
                  }
                />
                <SelectField
                  label="tone"
                  size="sm"
                  options={PROGRESS_TONE_OPTIONS}
                  value={progressState.tone}
                  onChange={(v) =>
                    setProgressState((prev) => ({ ...prev, tone: v as ProgressTone }))
                  }
                />
                <div className="space-y-3 border-t border-border pt-3">
                  <Switch
                    size="sm"
                    label="striped"
                    description="Adiciona padrão diagonal na barra preenchida."
                    checked={progressState.striped}
                    onChange={(checked) =>
                      setProgressState((prev) => ({ ...prev, striped: checked }))
                    }
                  />
                  <Switch
                    size="sm"
                    label="showValue"
                    description="Exibe a porcentagem calculada ao lado do rótulo."
                    checked={progressState.showValue}
                    onChange={(checked) =>
                      setProgressState((prev) => ({ ...prev, showValue: checked }))
                    }
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 3. Live Generated TSX Code */}
      <section id="codigo-gerado" className="scroll-mt-20 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 data-toc="2" className="text-sm font-semibold tracking-tight text-foreground">
            Código TSX gerado
          </h2>
          <span className="text-xs text-muted-foreground">
            Atualizado automaticamente conforme as props selecionadas
          </span>
        </div>
        <CodeBlock filename="Playground.tsx" language="tsx" lineNumbers code={generatedCode} />
      </section>
    </div>
  );
}
