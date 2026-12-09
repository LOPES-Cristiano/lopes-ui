"use client";

import React from "react";
import { Plus, Star, Save, Trash2, LayoutDashboard, ShoppingCart, Mail, BarChart2, Users, BookOpen, Settings, Cpu, Code2, Rocket, MousePointer2, FileText, Bell, HelpCircle, LogOut, Home as HomeIcon, Tag as TagIcon, ShoppingBag, Copy, Lock as LockIcon } from "lucide-react";
import Badge from "@/components/Badge";
import Accordion from "@/components/Accordion";
import Breadcrumb from "@/components/Breadcrumb";
import CommandMenu from "@/components/CommandMenu";
import AppLauncher, { type AppItem } from "@/components/AppLauncher";
import PageHeader from "@/components/PageHeader";
import Sidebar from "@/components/Sidebar";
import SplitPane from "@/components/SplitPane";
import CodeBlock from "@/components/CodeBlock";
import Button from "@/components/Button";
import toast from "@/components/Toast";
import ShortcutHint from "@/components/ShortcutHint";
import Tabs from "@/components/Tabs";
import Pagination from "@/components/Pagination";
import Collapsible, { CollapsibleTrigger, CollapsibleContent } from "@/components/Collapsible";
import Separator from "@/components/Separator";
import ScrollArea from "@/components/ScrollArea";
import Kbd, { KbdGroup } from "@/components/Kbd";
import Dock from "@/components/Dock";
import TableOfContents from "@/components/TableOfContents";
import { SectionHeader, DemoCard, PropsTable } from "@/app/showcase/_shared";
import { SORTED_REGISTRY } from "@/app/components/registry";
import Footer from "@/components/Footer";

const DEMO_APPS: AppItem[] = [
  { id: "hub",     label: "Project Hub",    icon: LayoutDashboard, color: "indigo",  category: "Core",        href: "#" },
  { id: "pdv",     label: "PDV",            icon: ShoppingCart,    color: "emerald", category: "Comercial",   href: "#" },
  { id: "erp",     label: "ERP",            icon: Cpu,             color: "blue",    category: "Core",        href: "#" },
  { id: "email",   label: "E-mail Corp.",   icon: Mail,            color: "amber",   category: "Comunicação", href: "#", badge: "Novo" },
  { id: "reports", label: "Relatórios",     icon: BarChart2,       color: "violet",  category: "Analytics",   href: "#" },
  { id: "users",   label: "Usuários",       icon: Users,           color: "pink",    category: "Core",        href: "#" },
  { id: "docs",    label: "Documentação",   icon: BookOpen,        color: "teal",    category: "Suporte",     href: "#", external: true },
  { id: "settings",label: "Configurações",  icon: Settings,        color: "zinc",    category: "Core",        href: "#" },
];

