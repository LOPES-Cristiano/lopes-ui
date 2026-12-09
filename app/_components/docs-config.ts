/**
 * Fonte única da navegação da documentação (header, sidebar, busca ⌘K e paginação).
 * Ao criar uma nova página na showcase, registre-a aqui.
 */

import { SORTED_REGISTRY, getComponentMenuHref } from "@/app/components/registry";

export type DocsLink = {
  title: string;
  href: string;
  /** Descrição curta exibida no cabeçalho da página e na busca */
  description?: string;
  /** Etiqueta discreta ao lado do link (ex.: "Novo") */
  label?: string;
};

export type DocsGroup = {
  title: string;
  items: DocsLink[];
};

/** Links da barra superior. */
export const MAIN_NAV: DocsLink[] = [
  { title: "Docs", href: "/docs" },
  { title: "Componentes", href: "/components" },
  { title: "Templates", href: "/templates" },
  { title: "Animações", href: "/showcase/animations" },
  { title: "UI Builder", href: "/ui-builder" },
];

/** Páginas de documentação, na ordem de leitura (usada também pelo Anterior/Próximo). */
export const DOCS_PAGES: DocsLink[] = [
  {
    title: "Guia de Início",
    href: "/docs",
    description:
      "Instalação, configuração do Tailwind CSS v4, subpaths para tree-shaking, providers globais e controle de acesso RBAC nativo.",
  },
  {
    title: "Temas & Customização",
    href: "/docs/theming",
    description:
      "Arquitetura de tokens semânticos, criação de temas de marca em globals.css, Dark Mode sem FOUC e Customizador ao vivo.",
  },
  {
    title: "Controle de Acesso (RBAC)",
    href: "/docs/rbac",
    description:
      "AccessControlProvider, AccessGuard, Can, componentId/hideIfDenied, hidratação com /api/me ou JWT e proteção em DataTable e SmartObject.",
  },
  {
    title: "Formulários & Validação",
    href: "/docs/forms",
    description:
      "API unificada de campos, integração completa com react-hook-form + Zod + toast.promise e padrão Drawer form com proteção isDirty.",
  },
  {
    title: "CLI (npx lopes-ui)",
    href: "/docs/cli",
    description:
      "Automação de setup com npx lopes-ui init, diagnóstico com npx lopes-ui doctor e troubleshooting de Tailwind CSS v4 e RSC.",
  },
  {
    title: "Playground",
    href: "/docs/playground",
    label: "Novo",
    description: "Teste props ao vivo e copie o código TSX gerado em tempo real.",
  },
  {
    title: "Design Tokens",
    href: "/showcase/tokens",
    description:
      "Paleta semântica (claro e escuro), raios, elevação, tipografia e utilitários declarados em styles/lopes-ui.css. Clique em um swatch para copiar o token.",
  },
  {
    title: "Primitives",
    href: "/showcase/primitives",
    description:
      "Camada base leve sobre Radix UI e CVA, para compor novos componentes com controle direto do DOM.",
  },
  {
    title: "Formulários",
    href: "/showcase/forms",
    description:
      "Campos configuráveis com labels, máscaras, validação, editores ricos, seletores hierárquicos, upload e assinatura.",
  },
  {
    title: "Ações & Feedback",
    href: "/showcase/actions",
    description:
      "Botões, alertas, toasts, modais, drawers, confirmações e estados de carregamento, vazio e resultado.",
  },
  {
    title: "Exibição",
    href: "/showcase/display",
    description:
      "Avatar, badge, cards, KPIs, galerias, calendário, skeletons, QR Code, marca d'água e layouts de vitrine.",
  },
  {
    title: "Dados & Gráficos",
    href: "/showcase/data",
    description:
      "DataTable, planilha virtualizada, gráficos, listas de descrição, Kanban, árvores e visualizadores de JSON.",
  },
  {
    title: "Comunicação",
    href: "/showcase/communication",
    description: "Chat, composer, e-mail, central de notificações e objetos inteligentes inline.",
  },
  {
    title: "Navegação & Layout",
    href: "/showcase/navigation",
    description:
      "Tabs, breadcrumb, paginação, sidebar, header, command menu, dock, splitter e sumário de página.",
  },
  {
    title: "Código & Movimento",
    href: "/showcase/animation",
    description: "CodeBlock, Snippet, CodeEditor, Stepper, Timeline, Tour, Marquee e utilitários de animação.",
  },
  {
    title: "Corporativo & RBAC",
    href: "/showcase/enterprise",
    description:
      "Troca de tenant e escopo, CNPJ alfanumérico 2026, timers, ErrorBoundary, controle de acesso e privacidade (LGPD).",
  },
  {
    title: "Variante Animated",
    href: "/showcase/animations",
    label: "Novo",
    description:
      "A variante animated com física de mola, shimmers e suporte completo a prefers-reduced-motion em toasts, tabelas, modais e mais.",
  },
  {
    title: "Isometric",
    href: "/showcase/isometric",
    label: "Novo",
    description:
      "Motor vetorial isométrico sem dependências: presets 3D, materiais semânticos e interação direta nas peças.",
  },
];

const page = (href: string) => DOCS_PAGES.find((p) => p.href === href) as DocsLink;

/** Grupos da sidebar. */
export const SIDEBAR_GROUPS: DocsGroup[] = [
  {
    title: "Primeiros passos",
    items: [
      { title: "Introdução", href: "/" },
      page("/docs"),
      page("/showcase/tokens"),
      page("/showcase/primitives"),
    ],
  },
  {
    title: "Guias",
    items: [
      page("/docs/theming"),
      page("/docs/rbac"),
      page("/docs/forms"),
      page("/docs/cli"),
      page("/docs/playground"),
    ],
  },
  {
    title: "Categorias",
    items: [
      page("/showcase/forms"),
      page("/showcase/actions"),
      page("/showcase/display"),
      page("/showcase/data"),
      page("/showcase/communication"),
      page("/showcase/navigation"),
      page("/showcase/animation"),
      page("/showcase/enterprise"),
    ],
  },
  {
    title: "Laboratório",
    items: [page("/showcase/animations"), page("/showcase/isometric")],
  },
  {
    title: "Recursos",
    items: [
      { title: "Templates", href: "/templates" },
      { title: "UI Builder", href: "/ui-builder" },
    ],
  },
];

/** Todos os componentes A–Z, apontando direto para a demonstração real (sem seções vazias). */
export const COMPONENT_LINKS: DocsLink[] = SORTED_REGISTRY.map((c) => ({
  title: c.name,
  href: getComponentMenuHref(c),
  description: c.description,
}));

/** Rotas que usam o layout de documentação com sidebar. */
export function hasDocsSidebar(pathname: string) {
  return (
    pathname.startsWith("/docs") ||
    pathname.startsWith("/showcase") ||
    pathname.startsWith("/components")
  );
}

export function getDocsPage(pathname: string) {
  const index = DOCS_PAGES.findIndex((p) => p.href === pathname);
  if (index === -1) return null;
  return {
    page: DOCS_PAGES[index],
    prev: index > 0 ? DOCS_PAGES[index - 1] : null,
    next: index < DOCS_PAGES.length - 1 ? DOCS_PAGES[index + 1] : null,
  };
}