function QuickActionsPreview() {
  const [open, setOpen] = React.useState(false);
  const [hovered, setHovered] = React.useState<string | null>(null);
  const actions = [
    { id: "new",    label: "Novo",     icon: <Plus className="w-4 h-4" />,      onClick: () => toast("Novo") },
    { id: "save",   label: "Salvar",   icon: <Save className="w-4 h-4" />,      onClick: () => toast("Salvo") },
    { id: "star",   label: "Favorito", icon: <Star className="w-4 h-4" />,      onClick: () => toast("Favoritado") },
    { id: "delete", label: "Excluir",  icon: <Trash2 className="w-4 h-4" />,    onClick: () => toast.error("Excluído") },
  ];
  return (
    <div className="flex flex-col items-center gap-2">
      <div className={["flex flex-col-reverse gap-2 transition-opacity duration-200", open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"].join(" ")}>
        {actions.map((a) => (
          <div key={a.id} className="relative flex items-center justify-end gap-2">
            {hovered === a.id && (
              <span className="absolute right-10 whitespace-nowrap rounded-[var(--radius-control)] bg-primary text-primary-foreground text-xs px-2 py-1">
                {a.label}
              </span>
            )}
            <button
              type="button"
              aria-label={a.label}
              onClick={() => { a.onClick(); setOpen(false); }}
              onMouseEnter={() => setHovered(a.id)}
              onMouseLeave={() => setHovered(null)}
              className="w-9 h-9 rounded-full shadow-md flex items-center justify-center cursor-pointer bg-surface border border-border text-foreground hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-[background-color,transform] active:scale-95"
            >
              {a.icon}
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        aria-label={open ? "Fechar" : "Abrir"}
        onClick={() => setOpen((v) => !v)}
        className={["w-11 h-11 rounded-full shadow-lg flex items-center justify-center cursor-pointer bg-primary text-primary-foreground hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-[background-color,transform] duration-200", open ? "rotate-45" : ""].join(" ")}
      >
        <Plus className="w-5 h-5" />
      </button>
    </div>
  );
}

/** Seções de demonstração da categoria "navigation". Cada chave é o id da seção (âncora usada na showcase e em /components). */
export function useNavigationSections(): Record<string, React.ReactNode> {
    return {
    "accordion": (
<section id="accordion" className="space-y-10 pb-10 sm:pb-14">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Accordion</h2>
              <p className="mt-1 text-muted-foreground">Lista colapsável com animação suave, variantes e suporte a múltiplos abertos.</p>
            </div>

            {/* Default */}
            <DemoCard
              id="accordion-default"
              title="Default"
              code={`import Accordion from "@/components/Accordion";

<Accordion
  variant="bordered"
  items={[
    {
      title: "Como configurar SSO corporativo?",
      content: "Acesse Segurança > SAML 2.0 e informe o XML de metadados do provedor.",
      defaultOpen: true,
    },
    {
      title: "Quais regiões estão disponíveis?",
      content: "Operamos clusters dedicados em sa-east-1, us-east-1 e eu-west-1.",
    },
  ]}
/>`}
            >
              <Accordion
                items={[
                  { title: "O que é o Lopes UI?", content: "É uma biblioteca de componentes React construída com Next.js e Tailwind CSS." },
                  { title: "Posso usar em produção?", content: "Sim! Todos os componentes são acessíveis e foram projetados pensando em produção.", defaultOpen: true },
                  { title: "Como instalar?", content: "Clone o repositório e instale as dependências com npm install." },
                  { title: "Suporte a dark mode?", content: "Em breve.", disabled: true },
                ]}
              />
            </DemoCard>

            {/* Variants */}
            <div id="accordion-variants" className="space-y-6">
              <h3 className="text-lg font-semibold text-foreground">Variantes</h3>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase mb-2">bordered</p>
                  <Accordion
                    variant="bordered"
                    items={[
                      { title: "Item 1", content: "Conteúdo do item 1." },
                      { title: "Item 2", content: "Conteúdo do item 2." },
                      { title: "Item 3", content: "Conteúdo do item 3." },
                    ]}
                  />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase mb-2">separated</p>
                  <Accordion
                    variant="separated"
                    items={[
                      { title: "Item 1", content: "Conteúdo do item 1." },
                      { title: "Item 2", content: "Conteúdo do item 2.", defaultOpen: true },
                      { title: "Item 3", content: "Conteúdo do item 3." },
                    ]}
                  />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase mb-2">default + multiple</p>
                  <Accordion
                    multiple
                    items={[
                      { title: "Abre junto", content: "Pode abrir vários ao mesmo tempo." },
                      { title: "Outro item", content: "Aberto independente.", defaultOpen: true },
                      { title: "Mais um", content: "Todos podem ficar abertos." },
                    ]}
                  />
                </div>
              </div>
            </div>

            <div id="accordion-props" className="space-y-4">
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground">Accordion</h4>
                <PropsTable rows={[
                  ["items",       "AccordionItem[]",                         "—",         "Lista de painéis"],
                  ["multiple",    "boolean",                                 "false",     "Permite múltiplos painéis abertos ao mesmo tempo"],
                  ["variant",     "'default'|'bordered'|'separated'",        "'default'", "Estilo visual"],
                  ["size",        "'sm'|'md'|'lg'",                          "'md'",      "Densidade dos painéis"],
                  ["className",   "string",                                   "—",         "Classes adicionais"],
                  ["componentId", "string",                                   "—",         "Identificador de controle de acesso"],
                ]} />
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground">AccordionItem</h4>
                <PropsTable rows={[
                  ["title",       "string",           "—",      "Título do painél (obrigatório)"],
                  ["content",     "ReactNode",        "—",      "Conteúdo do painél (obrigatório)"],
                  ["id",          "string",           "—",      "Identificador único"],
                  ["subtitle",    "string",           "—",      "Texto secundário exibido à direita do título"],
                  ["icon",        "LucideIcon",       "—",      "Ícone exibido antes do título"],
                  ["badge",       "string | number",  "—",      "Badge exibida após o título"],
                  ["disabled",    "boolean",          "false",  "Desabilita o painél"],
                  ["defaultOpen", "boolean",          "false",  "Aberto por padrão"],
                ]} />
              </div>
              <CodeBlock code={`import Accordion from "@/components/Accordion";

<Accordion
  variant="bordered"
  multiple
  items={[
    { title: "Pergunta 1", content: "Resposta 1", defaultOpen: true },
    { title: "Pergunta 2", content: "Resposta 2", disabled: true },
  ]}
/>`} />
            </div>
          </section>
    ),
    "app-launcher": (
<section id="app-launcher" className="space-y-10 pb-10 sm:pb-14">
            <SectionHeader
              label="Lançador"
              title="App Launcher"
              description="Grade de acesso rápido a aplicações e módulos do portal. Suporta busca, agrupamento por categoria, atalhos externos e marcadores de novidade."
            />

            <DemoCard
              id="app-launcher-basic"
              title="Grade básica (4 colunas)"
              code={`import AppLauncher from "@/components/AppLauncher";

<AppLauncher columns={4} apps={apps} />`}
            >
              <div className="p-6">
                <AppLauncher
                  columns={4}
                  apps={DEMO_APPS}
                />
              </div>
            </DemoCard>

            <DemoCard
              id="app-launcher-search"
              title="Com busca e tamanho sm"
              code={`import AppLauncher from "@/components/AppLauncher";

<AppLauncher
  apps={apps}
  searchable
  columns={5}
  size="sm"
/>`}
            >
              <div className="p-6">
                <AppLauncher
                  apps={DEMO_APPS}
                  searchable
                  columns={5}
                  size="sm"
                />
              </div>
            </DemoCard>

            <DemoCard
              id="app-launcher-grouped"
              title="Agrupado por categoria"
              code={`import AppLauncher from "@/components/AppLauncher";

<AppLauncher
  apps={apps}
  grouped
  columns={4}
/>`}
            >
              <div className="p-6">
                <AppLauncher
                  apps={DEMO_APPS}
                  grouped
                  columns={4}
                />
              </div>
            </DemoCard>

            <div id="app-launcher-props" className="space-y-4">
              <h3 className="text-base font-semibold text-foreground">Props</h3>
              <PropsTable rows={[
                ["apps",            "AppItem[]",                        "[]",        "Lista de aplicações a exibir"],
                ["columns",         "2|3|4|5|6|'auto'",                 "4",         "Número de colunas na grade"],
                ["size",            "'sm'|'md'|'lg'",                  "'md'",      "Tamanho dos cards"],
                ["searchable",      "boolean",                          "auto (>6)", "Exibe campo de busca"],
                ["grouped",         "boolean",                          "false",     "Agrupa apps por category"],
                ["showDescription", "boolean",                          "false",     "Exibe descrição abaixo do label"],
                ["title",           "string",                           "—",         "Título opcional acima da grade"],
                ["className",       "string",                           "—",         "Classe extra no container"],
              ]} />
              <h3 className="text-base font-semibold text-foreground mt-6">AppItem</h3>
              <PropsTable rows={[
                ["id",          "string",         "—",      "Identificador único"],
                ["label",       "string",         "—",      "Nome da aplicação"],
                ["description", "string",         "—",      "Descrição curta (exibe com showDescription)"],
                ["icon",        "LucideIcon",     "—",      "Ícone Lucide"],
                ["logoUrl",     "string",         "—",      "URL de logo (substitui icon/initials)"],
                ["initials",    "string",         "—",      "Sigla fallback (até 2 chars)"],
                ["href",        "string",         "—",      "Link de navegação"],
                ["onClick",     "() => void",     "—",      "Handler de clique (alternativa a href)"],
                ["badge",       "string",         "—",      "Marcador exibido no canto do card"],
                ["category",    "string",         "—",      "Categoria para agrupamento"],
                ["color",       "string",         "'zinc'", "Cor do avatar (10 opções)"],
                ["disabled",    "boolean",        "false",  "Desativa o card"],
                ["external",    "boolean",        "false",  "Abre link em nova aba com ícone externo"],
              ]} />
            </div>
          </section>
    ),
    "breadcrumb": (
<section id="breadcrumb" className="space-y-10 pb-10 sm:pb-14">
            <SectionHeader
              label="Navegação"
              title="Breadcrumb"
              description="Trilha de navegação hierárquica. Suporta separadores configuráveis, ícones, home-icon, e colapso automático de caminhos longos."
            />

            {/* Separadores */}
            <DemoCard
              id="breadcrumb-separators"
              title="Separadores"
              code={`import Breadcrumb from "@/components/Breadcrumb";

<Breadcrumb
  separator="chevron"
  items={[
    { label: "Início", href: "/" },
    { label: "Workspaces", href: "/workspaces" },
    { label: "Integrações", href: "/workspaces/integrations" },
    { label: "Webhooks" },
  ]}
/>`}
            >
              <div className="space-y-5">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground mb-2">chevron (padrão)</p>
                  <Breadcrumb
                    items={[
                      { label: "Início",    href: "#" },
                      { label: "Produtos",  href: "#" },
                      { label: "Categoria", href: "#" },
                      { label: "Item atual" },
                    ]}
                  />
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground mb-2">slash</p>
                  <Breadcrumb
                    separator="slash"
                    items={[
                      { label: "Início",    href: "#" },
                      { label: "Produtos",  href: "#" },
                      { label: "Categoria", href: "#" },
                      { label: "Item atual" },
                    ]}
                  />
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground mb-2">dot</p>
                  <Breadcrumb
                    separator="dot"
                    items={[
                      { label: "Início",    href: "#" },
                      { label: "Produtos",  href: "#" },
                      { label: "Categoria", href: "#" },
                      { label: "Item atual" },
                    ]}
                  />
                </div>
              </div>
            </DemoCard>

            {/* Home icon */}
            <DemoCard
              id="breadcrumb-home"
              title="Com homeIcon"
              code={`import Breadcrumb from "@/components/Breadcrumb";

<Breadcrumb
  homeIcon
  items={[
    { label: "Início", href: "#" },
    { label: "Dashboard", href: "#" },
    { label: "Relatórios", href: "#" },
    { label: "Vendas Q4" },
  ]}
/>`}
            >
              <div className="space-y-4">
                <Breadcrumb
                  homeIcon
                  items={[
                    { label: "Início",    href: "#" },
                    { label: "Dashboard", href: "#" },
                    { label: "Relatórios", href: "#" },
                    { label: "Vendas Q4" },
                  ]}
                />
                <Breadcrumb
                  homeIcon
                  separator="slash"
                  items={[
                    { label: "Início",    href: "#" },
                    { label: "Configurações", href: "#" },
                    { label: "Conta" },
                  ]}
                />
              </div>
            </DemoCard>

            {/* Ícones em itens */}
            <DemoCard
              id="breadcrumb-icons"
              title="Com ícones nos itens"
              code={`import Breadcrumb from "@/components/Breadcrumb";
import { Home, Folder, FileText } from "lucide-react";

<Breadcrumb
  items={[
    { label: "Início", href: "#", icon: Home },
    { label: "Projetos", href: "#", icon: Folder },
    { label: "Especificação", icon: FileText },
  ]}
/>`}
            >
              <Breadcrumb
                items={[
                  { label: "Início",     href: "#", icon: HomeIcon },
                  { label: "Loja",       href: "#", icon: ShoppingBag },
                  { label: "Roupas",     href: "#", icon: TagIcon },
                  { label: "Camisetas" },
                ]}
              />
            </DemoCard>

            {/* Colapso */}
            <DemoCard
              id="breadcrumb-collapse"
              title="Colapso automático (maxItems)"
              code={`import Breadcrumb from "@/components/Breadcrumb";

<Breadcrumb
  maxItems={3}
  items={[
    { label: "Início", href: "#" },
    { label: "Documentos", href: "#" },
    { label: "Projetos", href: "#" },
    { label: "2026", href: "#" },
    { label: "Relatório Final" },
  ]}
/>`}
            >
              <div className="space-y-4">
                <p className="text-xs text-muted-foreground">maxItems=3 — clique em … para expandir</p>
                <Breadcrumb
                  maxItems={3}
                  items={[
                    { label: "Início",        href: "#" },
                    { label: "Documentos",    href: "#" },
                    { label: "Projetos",      href: "#" },
                    { label: "2025",          href: "#" },
                    { label: "Q4",            href: "#" },
                    { label: "Relatório Final" },
                  ]}
                />
              </div>
            </DemoCard>

            {/* Sem links */}
            <DemoCard
              id="breadcrumb-no-links"
              title="Sem links (só texto)"
              code={`import Breadcrumb from "@/components/Breadcrumb";

<Breadcrumb
  items={[
    { label: "Organização" },
    { label: "Engenharia" },
    { label: "Plataforma" },
    { label: "Core API" },
  ]}
/>`}
            >
              <Breadcrumb
                items={[
                  { label: "Empresa" },
                  { label: "Departamento" },
                  { label: "Equipe" },
                  { label: "Você" },
                ]}
              />
            </DemoCard>

            {/* Props */}
            <div id="breadcrumb-props" className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground">Props — Breadcrumb</h3>
              <PropsTable rows={[
                ["items",     "BreadcrumbItem[]",            "—",          "Lista de itens do breadcrumb"],
                ["separator", "'chevron'|'slash'|'dot'",     "'chevron'",  "Separador entre os itens"],
                ["homeIcon",  "boolean",                     "false",      "Substitui o primeiro item por ícone Home"],
                ["maxItems",  "number",                      "—",          "Colapsa itens do meio quando excede esse total"],
                ["className", "string",                      "—",          "Classes CSS extras no <nav>"],
              ]} />
              <h3 className="text-sm font-semibold text-foreground mt-4">Props — BreadcrumbItem</h3>
              <PropsTable rows={[
                ["label",     "string",                      "—",          "Texto do item"],
                ["href",      "string",                      "—",          "URL do link (omitir = sem link)"],
                ["icon",      "LucideIcon",                  "—",          "Ícone à esquerda do label"],
                ["separator", "BreadcrumbSeparator",         "—",          "Sobrescreve separador antes deste item"],
              ]} />
            </div>
          </section>
    ),
    "command-menu": (
<section id="command-menu" className="space-y-10 pb-10 sm:pb-14">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Command Menu</h2>
              <p className="mt-1 text-muted-foreground">Paleta de comandos com pesquisa, grupos e atalhos de teclado. Substitui o campo de busca no Header.</p>
            </div>

            {/* Trigger */}
            <DemoCard
              id="command-basic"
              title="Demo interativo"
              code={`import CommandMenu from "@/components/CommandMenu";
import { LayoutDashboard, Settings, LogOut } from "lucide-react";

<CommandMenu
  triggerLabel="Buscar..."
  items={[
    { id: "dash", label: "Dashboard", icon: LayoutDashboard, href: "/dashboard", group: "Navegação" },
    { id: "settings", label: "Configurações", icon: Settings, onSelect: () => {}, group: "Ações", shortcut: "⌘S" },
    { id: "logout", label: "Sair", icon: LogOut, onSelect: () => {}, group: "Ações" },
  ]}
/>`}
            >
              <p className="text-sm text-muted-foreground mb-4">Clique no botão ou pressione <kbd className="rounded-[var(--radius-control)] border border-border bg-surface-muted px-1.5 py-0.5 text-xs font-medium text-foreground">Ctrl+K</kbd> para abrir.</p>
              <div className="flex items-center gap-4">
                <CommandMenu
                  triggerLabel="Buscar..."
                  items={[
                    // Navegação
                    { id: "nav-home",     label: "Home",            icon: LayoutDashboard, href: "/#overview",   group: "Navegação" },
                    { id: "nav-dash",     label: "Dashboard",       icon: LayoutDashboard,href: "/#header",     group: "Navegação", description: "Painel principal" },
                    { id: "nav-docs",     label: "Documentação",    icon: BookOpen,      href: "/#install",    group: "Navegação", keywords: ["docs", "install"] },
                    { id: "nav-api",      label: "API Reference",   icon: Code2,         href: "/#forms",      group: "Navegação", description: "Todos os campos de formulário" },
                    { id: "nav-rocket",   label: "Getting Started", icon: Rocket,        href: "/#install",    group: "Navegação", shortcut: "⌘G" },
                    // Componentes
                    { id: "cmp-button",   label: "Button",          icon: MousePointer2, href: "/#button",     group: "Componentes" },
                    { id: "cmp-forms",    label: "Forms",           icon: FileText,      href: "/#forms",      group: "Componentes", description: "TextField, DateField, Switch…" },
                    { id: "cmp-avatar",   label: "Avatar",          icon: Users,         href: "/#avatars",    group: "Componentes" },
                    { id: "cmp-badge",    label: "Badge",           icon: Star,          href: "/#badges",     group: "Componentes" },
                    { id: "cmp-alert",    label: "Alert",           icon: Bell,          href: "/#alerts",     group: "Componentes" },
                    { id: "cmp-accordion",label: "Accordion",       icon: BarChart2,     href: "/#accordion",  group: "Componentes" },
                    // Ações
                    { id: "act-settings", label: "Configurações",   icon: Settings,      onSelect: () => toast("Configurações abertas"),  group: "Ações", shortcut: "⌘S" },
                    { id: "act-help",     label: "Suporte",         icon: HelpCircle,    onSelect: () => toast("Abrindo suporte…"),       group: "Ações" },
                    { id: "act-logout",   label: "Sair",            icon: LogOut,        onSelect: () => toast.error("Desconectado."),    group: "Ações", keywords: ["logout", "exit"] },
                  ]}
                />
              </div>
            </DemoCard>

            {/* Groups */}
            <div id="command-groups" className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Estrutura dos itens</h3>
              <PropsTable rows={[
                ["id",          "string",      "—",     "Identificador único do item"],
                ["label",       "string",      "—",     "Texto principal exibido"],
                ["description", "string",      "—",     "Texto secundário abaixo do label"],
                ["icon",        "LucideIcon",  "—",     "Ícone exibido na badge quadrada"],
                ["shortcut",    "string",      "—",     "Atalho exibido à direita (ex: ⌘P)"],
                ["onSelect",    "() => void",  "—",     "Callback ao selecionar o item"],
                ["href",        "string",      "—",     "URL para navegar (interno ou externo)"],
                ["group",       "string",      "—",     "Cabeçalho do grupo. Itens sem grupo ficam no topo"],
                ["keywords",    "string[]",    "[]",    "Palavras extras para a busca"],
                ["disabled",    "boolean",     "false", "Desabilita o item (oculto na busca)"],
                ["componentId", "string",      "—",     "data-component-id para controle de acesso"],
              ]} />
            </div>

            <div id="command-code">
              <CodeBlock filename="CommandMenu.tsx" language="tsx" code={`import CommandMenu, { type CommandItem } from "@/components/CommandMenu";
import { Settings, LogOut, LayoutDashboard } from "lucide-react";

const COMMANDS: CommandItem[] = [
  // Pressione Ctrl+K / ⌘K para abrir
  { id: "dash",     label: "Dashboard",    icon: LayoutDashboard, href: "/dashboard",        group: "Navegação" },
  { id: "settings",label: "Configurações", icon: Settings,        onSelect: openSettings,   group: "Ações",     shortcut: "⌘S" },
  { id: "logout",  label: "Sair",         icon: LogOut,          onSelect: handleLogout,   group: "Ações" },
];

// Usar no Header como prop search={}:
<Header search={<CommandMenu items={COMMANDS} triggerLabel="Buscar..." />} />

// Ou standalone:
<CommandMenu items={COMMANDS} className="w-64" />`} />
            </div>
          </section>
    ),
    "header": (
<section id="header">
            <SectionHeader
              label="Header & Nav"
              title="Header"
              description="Header modular com slots para Brand, Nav, Search e Profile. A navegação suporta até 3 níveis de dropdown por hover."
            />

            <DemoCard
              id="header-slots"
              title="Estrutura de slots"
              code={`import Header from "@/components/Header";

<Header
  brand={<span className="font-bold">Acme Cloud</span>}
  nav={<nav className="flex gap-4 text-sm"><a href="#">Dashboard</a><a href="#">Projetos</a></nav>}
  actions={<Button size="sm">Novo Projeto</Button>}
/>`}
            >
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>O <code className="bg-surface-muted text-foreground px-1.5 py-0.5 rounded-[var(--radius-control)]">Header</code> expõe 4 slots independentes:</p>
                <ul className="list-disc ml-5 space-y-1">
                  <li><code className="bg-surface-muted text-foreground px-1.5 py-0.5 rounded-[var(--radius-control)]">brand</code> — Logo + nome da aplicação</li>
                  <li><code className="bg-surface-muted text-foreground px-1.5 py-0.5 rounded-[var(--radius-control)]">nav</code> — Array de NavItem com suporte a filhos (dropdown)</li>
                  <li><code className="bg-surface-muted text-foreground px-1.5 py-0.5 rounded-[var(--radius-control)]">search</code> — Barra de busca</li>
                  <li><code className="bg-surface-muted text-foreground px-1.5 py-0.5 rounded-[var(--radius-control)]">profile</code> — Trigger de perfil + menu</li>
                </ul>
              </div>
            </DemoCard>

            <div id="header-props" className="mt-6">
              <PropsTable rows={[
                ["brand",      "ReactNode","—",    "Slot para o componente Brand"],
                ["nav",        "NavItem[]","—",    "Itens de navegação (suporta children)"],
                ["search",     "ReactNode","—",    "Slot para campo de busca"],
                ["profile",    "ReactNode","—",    "Slot para menu de perfil"],
                ["navDropdown","boolean",  "false","Ativa dropdowns por hover na nav"],
              ]} />
            </div>

            <div className="mt-6">
              <CodeBlock filename="layout.tsx" language="tsx" code={`const NAV = [\n  { label: "Home", href: "/" },\n  { label: "Docs", href: "/docs", children: [\n      { label: "Guides", href: "/docs/guides" },\n      { label: "API",    href: "/docs/api", children: [\n          { label: "REST",    href: "/docs/api/rest" },\n          { label: "GraphQL", href: "/docs/api/graphql" },\n      ]},\n  ]},\n];\n\n<HeaderWrapper\n  nav={NAV}\n  navDropdown\n  brand={<Brand logo={<img src="/logo.svg" />} title="MinhaApp" />}\n  search={<SearchInput />}\n  profile={<ProfileTrigger><ProfileActions /></ProfileTrigger>}\n/>`} />
            </div>
          </section>
    ),
    "page-header": (
<section id="page-header" className="space-y-10 pb-10 sm:pb-14">
            <SectionHeader
              label="Utilitários"
              title="Page Header"
              description="Cabeçalho padrão de página com título, descrição, breadcrumb, badge e slot de ações. Usado em todas as telas do ERP e sub-sistemas."
            />

            <DemoCard
              id="page-header-basic"
              title="Básico"
              code={`import PageHeader from "@/components/PageHeader";
import { Users } from "lucide-react";

<PageHeader
  title="Usuários"
  icon={Users}
  description="Cadastro e permissões de acesso da equipe."
/>`}
            >
              <div className="p-6 space-y-6">
                <PageHeader
                  title="Pedidos"
                  description="Gerencie e acompanhe todos os pedidos do sistema."
                />
                <PageHeader
                  title="Usuários"
                  icon={Users}
                  description="Cadastro e permissões de usuários."
                />
              </div>
            </DemoCard>

            <DemoCard
              id="page-header-actions"
              title="Com breadcrumb e ações"
              code={`import PageHeader from "@/components/PageHeader";
import Button from "@/components/Button";

<PageHeader
  title="Detalhes do Contrato"
  description="Contrato #CTR-2026-0841"
  breadcrumbs={[
    { label: "Início", href: "#" },
    { label: "Contratos", href: "#" },
    { label: "#CTR-2026-0841" },
  ]}
  actions={<Button size="sm" variant="primary">Exportar PDF</Button>}
/>`}
            >
              <div className="p-6">
                <PageHeader
                  title="Detalhes do pedido"
                  description="Pedido #PD-2024-00841"
                  icon={ShoppingCart}
                  breadcrumbs={[
                    { label: "Início", href: "#" },
                    { label: "PDV",    href: "#" },
                    { label: "Pedidos", href: "#" },
                    { label: "#PD-2024-00841" },
                  ]}
                  badge={<Badge variant="success" size="sm" label="Aprovado" />}
                  actions={
                    <>
                      <Button variant="outline" size="sm" leftIcon={<Copy size={14} />}>Duplicar</Button>
                      <Button variant="solid"   size="sm" leftIcon={<Save size={14} />}>Salvar</Button>
                    </>
                  }
                />
              </div>
            </DemoCard>

            <DemoCard
              id="page-header-variants"
              title="Variantes"
              code={`import PageHeader from "@/components/PageHeader";

<div className="space-y-4">
  <PageHeader title="Dashboard" description="Visão geral do sistema." variant="default" />
  <PageHeader title="Configurações" description="Preferências da conta." variant="muted" />
</div>`}
            >
              <div className="p-6 space-y-6 divide-y divide-border">
                <div className="pb-4">
                  <p className="text-xs text-muted-foreground mb-3 font-medium">default</p>
                  <PageHeader title="Dashboard" description="Visão geral do sistema." variant="default" />
                </div>
                <div className="py-4">
                  <p className="text-xs text-muted-foreground mb-3 font-medium">muted</p>
                  <PageHeader title="Relatórios" description="Exportar e visualizar dados." variant="muted" icon={BarChart2} />
                </div>
                <div className="pt-4">
                  <p className="text-xs text-muted-foreground mb-3 font-medium">bordered</p>
                  <PageHeader title="Configurações" description="Preferências do sistema." variant="bordered" icon={Settings} />
                </div>
              </div>
            </DemoCard>

            <div id="page-header-props" className="space-y-4">
              <h3 className="text-base font-semibold text-foreground">Props</h3>
              <PropsTable rows={[
                ["title",        "string",                       "—",         "Título principal da página"],
                ["description",  "string",                       "—",         "Subtítulo abaixo do título"],
                ["icon",         "LucideIcon",                   "—",         "Ícone à esquerda do título"],
                ["breadcrumbs",  "PageHeaderCrumb[]",            "—",         "Migalhas de navegação acima do título"],
                ["actions",      "ReactNode",                    "—",         "Slot de ações (topo direito)"],
                ["badge",        "ReactNode",                    "—",         "Badge/chip ao lado do título"],
                ["variant",      "'default'|'muted'|'bordered'", "'default'", "Estilo visual de fundo/borda"],
                ["noPadding",    "boolean",                      "false",     "Remove padding vertical padrão"],
              ]} />
            </div>
          </section>
    ),
    "quick-actions": (
<section id="quick-actions" className="scroll-mt-20">
            <SectionHeader
              label="Componente"
              title="Quick Actions"
              description="FAB flutuante que expande um menu de ações rápidas com tooltip. Suporte a 5 posições de ancoragem."
            />

            <DemoCard
              id="quick-actions-demo"
              title="FAB no canto inferior direito (clique no botão +)"
              code={`import QuickActions from "@/components/QuickActions";
import { Plus, FileText, Upload } from "lucide-react";

<QuickActions
  position="bottom-right"
  actions={[
    { id: "new", label: "Novo documento", icon: FileText, onClick: () => {} },
    { id: "upload", label: "Importar CSV", icon: Upload, onClick: () => {} },
  ]}
/>`}
            >
              <div className="relative h-48 rounded-[var(--radius-card)] border border-border bg-surface-muted overflow-hidden">
                <p className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
                  Área de conteúdo — o FAB fica ancorado ao canto
                </p>
                {/* Demo using position bottom-right relative to this container */}
                <div className="absolute bottom-4 right-4 flex flex-col items-center gap-2">
                  <QuickActionsPreview />
                </div>
              </div>
            </DemoCard>

            <div id="quick-actions-props" className="space-y-4">
              <h3 className="text-base font-semibold text-foreground">Props</h3>
              <PropsTable rows={[
                ["actions",  "QuickAction[]",                                                     "—",                "Lista de ações"],
                ["position", "\"bottom-right\"|\"bottom-left\"|\"bottom-center\"|\"top-right\"|\"top-left\"", "\"bottom-right\"", "Posição do FAB na tela"],
              ]} />
            </div>
          </section>
    ),
    "shortcut-hint": (
<section id="shortcut-hint" className="scroll-mt-20">
            <SectionHeader
              label="Componente"
              title="Shortcut Hint"
              description="Badges de tecla de atalho com kbd estilizado e separador + configurável."
            />

            <DemoCard
              id="shortcut-hint-examples"
              title="Exemplos"
              code={`import ShortcutHint from "@/components/ShortcutHint";

<div className="flex flex-wrap items-center gap-4 text-sm">
  <span className="inline-flex items-center gap-2">Buscar <ShortcutHint keys={[{ key: "⌘" }, { key: "K" }]} /></span>
  <span className="inline-flex items-center gap-2">Copiar <ShortcutHint keys={[{ key: "Ctrl" }, { key: "C" }]} /></span>
</div>`}
            >
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  Buscar
                  <ShortcutHint keys={[{ key: "⌘" }, { key: "K" }]} />
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  Copiar
                  <ShortcutHint keys={[{ key: "Ctrl" }, { key: "C" }]} />
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  Salvar
                  <ShortcutHint keys={[{ key: "Ctrl" }, { key: "S" }]} />
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  Novo
                  <ShortcutHint keys={[{ key: "Ctrl" }, { key: "Shift" }, { key: "N" }]} />
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  Fechar
                  <ShortcutHint keys={[{ key: "Esc" }]} />
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  Confirmar
                  <ShortcutHint keys={[{ key: "Enter" }]} size="md" />
                </div>
              </div>
            </DemoCard>

            <div id="shortcut-hint-props" className="space-y-4">
              <h3 className="text-base font-semibold text-foreground">Props</h3>
              <PropsTable rows={[
                ["keys",      "ShortcutKey[]",   "—",     "Array de teclas {key: string}"],
                ["separator", "boolean",         "true",  "Exibe + entre as teclas"],
                ["size",      "\"sm\"|\"md\"",   "\"sm\"","Tamanho dos badges"],
              ]} />
            </div>
          </section>
    ),
    "sidebar": (
<section id="sidebar">
            <SectionHeader
              label="Sidebar"
              title="Sidebar"
              description="Sidebar com header, avisos, menus rich com subgrupos, footer de usuário e modo collapsed com tooltips."
            />

            <DemoCard
              id="sidebar-demo"
              title="Demo interativo — expanda, recolha, veja os tooltips"
              code={`import Sidebar from "@/components/Sidebar";
import { LayoutDashboard, Users, Settings } from "lucide-react";

<Sidebar
  isolated
  logo={<span className="font-bold text-sm">Acme Cloud</span>}
  groups={[
    {
      label: "Principal",
      items: [
        { id: "dash", label: "Dashboard", icon: LayoutDashboard, active: true },
        { id: "users", label: "Usuários", icon: Users, badge: "12" },
        { id: "settings", label: "Configurações", icon: Settings },
      ],
    },
  ]}
/>`}
            >
              <div className="overflow-hidden rounded-[var(--radius-card)] border border-border h-[520px] flex">
                <Sidebar
                  isolated
                  title="Lopes"
                  subtitle="v2.0"
                  logo={<span className="text-xl">🅻</span>}
                  collapsible
                  announcements={[
                    { id: "a1", variant: "info",    title: "Nova versão",   body: "v2.1 disponível com melhorias de performance.", dismissible: true, timestamp: "há 2min", action: { label: "Ver changelog", onClick: () => {} } },
                    { id: "a2", variant: "warning", title: "Manutenção",     body: "Sistema entrará em manutenção às 23h hoje.",   dismissible: true },
                  ]}
                  groups={[
                    {
                      id: "main", label: "Principal",
                      items: [
                        { label: "Dashboard",  href: "/",         icon: LayoutDashboard, active: true },
                        { label: "Relatórios", href: "/reports",  icon: BarChart2,        badge: 3, badgeVariant: "info" },
                        { label: "Usuários",   href: "/users",    icon: Users },
                        { label: "Documentos", href: "/docs",     icon: FileText,
                          children: [
                            { label: "Contratos",  href: "/docs/contratos" },
                            { label: "Propostas",  href: "/docs/propostas", badge: "Novo", badgeVariant: "success" },
                          ]
                        },
                      ],
                    },
                    {
                      id: "settings", label: "Configurações", collapsible: true,
                      items: [
                        { label: "Perfil",        href: "/profile",  icon: Star },
                        { label: "Preferências",  href: "/settings", icon: Settings },
                        { label: "Notificações",  href: "/notif",    icon: Bell, badge: 12, badgeVariant: "danger", divider: true },
                        { label: "Desativado",    href: "/nope",     icon: LockIcon, disabled: true },
                      ],
                    },
                  ]}
                  footerItems={[
                    { icon: HelpCircle, label: "Suporte",     onClick: () => {} },
                    { icon: LogOut,     label: "Sair",        onClick: () => {}, danger: true },
                  ]}
                  user={{ name: "Cristiano Lopes", role: "Admin", initials: "CL", status: "online" }}
                />
                <div className="flex-1 bg-surface-muted p-6">
                  <p className="text-sm text-muted-foreground">← Use o botão de recolher para ver o modo collapsed com tooltips.</p>
                </div>
              </div>
            </DemoCard>

            <div className="mt-6 space-y-4">
              <CodeBlock filename="Sidebar usage" language="tsx" code={`import Sidebar from "@/components/Sidebar";

<Sidebar
  title="Lopes"
  logo={<Logo />}
  collapsible
  announcements={[
    { id: "1", variant: "info", title: "Nova versão",
      body: "v2.1 disponível!", dismissible: true },
  ]}
  groups={[
    {
      label: "Principal",
      items: [
        { label: "Dashboard", href: "/", icon: LayoutDashboard, active: true },
        { label: "Docs",      href: "/docs", icon: BookOpen,
          children: [
            { label: "Guias",    href: "/docs/guias" },
            { label: "API",      href: "/docs/api", badge: "Novo" },
          ],
        },
      ],
    },
    {
      label: "Config", collapsible: true,
      items: [
        { label: "Settings", href: "/settings", icon: Settings },
        { label: "Sair",     onClick: signOut,  icon: LogOut, divider: true },
      ],
    },
  ]}
  user={{ name: "Cristiano", role: "Admin", initials: "CL", status: "online" }}
  footerItems={[
    { icon: HelpCircle, label: "Suporte", onClick: () => {} },
    { icon: LogOut,     label: "Sair",    onClick: signOut, danger: true },
  ]}
/>`} />
            </div>
          </section>
    ),
    "split-pane": (
<section id="split-pane" className="scroll-mt-20">
            <SectionHeader
              label="Componente"
              title="Split Pane"
              description="Divisor arrastável entre dois painéis, horizontal ou vertical. Suporte a teclado (← → ↑ ↓) e limite min/max."
            />

            <DemoCard
              id="split-pane-horizontal"
              title="Horizontal (padrão)"
              code={`import SplitPane from "@/components/SplitPane";

<SplitPane
  direction="horizontal"
  defaultSplit={40}
  minSize={20}
  maxSize={80}
  className="h-64 rounded-lg border border-border"
  first={<div className="p-4">Painel de Navegação</div>}
  second={<div className="p-4">Área de Detalhes</div>}
/>`}
            >
              <SplitPane
                direction="horizontal"
                defaultSplit={40}
                className="h-48 rounded-[var(--radius-card)] overflow-hidden border border-border"
                first={
                  <div className="h-full flex items-center justify-center bg-surface-muted text-sm text-muted-foreground">
                    Painel esquerdo
                  </div>
                }
                second={
                  <div className="h-full flex items-center justify-center bg-surface text-sm text-muted-foreground">
                    Painel direito
                  </div>
                }
              />
            </DemoCard>

            <DemoCard
              id="split-pane-vertical"
              title="Vertical"
              code={`import SplitPane from "@/components/SplitPane";

<SplitPane
  direction="vertical"
  defaultSplit={35}
  className="h-64 rounded-lg overflow-hidden border border-border"
  first={<div className="h-full p-4">Painel superior</div>}
  second={<div className="h-full p-4">Painel inferior</div>}
/>`}
            >
              <SplitPane
                direction="vertical"
                defaultSplit={35}
                className="h-64 rounded-[var(--radius-card)] overflow-hidden border border-border"
                first={
                  <div className="h-full flex items-center justify-center bg-surface-muted text-sm text-muted-foreground">
                    Painel superior
                  </div>
                }
                second={
                  <div className="h-full flex items-center justify-center bg-surface text-sm text-muted-foreground">
                    Painel inferior
                  </div>
                }
              />
            </DemoCard>

            <DemoCard
              id="splitter-collapse"
              title="Ant Design Splitter — Botões de Colapso em 1 Clique (showCollapseButtons)"
              code={`import SplitPane from "@/components/SplitPane";

<SplitPane
  direction="horizontal"
  defaultSplit={38}
  showCollapseButtons
  className="h-56 rounded-lg overflow-hidden border border-border"
  first={<div className="h-full p-4 bg-surface-muted">Painel de Filtros</div>}
  second={<div className="h-full p-4">Área Principal</div>}
/>`}
            >
              <SplitPane
                direction="horizontal"
                defaultSplit={38}
                showCollapseButtons
                className="h-56 rounded-[var(--radius-card)] overflow-hidden border border-border"
                first={
                  <div className="h-full p-4 bg-surface-muted space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-brand">
                      Módulos da Plataforma
                    </p>
                    <ul className="space-y-1.5 text-xs text-muted-foreground">
                      <li className="rounded-[var(--radius-control)] bg-surface text-foreground px-2.5 py-1.5 font-medium shadow-2xs">API Gateway &amp; Edge</li>
                      <li className="px-2.5 py-1">PostgreSQL &amp; Storage</li>
                      <li className="px-2.5 py-1">Observability &amp; Logs</li>
                    </ul>
                  </div>
                }
                second={
                  <div className="h-full p-5 bg-surface flex flex-col justify-between">
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        Regiões São Paulo (SP) &amp; Curitiba (PR)
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Clique nas setas na barra divisória para recolher instantaneamente qualquer painel para 0% e restaurar a proporção anterior com um clique.
                      </p>
                    </div>
                    <p className="text-[11px] font-mono text-muted-foreground">
                      Infraestrutura Cloud B2B · DDDs (11) e (41)
                    </p>
                  </div>
                }
              />
            </DemoCard>

            <div id="split-pane-props" className="space-y-4">
              <h3 className="text-base font-semibold text-foreground">Props</h3>
              <PropsTable rows={[
                ["direction",    "\"horizontal\"|\"vertical\"", "\"horizontal\"", "Direção da divisão"],
                ["defaultSplit", "number",  "50",  "Tamanho inicial do primeiro painel (0–100)"],
                ["minFirst",     "number",  "10",  "Tamanho mínimo do primeiro painel (%)"],
                ["maxFirst",     "number",  "90",  "Tamanho máximo do primeiro painel (%)"],
                ["first",        "ReactNode","—",  "Conteúdo do primeiro painel"],
                ["second",       "ReactNode","—",  "Conteúdo do segundo painel"],
              ]} />
            </div>
          </section>
    ),
    "footer": (
<section id="footer" className="scroll-mt-20 space-y-10 pb-10 sm:pb-14">
            <SectionHeader
              label="Navegação & Layout"
              title="Footer"
              description="Rodapé de site com colunas de links, tagline e variantes de estilo."
            />

            <DemoCard
              id="footer-default"
              title="Padrão"
              code={`import Footer from "@/components/Footer";

<Footer
  brand="Lopes UI"
  tagline="Componentes React modernos para sua aplicação."
  columns={[
    { title: "Produto", links: [{ label: "Componentes", href: "#" }, { label: "Changelog", href: "#" }] },
    { title: "Recursos", links: [{ label: "Documentação", href: "#" }, { label: "Suporte", href: "#" }] },
  ]}
/>`}
            >
              <Footer
                brand="Lopes UI"
                tagline="Componentes React modernos para sua aplicação."
                columns={[
                  { title: "Produto", links: [{ label: "Componentes", href: "#" }, { label: "UI Builder", href: "#" }, { label: "Changelog", href: "#" }] },
                  { title: "Recursos", links: [{ label: "Documentação", href: "#" }, { label: "GitHub", href: "#" }, { label: "Suporte", href: "#" }] },
                ]}
              />
            </DemoCard>

            <DemoCard
              id="footer-minimal"
              title="Minimal"
              code={`import Footer from "@/components/Footer";

<Footer variant="minimal" brand="Lopes UI" />`}
            >
              <Footer variant="minimal" brand="Lopes UI" />
            </DemoCard>

            <DemoCard
              id="footer-bordered"
              title="Bordered"
              code={`import Footer from "@/components/Footer";

<Footer
  variant="bordered"
  brand="Lopes UI"
  tagline="Design system open source."
  columns={[
    { title: "Links", links: [{ label: "Home", href: "#" }, { label: "Docs", href: "#" }] },
  ]}
/>`}
            >
              <Footer
                variant="bordered"
                brand="Lopes UI"
                tagline="Design system open source."
                columns={[
                  { title: "Links", links: [{ label: "Home", href: "#" }, { label: "Docs", href: "#" }] },
                ]}
              />
            </DemoCard>

            <div id="footer-props" className="space-y-4">
              <h3 className="text-base font-semibold text-foreground">Props</h3>
              <PropsTable rows={[
                ["brand",     "string",                             "\"Lopes UI\"", "Nome exibido no rodapé"],
                ["tagline",   "string",                             "—",            "Subtítulo abaixo da marca"],
                ["columns",   "FooterColumn[]",                     "—",            "Colunas de links"],
                ["copyright", "string",                             "—",            "Texto de copyright (gerado automaticamente se omitido)"],
                ["variant",   "\"default\" | \"minimal\" | \"bordered\"", "\"default\"",  "Estilo visual do footer"],
                ["className", "string",                             "—",            "Classes extras"],
              ]} />
            </div>
          </section>
    ),
    "tabs": (
<section id="tabs" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
            <SectionHeader
              label="Navegação em Abas"
              title="Tabs"
              description="Componente de abas standalone com variantes visuais (pills, segmented, underline, enclosed, lifted, bordered, card e editable-card), orientação horizontal ou vertical, ícones, contadores e uso sem painéis."
            />

            <DemoCard
              id="tabs-variants"
              title="Variantes: Pills, Segmented, Underline e Editable-Card"
              code={`import Tabs from "@/components/Tabs";

<Tabs
  variant="pills"
  items={[
    {
      value: "overview",
      label: "Visão Geral",
      badge: 12,
      content: <p className="text-sm text-muted-foreground">Métricas de uso e SLA.</p>,
    },
    {
      value: "apis",
      label: "Integrações & APIs",
      badge: 8,
      content: <p className="text-sm text-muted-foreground">Chaves de API e webhooks.</p>,
    },
    {
      value: "rbac",
      label: "Segurança & RBAC",
      badge: 4,
      content: <p className="text-sm text-muted-foreground">Papéis e trilhas de auditoria.</p>,
    },
  ]}
/>`}
            >
              <div className="space-y-8">
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-muted-foreground">Variante Pills (Padrão)</p>
                  <Tabs
                    variant="pills"
                    items={[
                      {
                        value: "visao-geral",
                        label: "Visão Geral",
                        badge: 12,
                        content: <div className="rounded-[var(--radius-card)] border border-border bg-surface-muted/50 p-4 text-sm text-muted-foreground">Resumo executivo de desempenho, disponibilidade dos serviços e métricas de uso em tempo real.</div>,
                      },
                      {
                        value: "integracoes",
                        label: "Integrações & APIs",
                        badge: 8,
                        content: <div className="rounded-[var(--radius-card)] border border-border bg-surface-muted/50 p-4 text-sm text-muted-foreground">Chaves de API, endpoints de Webhook configurados e políticas de rate-limiting.</div>,
                      },
                      {
                        value: "seguranca",
                        label: "Segurança & RBAC",
                        badge: 4,
                        content: <div className="rounded-[var(--radius-card)] border border-border bg-surface-muted/50 p-4 text-sm text-muted-foreground">Papéis de acesso, permissões por componente (componentId) e trilhas de auditoria.</div>,
                      },
                    ]}
                  />
                </div>

                <div className="space-y-2.5 pt-4 border-t border-border">
                  <p className="text-xs font-semibold text-muted-foreground">Variante Segmented (seletor compacto sem painéis)</p>
                  <Tabs
                    variant="segmented"
                    size="sm"
                    defaultValue="semanal"
                    items={[
                      { value: "diario", label: "Diário" },
                      { value: "semanal", label: "Semanal" },
                      { value: "mensal", label: "Mensal" },
                      { value: "anual", label: "Anual" },
                    ]}
                  />
                </div>

                <div className="space-y-2.5 pt-4 border-t border-border">
                  <p className="text-xs font-semibold text-muted-foreground">Variante Underline</p>
                  <Tabs
                    variant="underline"
                    items={[
                      {
                        value: "prod",
                        label: "Ambiente de Produção",
                        content: <div className="rounded-[var(--radius-card)] border border-border bg-surface-muted/50 p-4 text-sm text-muted-foreground">Cluster principal ativo com replicação multi-região e auto-scaling habilitado.</div>,
                      },
                      {
                        value: "staging",
                        label: "Ambiente de Homologação",
                        content: <div className="rounded-[var(--radius-card)] border border-border bg-surface-muted/50 p-4 text-sm text-muted-foreground">Ambiente isolado para testes de integração e validação de releases.</div>,
                      },
                    ]}
                  />
                </div>

                <div id="tabs-editable-card" className="space-y-2.5 pt-4 border-t border-border">
                  <p className="text-xs font-semibold text-muted-foreground">
                    Variante Ant Design Editable-Card (+ Nova Aba, × Fechar & tabBarExtraContent)
                  </p>
                  <EditableTabsShowcaseDemo />
                </div>
              </div>
            </DemoCard>
          </section>
    ),
    "pagination": (
<section id="pagination" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
            <SectionHeader
              label="Paginação"
              title="Pagination"
              description="Controle de paginação completo com reticências inteligentes, botões Primeira/Última página, seletor de itens por página e resumo de registros."
            />

            <DemoCard
              id="pagination-demo"
              title="Paginação Interativa com Seletor de Tamanho de Página"
              code={`import { useState } from "react";
import Pagination from "@/components/Pagination";

const [page, setPage] = useState(1);
const [pageSize, setPageSize] = useState(20);

<Pagination
  page={page}
  totalPages={12}
  totalItems={240}
  pageSize={pageSize}
  onPageChange={setPage}
  onPageSizeChange={setPageSize}
/>`}
            >
              <PaginationShowcaseDemo />
            </DemoCard>
          </section>
    ),
    "dock": (
<section id="dock" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
            <SectionHeader
              label="Barra Flutuante"
              title="Dock"
              description="Barra de navegação estilo macOS / Mobile Bottom Bar com efeito de magnificação suave ao passar o mouse (magnify), indicador de item ativo e contadores."
            />

            <DemoCard
              id="dock-demo"
              title="Passe o mouse e clique nos módulos do Dock"
              code={`import Dock from "@/components/Dock";
import { LayoutDashboard, BarChart2, Users, Settings } from "lucide-react";

<Dock
  items={[
    { id: "dash", label: "Dashboard", icon: <LayoutDashboard size={18} />, active: true },
    { id: "analytics", label: "Analytics", icon: <BarChart2 size={18} /> },
    { id: "team", label: "Equipe", icon: <Users size={18} />, badge: 3 },
    { id: "settings", label: "Configurações", icon: <Settings size={18} /> },
  ]}
  onSelect={(id) => console.log("Módulo:", id)}
/>`}
            >
              <div className="rounded-[var(--radius-card)] border border-dashed border-border bg-surface-muted/60 py-8 px-4 flex justify-center">
                <DockShowcaseDemo />
              </div>
            </DemoCard>
          </section>
    ),
    "collapsible-separator-scroll-kbd": (
<section id="collapsible-separator-scroll-kbd" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
            <SectionHeader
              label="Primitivos de Estrutura"
              title="Collapsible, Separator, ScrollArea & Kbd"
              description="Painel retrátil individual (Collapsible), divisor semântico com rótulo (Separator), container de rolagem com fade (ScrollArea) e teclas de atalho (Kbd)."
            />

            <DemoCard
              id="primitives-demo"
              title="Demonstração Combinada"
              code={`import Collapsible, { CollapsibleTrigger, CollapsibleContent } from "@/components/Collapsible";

<Collapsible defaultOpen>
  <CollapsibleTrigger className="flex w-full items-center justify-between text-sm font-medium">
    <span>Configurações Avançadas</span>
  </CollapsibleTrigger>
  <CollapsibleContent className="pt-3 text-xs text-muted-foreground">
    Defina políticas de retenção de logs, webhooks e limites de taxa da API.
  </CollapsibleContent>
</Collapsible>`}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                <div className="space-y-5">
                  <Collapsible defaultOpen>
                    <CollapsibleTrigger className="flex items-center justify-between w-full rounded-[var(--radius-card)] border border-border bg-surface-muted px-4 py-3 text-sm font-semibold text-foreground cursor-pointer hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors">
                      <span>Etapas do Pipeline de Build</span>
                      <Badge variant="info" size="sm" label="3 etapas" />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="mt-2.5 space-y-2 rounded-[var(--radius-card)] border border-border bg-surface p-4 text-xs text-muted-foreground">
                        <p>1. Typecheck (tsc --noEmit) — Concluído em 1.8s</p>
                        <p>2. Bundle ESM & CJS (tsup) — Concluído em 4.2s</p>
                        <p>3. Geração de Declarações (.d.ts) — Concluído em 3.1s</p>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>

                  <Separator label="Atalhos de Teclado (Kbd & KbdGroup)" />

                  <div className="flex flex-wrap items-center gap-6">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>Busca Global:</span>
                      <KbdGroup separator="+">
                        <Kbd>Ctrl</Kbd>
                        <Kbd>K</Kbd>
                      </KbdGroup>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>Salvar Alterações:</span>
                      <KbdGroup separator="+">
                        <Kbd>Ctrl</Kbd>
                        <Kbd>S</Kbd>
                      </KbdGroup>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-muted-foreground">ScrollArea (com sombras de fade no topo/base)</p>
                  <ScrollArea maxHeight={188} showScrollShadows className="rounded-[var(--radius-card)] border border-border p-3.5">
                    <div className="space-y-2 text-xs">
                      {[
                        "v2.1.0 — Novos componentes: SpeedDial, Swap, Dock, RatingField e FilterChips",
                        "v2.0.8 — Refactor completo do CodeBlock com tema GitHub Dark corporativo",
                        "v2.0.5 — Padronização de controle de acesso (useAccessControl) em 33 componentes",
                        "v2.0.0 — Lote shadcn/ui: Tabs, Pagination, SliderField, DateRangePickerField",
                        "v1.9.4 — Melhorias de performance no DataTable e Spreadsheet virtualizado",
                        "v1.9.0 — Suporte a RichTextEditor com Tiptap e tabelas interativas",
                        "v1.8.2 — Novo sistema de notificações Toast com spring physics",
                        "v1.8.0 — Tokens de tema Light/Dark unificados em CSS Variables",
                      ].map((item, i) => (
                        <div key={i} className="rounded-[var(--radius-control)] border border-border bg-surface-muted/70 px-3 py-2 text-foreground">
                          {item}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </div>
            </DemoCard>
          </section>
    ),
    "table-of-contents": (
<section id="table-of-contents" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
            <SectionHeader
              label="Mantine UI Navigation"
              title="TableOfContents"
              description="Sumário lateral (scroll-spy) com barra deslizante animada (variant='rail') ou destaque preenchido (variant='filled'), indentação por nível hierárquico e varredura automática de cabeçalhos DOM."
            />

            <DemoCard
              id="table-of-contents-demo"
              title="Variantes Rail (Indicador Deslizante) & Filled"
              code={`import { useState } from "react";
import TableOfContents from "@/components/TableOfContents";

const [activeId, setActiveId] = useState("visao-geral");

<TableOfContents
  variant="rail"
  activeId={activeId}
  onSelect={setActiveId}
  items={[
    { id: "visao-geral", label: "Visão Geral", level: 1 },
    { id: "autenticacao", label: "Autenticação OAuth2", level: 2 },
    { id: "webhooks", label: "Webhooks & Eventos", level: 2 },
    { id: "limites", label: "Limites de Taxa", level: 1 },
  ]}
/>`}
            >
              <TableOfContentsShowcaseDemo />
            </DemoCard>
          </section>
    ),
  };
}


function PaginationShowcaseDemo() {
  const [page, setPage] = React.useState(2);
  const [pageSize, setPageSize] = React.useState(10);

  return (
    <Pagination
      page={page}
      totalPages={12}
      totalItems={118}
      pageSize={pageSize}
      pageSizeOptions={[10, 25, 50]}
      onPageChange={setPage}
      onPageSizeChange={(sz) => {
        setPageSize(sz);
        setPage(1);
      }}
    />
  );
}

function DockShowcaseDemo() {
  const [active, setActive] = React.useState("painel");

  return (
    <Dock
      activeId={active}
      onSelect={(item) => {
        setActive(item.id);
        toast(`Módulo selecionado: ${item.label}`);
      }}
      items={[
        { id: "painel", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
        { id: "componentes", label: "Componentes", icon: <Code2 size={18} />, badge: String(SORTED_REGISTRY.length) },
        { id: "analytics", label: "Analytics", icon: <BarChart2 size={18} />, badge: 3 },
        { id: "usuarios", label: "Usuários", icon: <Users size={18} /> },
        { id: "config", label: "Configurações", icon: <Settings size={18} /> },
      ]}
    />
  );
}


function TableOfContentsShowcaseDemo() {
  const [active, setActive] = React.useState("eletrônicos");

  const tocItems = [
    { id: "visao-geral", label: "1. Visão Geral do Catálogo", level: 2 as const },
    { id: "eletrônicos", label: "1.1 Salas & Eletrônicos Retráteis", level: 3 as const, badge: "48" },
    { id: "colchoes", label: "1.2 Periféricos & Dormitórios", level: 3 as const, badge: "36" },
    { id: "eletro", label: "2. Linha Branca & Acessórios", level: 2 as const, badge: "64" },
    { id: "logistica-norte", label: "3. Entregas em São Paulo & Paraná", level: 2 as const },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="rounded-[var(--radius-card)] border border-border bg-surface p-5">
        <TableOfContents
          title="Variante Rail (Barra Deslizante)"
          variant="rail"
          items={tocItems}
          activeId={active}
          onActiveChange={setActive}
        />
      </div>

      <div className="rounded-[var(--radius-card)] border border-border bg-surface p-5">
        <TableOfContents
          title="Variante Filled"
          variant="filled"
          items={tocItems}
          activeId={active}
          onActiveChange={setActive}
        />
      </div>
    </div>
  );
}

function EditableTabsShowcaseDemo() {
  const [counter, setCounter] = React.useState(3);
  const [activeTab, setActiveTab] = React.useState("rel-1");
  const [tabs, setTabs] = React.useState([
    {
      value: "rel-1",
      label: "Relatório #1 · Vendas",
      closable: false,
      detail: "Resumo consolidado de receita recorrente, taxa de conversão e pipeline comercial do trimestre.",
    },
    {
      value: "rel-2",
      label: "Relatório #2 · Operações",
      closable: true,
      detail: "Indicadores de SLA, throughput de filas e disponibilidade dos serviços em produção.",
    },
  ]);

  const handleAdd = () => {
    const nextId = `rel-${counter}`;
    const nextNum = counter;
    setCounter((c) => c + 1);
    setTabs((prev) => [
      ...prev,
      {
        value: nextId,
        label: `Relatório #${nextNum} · Métricas`,
        closable: true,
        detail: `Painel personalizado #${nextNum} com KPIs em tempo real e exportação agendada.`,
      },
    ]);
    setActiveTab(nextId);
  };

  const handleRemove = (target: string) => {
    setTabs((prev) => {
      const next = prev.filter((t) => t.value !== target);
      if (activeTab === target && next.length > 0) {
        setActiveTab(next[next.length - 1].value);
      }
      return next;
    });
  };

  return (
    <Tabs
      variant="editable-card"
      value={activeTab}
      onValueChange={setActiveTab}
      onAdd={handleAdd}
      onRemove={handleRemove}
      tabBarExtraContent={
        <Badge variant="info" size="xs" label={`${tabs.length} abas abertas`} />
      }
      items={tabs.map((t) => ({
        value: t.value,
        label: t.label,
        closable: t.closable,
        content: (
          <div className="rounded-b-[var(--radius-card)] border border-t-0 border-border bg-surface p-4 text-sm text-muted-foreground">
            {t.detail}
          </div>
        ),
      }))}
    />
  );
}
