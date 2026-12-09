<div align="center">

<img src="public/logo.svg" alt="Lopes UI" width="64" />

# Lopes UI

**Design System & biblioteca de componentes para React 19 e Next.js com Tailwind CSS v4.**  
158 componentes acessíveis, controle de acesso RBAC nativo, tokens claro/escuro e UI Builder visual.

[![CI](https://github.com/LOPES-Cristiano/lopes-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/LOPES-Cristiano/lopes-ui/actions/workflows/ci.yml)
[![Versão](https://img.shields.io/badge/versão-1.5.0-18181b?style=flat-square)](https://github.com/LOPES-Cristiano/lopes-ui)
[![React](https://img.shields.io/badge/React-19-18181b?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev)
[![Next.js](https://img.shields.io/badge/Next.js-16-18181b?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-18181b?style=flat-square&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-18181b?style=flat-square&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org)
[![Licença MIT](https://img.shields.io/badge/licença-MIT-18181b?style=flat-square)](./LICENSE)

[Documentação](https://ui.lopessoftware.com.br/docs) ·
[Playground](https://ui.lopessoftware.com.br/docs/playground) ·
[Componentes (A–Z)](https://ui.lopessoftware.com.br/components) ·
[Templates](https://ui.lopessoftware.com.br/templates) ·
[UI Builder](https://ui.lopessoftware.com.br/ui-builder) ·
[Changelog](./CHANGELOG.md)

</div>

---

## Início rápido

```bash
npm install github:LOPES-Cristiano/lopes-ui
npx lopes-ui init
```

```tsx
import { Button, Toaster, toast } from "lopes-ui";

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Button variant="primary" onClick={() => toast.success("Salvo com sucesso!")}>
        Salvar alterações
      </Button>
    </>
  );
}
```

<details>
<summary><strong>Sumário completo da documentação técnica</strong></summary>

1. [Visão geral e arquitetura dual](#1-visão-geral-e-arquitetura-dual)
2. [Stack e versões](#2-stack-e-versões)
3. [Instalação no projeto consumidor (CLI)](#3-instalação-no-projeto-consumidor-cli)
4. [Subpath exports e tree-shaking](#4-subpath-exports-e-tree-shaking)
5. [Como rodar localmente (playground `:3002`)](#5-como-rodar-localmente-playground-3002)
6. [Estrutura de pastas](#6-estrutura-de-pastas)
7. [Design tokens e identidade visual](#7-design-tokens-e-identidade-visual)
8. [Sistema de tema (light / dark / system)](#8-sistema-de-tema-light--dark--system)
9. [Arquitetura do Shell (Header ↔ Sidebar)](#9-arquitetura-do-shell-header--sidebar)
10. [Sidebar](#10-sidebar)
11. [Catálogo de componentes](#11-catálogo-de-componentes)
12. [Exemplos de uso](#12-exemplos-de-uso)
13. [Controle de acesso (RBAC)](#13-controle-de-acesso-rbac)
14. [Hooks (`lopes-ui/hooks`)](#14-hooks-lopes-uihooks)
15. [Utilitários (`lopes-ui/utils`)](#15-utilitários-lopes-uiutils)
16. [Convenções e guia de contribuição](#16-convenções-e-guia-de-contribuição)
17. [Testes e qualidade](#17-testes-e-qualidade)
18. [Build e publicação](#18-build-e-publicação)
19. [Roadmap e pendências](#19-roadmap-e-pendências)

</details>

---

## 1. Visão geral e arquitetura dual

O repositório opera em duas frentes:

1. **Biblioteca empacotada (`dist/`)** — compilada com `tsup` em ESM e CJS com declarações TypeScript, diretiva `"use client"` injetada automaticamente nos bundles de componentes/hooks (verificada em CI via `check:bundle` com orçamento de tamanho e redução de **-46,9%** em `dist/index.mjs`), folha de tokens `lopes-ui/styles.css` e **9 subpaths** que isolam dependências opcionais pesadas (Tiptap, TanStack, Shiki, MapLibre, cenas isométricas). O pacote publica apenas `dist/` (`"files": ["dist"]`) e expõe o binário `lopes-ui` (`dist/cli.js`).
2. **Showcase interativo, Documentação & Playground (`app/`)** — aplicação Next.js na porta **3002** com hub de documentação (`/docs` + 4 guias), Playground Interativo (`/docs/playground`), `ThemeCustomizer` ao vivo no cabeçalho, busca `⌘K` com sinônimos, catálogo vivo de **158 entradas** com **100% de cobertura `Preview | Código`** em todos os **217 `DemoCard`s**, vitrines temáticas (`/showcase/*`), templates corporativos (`/templates`) e construtor visual (`/ui-builder`).

---

## 2. Stack e versões

| Camada / pacote | Versão (`package.json`) | Papel |
| :--- | :--- | :--- |
| Next.js (App Router) | `^16.4.6` | Showcase e compatibilidade RSC (peer `>=14`) |
| React / React DOM | `19.2.4` | `useSyncExternalStore`, `flushSync`, compound components (peer `>=18`) |
| Tailwind CSS | `^4.2.2` | Tokens CSS-first (`@theme inline`), dark mode, `@source` |
| TypeScript | `^5` | Tipagem estrita e `.d.ts` (`tsconfig.build.json`) |
| Radix UI | `^1.x` / `^2.x` | `Dialog`, `AlertDialog`, `Popover`, `Select`, `DropdownMenu`, `Switch`, `Tooltip`, `Slot` |
| CVA + `tailwind-merge` + `clsx` | `^0.7.1` / `^3.6.0` / `^2.1.1` | Variantes tipadas e merge determinístico de classes |
| `react-hot-toast` | `^2.6.0` | Base do `Toast` |
| Lucide React | `^1.29.0` (peer `>=0.400.0`) | Ícones oficiais |
| Motion | `^12.40.0` (peer `>=11`) | Micro-interações e física de mola |
| Zod *(opcional)* | `^4.4.3` | Validação em `<ZodForm />` |
| Tiptap v3 *(opcional)* | `^3.31.3` | `lopes-ui/rich-text` |
| TanStack Table / Virtual *(opcional)* | `^8.21.3` / `^3.14.15` | `lopes-ui/spreadsheet` |
| Shiki *(opcional)* | `^4.4.2` | `lopes-ui/code-block` |
| MapLibre GL *(opcional)* | `^6.18.0` (peer `>=4.0.0`) | `<Map />` / `<MapView />` |
| tsup | `8.5.1` | Bundles da biblioteca, utils e CLI |
| Vitest + Testing Library + jsdom | `^5.1.2` / `^16.3.3` / `^31.0.1` | Testes unitários |
| ESLint | `^9` + `eslint-config-next` | Lint |

---

## 3. Instalação no projeto consumidor (CLI)

Em um projeto Next.js/React com Tailwind CSS v4:

```bash
npx lopes-ui init                 # core: lucide-react, motion, zod + configuração do globals.css
npx lopes-ui init --tiptap        # + extensões @tiptap/* (RichTextEditor, EmailComposer)
npx lopes-ui init --spreadsheet   # + @tanstack/react-table e @tanstack/react-virtual
npx lopes-ui init --code          # + shiki (CodeBlock)
npx lopes-ui init --all           # todos os grupos opcionais
npx lopes-ui doctor               # diagnostica peer dependencies, Tailwind v4 (@source) e RSC
npx lopes-ui init --help
```

> Para `<Map />` / `<MapView />`, instale também `maplibre-gl`.

O `init` (fonte em `cli/index.ts`):

1. Detecta o gerenciador de pacotes (`npm`, `pnpm`, `yarn`, `bun`) pelo lockfile.
2. Instala apenas as peer dependencies ausentes.
3. Localiza o `globals.css` (`app/globals.css`, `src/app/globals.css`, …) e injeta após `@import "tailwindcss";`:

```css
@import "tailwindcss";
@import "lopes-ui/styles.css";
@source "../node_modules/lopes-ui/dist";
```

---

## 4. Subpath exports e tree-shaking

| Subpath | Fonte | Conteúdo | Peers extras |
| :--- | :--- | :--- | :--- |
| `lopes-ui` | `components/index.ts` | Componentes de produto, formulários (`form/*`), header, `FormModal`, mapas, códigos de barras/QR, RBAC (`Can`, `AccessGuard`, `Controllable`, `useAccessControl`), `ThemeContext`, `ShellContext` | `lucide-react`, `motion`, `zod` (opcional), `maplibre-gl` (só `<Map>`) |
| `lopes-ui/primitives` | `components/primitives/index.ts` | 18 primitivas Radix + CVA: `Button`, `Badge`, `Input`, `Textarea`, `Skeleton`, `Dialog`, `AlertDialog`, `Sheet`, `Table`, `Popover`, `Tooltip`, `Switch`, `DropdownMenu`, `Select`, `Tabs`, `HoverCard`, `Separator`, `ScrollArea` | — |
| `lopes-ui/rich-text` | `components/rich-text/index.ts` | `RichTextEditor`, `RichTextField`, `RichTextViewer`, `EmailComposer` | `@tiptap/*` |
| `lopes-ui/spreadsheet` | `components/spreadsheet/index.ts` | `Spreadsheet` e tipos | `@tanstack/*` |
| `lopes-ui/code-block` | `components/CodeBlock.tsx` | `CodeBlock` multi-tema | `shiki` |
| `lopes-ui/isometric` | `components/isometric/index.ts` | Kit de cenas isométricas (`iso-kit`, `live`, `scene`, `presets`, `IsometricBench`, `IsometricShowcase`) | — |
| `lopes-ui/hooks` | `hooks/index.ts` | Hooks utilitários (ver [§14](#14-hooks-lopes-uihooks)) | — |
| `lopes-ui/utils` | `utils/index.ts` | Utilitários puros, bundle **isomórfico** sem `"use client"` (ver [§15](#15-utilitários-lopes-uiutils)) | — |
| `lopes-ui/styles.css` | `styles/lopes-ui.css` | Tokens, `@theme inline`, animações, safe-areas, scrollbars | Tailwind v4 |

**Fronteira `lopes-ui` × `lopes-ui/primitives`:** para os 8 pares sobrepostos (`Button`, `Badge`, `HoverCard`, `ScrollArea`, `Separator`, `Skeleton`, `Table`, `Tabs`), prefira os exports de `lopes-ui` nas telas de produto (já trazem `componentId`, tooltip, confirm, loading, `FieldWrapper`). Use `primitives` apenas para construir novos componentes compostos ou quando precisar de API puramente Radix/CVA.

---

## 5. Como rodar localmente (playground `:3002`)

Pré-requisitos: Node.js 18+ (o CLI é compilado para `node18`) e npm. Não há variáveis de ambiente obrigatórias.

```bash
cd lopes-ui
npm install      # também executa `prepare` → tsup (gera dist/)
npm run dev      # http://localhost:3002
```

| Script | Descrição |
| :--- | :--- |
| `npm run dev` | Next.js dev em `0.0.0.0:3002` |
| `npm run build` / `npm run start` | Build e execução do showcase |
| `npm run build:lib` | Empacota biblioteca + CLI em `dist/` via `tsup` (também em `prepare`) |
| `npm run lint` | ESLint 9 |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` / `npm run test:watch` | Vitest (jsdom) |
| `npm run check:registry` | Garante que todo arquivo de `components/` e `components/form/` está em `app/components/registry.ts` |
| `npm run check:bundle` | Valida orçamento de tamanho dos bundles em `dist/` e diretivas `"use client"` (RSC) |

### Rotas do showcase

- `/` — visão geral, preview ao vivo e atalhos.
- `/docs` — hub de documentação + 4 guias (`/docs/theming`, `/docs/rbac`, `/docs/forms`, `/docs/cli`).
- `/docs/playground` — Playground Interativo com edição de props e código TSX ao vivo.
- `/components` e `/components/[slug]` — catálogo pesquisável A–Z (217 `DemoCard`s com 100% `Preview | Código`).
- `/showcase/{actions, animation, animations, communication, data, display, enterprise, forms, isometric, navigation, primitives, tokens}` — vitrines por domínio.
- `/templates` — layouts corporativos prontos; `/ui-builder` — construtor visual.
- `/access-denied` — demonstração de bloqueio RBAC 403; `/cause-error` — teste de `ErrorBoundary`.

---

## 6. Estrutura de pastas

```text
lopes-ui/
├── .github/                  # Workflows de CI e templates de PR / Issues
├── app/                      # Showcase Next.js (porta 3002)
│   ├── _components/          # Casca exclusiva do showcase (AppSidebar, SiteHeader, ThemeCustomizer, ui-builder)
│   ├── docs/                 # Hub de documentação, guias (theming, rbac, forms, cli) e Playground
│   ├── components/           # Catálogo: registry.ts, ComponentsFeed.tsx, demos/<categoria>.tsx, [slug]/
│   ├── showcase/             # Vitrines por domínio (cascas finas sobre app/components/demos)
│   ├── templates/  ui-builder/  access-denied/  cause-error/
├── cli/index.ts              # Binário `npx lopes-ui init` e `npx lopes-ui doctor`
├── components/               # Código-fonte da biblioteca (158 componentes, módulos coesos)
│   ├── primitives/           # 18 primitivas Radix + CVA
│   ├── form/                 # Campos, seletores (incluindo SelectField modularizado) e <ZodForm />
│   ├── header/               # Brand, Nav, SearchInput, ProfileMenu, ProfileActions, ProfileTrigger
│   ├── sidebar/              # Submódulos do <Sidebar /> (pins, grupos, submenus, storage, UserPopover)
│   ├── data-table/           # Submódulos do <DataTable />, DataTableToolbar e DataTableMobileCard
│   ├── chart/                # Chart2D, Chart3D e utilitários modulares
│   ├── code-editor/  kanban/  email-composer/  isometric/  rich-text/  spreadsheet/  schemas/
│   └── patterns/form-modal/  # CompoundFormModal / FormDialog
├── hooks/                    # Hooks reutilizáveis (lopes-ui/hooks)
├── utils/                    # Utilitários puros (lopes-ui/utils)
├── styles/lopes-ui.css       # Fonte da verdade dos tokens → copiado para dist/styles.css
├── scripts/                  # check-registry.mjs e check-bundle.mjs
├── tests/                    # 38 suítes Vitest + Testing Library e E2E smoke com Playwright
├── CONTRIBUTING.md           # Guia de contribuição e padrões de PR
├── index.ts                  # Re-export raiz (+ Map/MapView/MapMarker/MapControls/useMap)
└── tsup.config.ts            # 3 bundles: biblioteca ("use client"), utils (isomórfico), CLI (node18)
```

> `AppSidebar`, `SiteHeader` e o UI Builder ficam em `app/_components/` por serem exclusivos do showcase. Aplicações consumidoras usam `<Sidebar />`, `<Header />` e `<HeaderWrapper />` exportados por `lopes-ui`.

---

## 7. Design tokens e identidade visual

Fonte da verdade: [`styles/lopes-ui.css`](styles/lopes-ui.css). Tokens declarados em `:root` (light), sobrescritos em `.dark` e expostos ao Tailwind via `@theme inline`.

### Princípios

1. **Neutro corporativo + destaque controlado** — superfícies neutras de alto contraste; `--primary` em preto/zinc; `--brand` índigo reservado para marca, abas ativas, links e CTAs estratégicos.
2. **Densidade sem poluição** — espaçamento compacto, bordas sutis, elevação em camadas, alinhamento óptico texto/ícone (`.lopes-trim-cap`).
3. **Zero stagger na troca de tema** — ver [§8](#8-sistema-de-tema-light--dark--system).
4. **Acessibilidade por padrão** — contraste WCAG AA, foco visível, `prefers-reduced-motion` e `forced-colors: active`.
5. **Performance** — nunca `transition-all`; animar apenas `colors`, `opacity`, `transform`, `box-shadow`.

### Superfícies e ações

| Token | Utilitário | Light | Dark | Uso |
| :--- | :--- | :--- | :--- | :--- |
| `--background` | `bg-background` | `#ffffff` | `#09090b` | Canvas |
| `--foreground` | `text-foreground` | `#09090b` | `#fafafa` | Texto principal |
| `--surface` | `bg-surface` / `bg-card` | `#ffffff` | `#09090b` | Cards, modais, popovers |
| `--surface-muted` | `bg-surface-muted` / `bg-muted` | `#f4f4f5` | `#18181b` | Fundos sutis, cabeçalhos de tabela |
| `--surface-muted-foreground` | `text-muted-foreground` | `#71717a` | `#a1a1aa` | Texto secundário |
| `--primary` | `bg-primary` | `#18181b` | `#fafafa` | Ação primária |
| `--brand` | `bg-brand` | `#4f46e5` | `#6366f1` | Destaque de marca, `accent-color` |
| `--border` / `--border-strong` | `border-border` | `#e4e4e7` / `#d4d4d8` | `#27272a` / `#3f3f46` | Divisores, contornos |
| `--ring` | `ring-ring` | `#18181b` | `#fafafa` | Anel de foco |

`--brand` possui a família completa `-hover`, `-foreground`, `-soft`, `-soft-foreground`, `-border`.

### Status semânticos

Cada família expõe base, `-foreground`, `-hover`, `-soft`, `-soft-foreground` e `-border`:

| Família | Light | Dark | Uso |
| :--- | :--- | :--- | :--- |
| `danger` | `#dc2626` | `#f87171` | Erros, alertas críticos |
| `destructive` | `var(--danger)` | `#dc2626` (texto `#fff`) | Botões destrutivos |
| `success` | `#047857` | `#10b981` | Confirmações, concluído |
| `warning` | `#b45309` | `#f59e0b` | Avisos, pendências |
| `info` | `#0369a1` | `#38bdf8` | Informações, dicas |

### Geometria, elevação, tipografia e shell

- **Raios:** `--radius-control: 0.5rem` (botões, inputs, chips) · `--radius-card: 0.875rem` · `--radius-overlay: 1rem` (modais, drawers, popovers).
- **Sombras:** `--shadow-control` → `--shadow-card` → `--shadow-floating` → `--shadow-overlay` (calibradas por tema).
- **Fontes:** sans `var(--font-geist-sans), ui-sans-serif, system-ui`; mono `var(--font-geist-mono), ui-monospace`. Chrome (Header/Sidebar): `--app-chrome-font-size: 0.875rem` (450) e `--app-chrome-muted-font-size: 0.75rem` (400).
- **Shell:** `--header-height: 4rem`, `--sidebar-width: 16rem`, `--sidebar-collapsed-width: 4rem`.

### Recursos nativos da plataforma

- `color-scheme` e `accent-color` declarados em `:root` / `.dark` (e `viewport.colorScheme = "light dark"` no layout) para tematizar controles nativos e scrollbars.
- `.lopes-trim-cap` — `text-box: trim-both cap alphabetic` em `Button` e `Badge`.
- `.lopes-scroll-shadow-x` — `container-type: scroll-state` + `@container scroll-state(scrollable: …)` sinaliza rolagem horizontal sem JS.
- `@media (prefers-reduced-motion: reduce)` inibe deslocamentos (spinners giram em 6s) e `@media (forced-colors: active)` é suportado.

---

## 8. Sistema de tema (light / dark / system)

Arquivo: `components/ThemeContext.tsx`. Store externo simples integrado via `useSyncExternalStore` (sem Redux/Zustand).

- **API:** `ThemeProvider`, `ThemeScript` (script inline anti-FOUC no `<head>`), `useTheme()`, `ThemeToggle`. Modos: `light`, `dark`, `system` (`ThemeMode`); tema resolvido `light | dark`.
- **Dark mode Tailwind v4:** variante `@custom-variant dark (&:where(.dark, .dark *))` — ativada pela classe `.dark` no `<html>`, não por media query. Use `suppressHydrationWarning` no `<html>`.
- **Persistência:** `localStorage["theme"]` + cookie `lopes_theme` gravado no **domínio compartilhado** (sincroniza entre subdomínios dos apps), com cookies auxiliares `lopes_theme_uid` / `lopes_theme_pending_sync`. Sem preferência, segue `prefers-color-scheme`.
- **Sincronização entre abas:** `BroadcastChannel` + evento `storage`; evento DOM `lopes:theme-user-change` em trocas iniciadas pelo usuário.
- **Troca sem stagger:** `applyTheme` adiciona `.no-transition` ao `<html>`, alterna `.dark`, força reflow (`void el.offsetHeight`), persiste, notifica listeners dentro de `flushSync` (React commita no mesmo frame do CSS) e remove `.no-transition`. `setTimeout`/`requestAnimationFrame` não garantem o commit — por isso `flushSync`, que só deve ser chamado fora de render (ex.: event handler).

---

## 9. Arquitetura do Shell (Header ↔ Sidebar)

Arquivo: `components/ShellContext.tsx`. `ShellProvider` é o único estado global de layout e coordena `Header`, `Sidebar` e conteúdo sem acoplamento direto.

| Campo | Descrição |
| :--- | :--- |
| `sidebarCollapsed` / `toggleSidebar` | Estado recolhido; persiste em cookie `shell_sidebar_collapsed` + `localStorage` |
| `mobileSidebarOpen` / `setMobileSidebarOpen` | Gaveta mobile |
| `hasSidebar` / `sidebarMounted` | Há sidebar na rota (hint SSR via `defaultHasSidebar`) / montada no DOM |
| `_registerSidebar` | Uso interno: o `<Sidebar>` registra-se ao montar; contador com debounce de 300 ms evita flash em navegações client-side |

Também exporta `triggerShellBack()` / `useOnShellBack()` (evento `lopes-ui:back`, configurável por `backEventName`) para integração com o botão voltar (ex.: WebView do Super App).

**SSR sem flash:** leia o cookie no layout raiz e passe `defaultCollapsed`:

```tsx
// app/layout.tsx
const collapsed = (await cookies()).get("shell_sidebar_collapsed")?.value === "true";
<ThemeProvider>
  <ShellProvider defaultCollapsed={collapsed} defaultHasSidebar>
    <SiteHeader />
    <div className="flex flex-1"><AppSidebar /><main className="flex-1 overflow-auto">{children}</main></div>
  </ShellProvider>
</ThemeProvider>
```

**Header** (`components/Header.tsx`) tem dois modos automáticos:
- **fused** (`hasSidebar`): header em largura total; no mobile (< md) só brand + hambúrguer, navegação na gaveta.
- **standalone**: brand à esquerda, nav desktop e hambúrguer local no mobile.

Props principais: `brand`, `nav`, `search`, `extra`, `profile`, `navDropdown` (padrão `false`), `sticky` (padrão `true`), `componentId`.

---

## 10. Sidebar

Arquivo: `components/Sidebar.tsx` (+ submódulos em `components/sidebar/`). Navegação colapsável com itens aninhados, pins, badges, anúncios, perfil e modo mobile.

| Grupo | Props |
| :--- | :--- |
| Identidade | `title`, `subtitle`, `logo`, `headerExtra`, `className`, `isolated` (não registra no Shell — para previews) |
| Collapse | `collapsible`, `defaultCollapsed`, `collapsed` / `onCollapsedChange` (controlado); sincroniza com o Shell quando não isolada |
| Mobile | `mobileOpen` / `onMobileOpenChange` (normalmente gerenciado pelo Shell) |
| Navegação | `groups: SidebarNavGroup[]`, `onNavigate` |
| Persistência | `pinnable` + `pinsStorageKey` (padrão `sidebar-pins`), `groupsStorageKey` (padrão `sidebar-groups`), `submenusStorageKey` (padrão `${groupsStorageKey}-submenus`) — use chaves por aplicação/usuário para isolar o estado |
| Perfil | `user: SidebarUser` (`name`, `email`, `avatar`, `initials`, `status`, `role`), `footerItems`, `footerExtra` |
| Avisos | `announcements: SidebarAnnouncement[]` (`variant`, `dismissible`, `action`) |

- **`SidebarNavItem`:** `id`, `componentId`, `label`, `href`, `icon`, `badge`, `badgeVariant`, `description`, `disabled`, `active`, `divider`, `children`, `onClick`. Itens são filtrados por permissão (`canAccess`) e busca via `filterNavItems`.
- **Recolhida:** só ícones; tooltips renderizados via `createPortal` no `document.body` (para não serem cortados pelo `overflow`); `UserPopover` mostra só o avatar.
- **Pins:** seção "Fixados" no topo; identificador do pin = `item.id` → `item.href` → `item.label`.
- **UserPopover:** com `user`, o rodapé abre um popover para cima com dados do usuário e os `footerItems`; sem `user`, os `footerItems` aparecem como botões.

---

## 11. Catálogo de componentes

O catálogo canônico é `app/components/registry.ts` (158 entradas). Resumo por família:

- **Formulários** — `TextField`, `TextareaField`, `NumberField`, `PriceInput`/`CurrencyField`, `InputGroup`, `OTPInput`, `PasswordStrength`, `InlineEdit`, `MentionsField`; `SelectField`, `NativeSelect`, `AutocompleteField`, `MultiSelectField`, `CascaderField`, `TreeSelectField`, `RadioGroupField`, `Checkbox`, `CheckboxGroup`, `Switch`, `SegmentedControl`, `ToggleGroup`, `TransferList`, `ScopeSelector`; `DateField`, `DatePickerField`, `DateRangePickerField`, `MonthPickerField`, `TimeField`, `TimePickerField`; `TagInputField`, `TagsInput`, `FilterChips`, `ColorPickerField`, `SliderField`, `RatingField`, `FileField`, `FileDropzone`, `SignaturePad`; `FieldWrapper`, `Form`, `ZodForm`.
- **Dados e analytics** — `DataTable` (ordenação, seleção, paginação, ações em lote, expansão, exportação, `DataTableMobileCard`), `ExpandableDataCard`, `Table`, `Spreadsheet`, `FilterBar`, `Pagination`; `StatCard`, `KpiCarousel`, `AnimatedNumber`, `LeaderboardPodium`, `Chart`, `TouchChartCard`; `DescriptionList`, `DetailLayout`, `TreeView`, `KanbanBoard`, `SortableList`, `Timeline`, `ActivityFeed`, `Agenda`, `Calendar`, `SmartObject`, `JsonViewer`, `Diff`, `CodeBlock`, `CodeEditor`; `Barcode` (EAN-13/Code128), `QRCode` (PIX/etiquetas), `Map`, `HighlightText`.
- **Navegação e layout** — `ShellProvider`, `Sidebar`, `Header`, `HeaderWrapper`, `Footer`, `PageHeader`, `Breadcrumb`, `AppLauncher`, `TenantSwitcherModal` (seletor multi-filial); `CommandMenu` (`Ctrl+K`), `ContextMenu`, `Tabs`, `Stepper`, `TableOfContents`, `Dock`, `SpeedDial`, `FloatButton`, `QuickActions`, `ActionGridCard`; `Card`, `BentoGrid`, `SplitPane`, `Accordion`, `Collapsible`, `MotionCollapse`, `StaggerList`, `ScrollArea`, `Separator`, `Stack`, `AspectRatio`, `Masonry`, `Carousel`, `Watermark`.
- **Modais e feedback** — `Modal`, `FormModal`, `CompoundFormModal`/`FormDialog`, `Drawer`, `CnpjLookupModal`, `CameraCaptureModal`; `Confirm` (`mode="dialog" | "popover" | "password"`); `State` (`kind="empty" | "result" | "page"`, inclui páginas 401/403/404/500), `Alert`, `Toast`, `ErrorBoundary`, `CookieBanner`; `Badge` (`dot`, `pulse`), `Indicator`, `SplitCounterBadge`, `Progress`, `Loading`, `Skeleton*`, `ServiceStatusCard`, `Countdown`, `ActiveTimerWidget`, `PullToRefresh`, `Tour`.
- **Comunicação, mídia e tema** — `ChatWindow`, `ChatMessage`, `ChatComposer`, `ChatConversationItem`, `InboxList`, `EmailComposer`, `RichTextEditor`/`RichTextField`/`RichTextViewer`, `NotificationBell`, `EmojiPicker`; `Avatar`, `HoverCard`, `HoverGallery`, `ImageLightbox`, `Snippet`, `Kbd`, `ShortcutHint`, `Spoiler`, `Swap`, `TextRotate`, `Marquee`, `Mask`, `Mockup`, `ThemeProvider`/`ThemeScript`/`useTheme`, `ThemeToggle`, `LoginForm`.
- **Isométrico** (`lopes-ui/isometric`) — `IsometricBench`, `IsometricShowcase`, presets e primitivas de cena.

---

## 12. Exemplos de uso

### Campos monetários

```tsx
import { NumberField, PriceInput } from "lopes-ui";

<PriceInput label="Preço à vista — Plano Corporativo Anual"
  value={preco} onChange={setPreco} currency="BRL" locale="pt-BR" />
<NumberField label="Garantia estendida" value={meses ?? ""} onValueChange={setMeses}
  suffix="meses" min={3} max={60} step={3} />
```

### KPIs mobile-first

```tsx
import { KpiCarousel, ExpandableDataCard } from "lopes-ui";

<KpiCarousel desktopColumns={3} items={[
  { id: "fat-sp", title: "Faturamento Regional — Sudeste", numericValue: 1485200.5, numberFormat: "currency",
    trend: { value: 12.4, label: "vs. mês anterior" } },
  { id: "fat-sul", title: "Faturamento Regional — Sul", numericValue: 1920450, numberFormat: "currency" },
  { id: "aprovacao", title: "Taxa de Aprovação", numericValue: 84.6, numberFormat: "percent" },
]} />

<ExpandableDataCard code="FIL-01" tone="brand" title="Unidade 01 — Matriz Centro (SP)"
  subtitle="Operações & Atendimento · (11) 3221-0000"
  primaryLabel="Meta mensal atingida" primaryValue={{ value: 96.4, format: "percent" }}
  metrics={[{ label: "Vendas Diretas", value: "R$ 540.200,00" }, { label: "Contratos Recorrentes", value: "R$ 612.800,00" }]} />
```

### Confirmação e estado unificados

```tsx
import { Confirm, State, Button } from "lopes-ui";

<Confirm mode="popover" tone="warning" title="Liberar remessa de pedidos?"
  description="O lote da unidade Campinas (SP) será confirmado para expedição."
  confirmLabel="Confirmar expedição" onConfirm={confirmarExpedicao}>
  <Button variant="primary">Liberar expedição</Button>
</Confirm>

<State kind="empty" title="Nenhuma remessa programada para Campinas (SP)"
  description="Selecione outra unidade ou crie um novo lote." />
```

### Modal de formulário

```tsx
import { FormModal, FormSection, TextField, SelectField } from "lopes-ui";

<FormModal open={open} onClose={() => setOpen(false)} title="Cadastrar unidade / depósito"
  subtitle="Unidades de São Paulo (11) e Paraná (41)" onSave={salvar} saveLabel="Salvar unidade">
  <FormSection title="Identificação">
    <TextField label="Nome da unidade" placeholder="Ex.: Unidade 04 — Curitiba (PR)" required />
    <TextField label="Telefone comercial" placeholder="(11) 3421-0000" />
    <SelectField label="UF" options={[{ label: "São Paulo (SP)", value: "SP" }, { label: "Paraná (PR)", value: "PR" }]} />
  </FormSection>
</FormModal>
```

Para formulários com fechamento protegido, combine com `useUnsavedChangesGuard` / `useDirtySnapshot` (ver [§14](#14-hooks-lopes-uihooks)).

---

## 13. Controle de acesso (RBAC)

Primitivas alinhadas ao catálogo de tarefas do backend (`@RequireTask`):

- **`<AccessControlProvider initialTasks initialIsAdmin>`** + **`useAccessControl()`** (alias `usePermission`) — expõe `tasks`, `isAdmin`, `hasTask(task)`, `hasAnyTask(tasks)`, `hasAllTasks(tasks)` e `canAccess(componentIdOrTask)`.
- **`<Can task="ERP.VENDA.APROVAR">`** / **`<Can componentId="…">`** — renderização condicional com `fallback`.
- **`<AccessGuard>`** + **`<AccessDeniedState>`** — protege páginas inteiras com bloqueio padronizado 403 (ver `/access-denied`).
- **`<Controllable componentId>`** — acopla `componentId` para governança granular.
- Componentes interativos aceitam `componentId?: string` e emitem `data-component-id`; a `Sidebar` filtra itens por `componentId`.

**Convenção de `componentId`:** `<produto>.<modulo>.<acao>` ou `<dominio>.<recurso>.<acao>` (ex.: `erp.produto.cadastrar`, `pdv.venda.finalizar`, `chat.mensagem.enviar`). O frontend apenas oculta/desabilita; a autorização efetiva é sempre do backend.

---

## 14. Hooks (`lopes-ui/hooks`)

| Hook / função | Descrição |
| :--- | :--- |
| `useAsyncButton` | Loading, bloqueio de duplo clique e erro em ações assíncronas |
| `useAsyncAutocomplete` | Busca com debounce, cache, `AbortController` e loading |
| `useMediaQuery` / `useIsMobile` / `useIsCompactViewport` | Media queries SSR-safe (`< 768px` mobile, `< 640px` compacto) |
| `useIsLopesMobileApp` / `getLopesMobileBridge` | Detecta a WebView do Super App mobile e expõe a ponte nativa (`scanBarcode`, `openFilialPicker`, `openApp`) |
| `useModal` | Abertura/fechamento/payload tipado (`ModalState<T>`) |
| `useToast` | Disparo de notificações |
| `useGlobalKeyShortcuts` | Atalhos globais de teclado (opcionalmente ignorando inputs) |
| `useBodyScrollLock` | Bloqueio de scroll com compensação da scrollbar |
| `calcCursorPos` / `calcSmartPos` / `calcSubMenuPos` | Posicionamento anti-colisão na viewport |
| `useSoundNotification` / `playNotificationChime` | Alerta sonoro via Web Audio API |
| `useUnsavedChangesGuard` / `useDirtySnapshot` | Intercepta fechamento de `Drawer`/`FormModal` com alterações não salvas ("Salvar e fechar", "Continuar editando", "Descartar alterações"); `useDirtySnapshot` detecta divergência do estado inicial |

`useTheme` (ThemeContext) e `useShell` (ShellContext) são exportados pela raiz `lopes-ui`.

---

## 15. Utilitários (`lopes-ui/utils`)

| Módulo | Responsabilidade |
| :--- | :--- |
| `cn` | `clsx` + `tailwind-merge` |
| `currency` | Formatação/parsing BRL e ISO 4217 |
| `date` | Formatação, parsing ISO e datas relativas pt-BR |
| `document` | Validação/máscara de CPF e CNPJ numérico e **alfanumérico** (padrão RFB) |
| `extenso` | Valores por extenso (contratos, promissórias, recibos) |
| `exporters` | Exportação CSV/TSV/JSON com BOM UTF-8 |
| `crossTabSync` | Canal tipado `BroadcastChannel` + fallback `storage` |
| `filterNavItems` | Filtro recursivo de árvores de navegação por texto e RBAC |
| `file` | Bytes, extensão, Base64, MIME |
| `overlay` | Pilha global de overlays (coordenação de `Escape` e foco) |
| `sanitize` | Sanitização defensiva de HTML contra XSS |
| `string` | `slugify`, iniciais, truncamento, capitalização |

---

## 16. Convenções e guia de contribuição

Consulte também o guia completo em [`CONTRIBUTING.md`](./CONTRIBUTING.md) e utilize os templates de PR e Issues em `.github/`.

### Restrições de stack
- `"use client"` apenas quando necessário (os bundles da lib já recebem o banner).
- Tailwind v4 apenas — sem CSS modules/styled-components; `cn`/`twMerge` para condicionais. Use os **tokens semânticos** (`bg-surface`, `text-muted-foreground`, `border-border`, `bg-brand`…) em vez de cores cruas.
- TypeScript estrito, sem `any`; exporte os tipos das props.
- Ícones só `lucide-react`; animações só `motion/react`. Novas dependências exigem aprovação (e, se pesadas, devem ir para subpath com peer opcional).

### Checklist de novo componente
- [ ] Arquivo em `components/<Nome>.tsx` (ou subpasta), props tipadas e exportadas.
- [ ] Funciona em light/dark (tokens ou classes `dark:`).
- [ ] Aceita `className` aplicado via `twMerge`.
- [ ] Elementos interativos aceitam `componentId` e emitem `data-component-id`.
- [ ] Exportado em `components/index.ts` (ou no `index.ts` do subpath; novos subpaths exigem entrada em `tsup.config.ts` e `exports` do `package.json`).
- [ ] Entrada em `app/components/registry.ts` + demo em `app/components/demos/<categoria>.tsx`.
- [ ] `npm run check:registry && npm run typecheck && npm test && npm run build:lib && npm run check:bundle`.

### Acessibilidade e movimento (obrigatórios)
1. Nunca remover `outline` sem `focus-visible:ring-2 focus-visible:ring-ring/40` (ou `focus-within` no container).
2. Botões só com ícone têm `aria-label`; ícones decorativos `aria-hidden="true"`.
3. Inputs inválidos: `aria-invalid={Boolean(error) || undefined}` + `aria-describedby` para erro/ajuda.
4. Loading: `aria-busy={loading || undefined}` e spinner `aria-hidden`.
5. Proibido `transition-all`; use `transition-colors`, `-opacity`, `-transform` ou listas explícitas. Duração padrão `duration-150` (≥ 300 ms causa stagger na troca de tema).
6. Componentes com `motion/react` consultam `useReducedMotion()` e desativam deslocamentos.

### Segurança contra hidratação
- Nunca use `Date.now()` / `new Date()` em nível de módulo nem como valor inicial de `useState` em arquivos client.
- Em dados de demo, use âncora ISO fixa: `const REF = new Date("2026-04-05T14:00:00.000Z").getTime();`.
- Timestamps relativos ("há 5 min") recebem `suppressHydrationWarning`.

### Catálogo `/components`
- `/components` é uma página única A–Z com demos renderizadas direto (sem iframe), montadas por `app/components/ComponentsFeed.tsx` apenas quando próximas da tela.
- Demos ficam em `app/components/demos/<categoria>.tsx`, que exporta `use<Categoria>Sections()` → `{ [idDaSeção]: <section id="…"> }`. As páginas `app/showcase/<categoria>/page.tsx` são cascas finas que reutilizam essas seções — edite sempre o arquivo de demos.
- Entrada no registro: `e("Nome", "Categoria", "página", "id-da-seção", "descrição")`; o `id-da-seção` deve existir em `demos/<página>.tsx`. Componentes que compartilham seção mostram a demo só no primeiro (A–Z).
- Como o feed desmonta demos fora da tela, estado que precise sobreviver fica no corpo do hook da categoria.
- Para aparecer na navegação do showcase, adicione o item em `app/_components/AppSidebar.tsx` com `href` no padrão `/showcase/{categoria}#{ancora}`.

---

## 17. Testes e qualidade

- **Vitest** (`vitest.config.mts`): ambiente `jsdom`, `globals`, setup em `tests/setup.ts`, padrão `tests/**/*.test.{ts,tsx}`, alias `@` → raiz.
- **Cobertura atual:** **38 suítes de testes unitários (343 testes)** cobrindo componentes, hooks, utilitários, RBAC, formulários, gráficos, árvores, modais, `Isometric` e `ui-builder-coverage`, além de **testes E2E smoke com Playwright**.
- **Gates antes de publicar:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run check:registry`, `npm run build:lib` e `npm run check:bundle`.

---

## 18. Build e publicação

`tsup.config.ts` gera três bundles em `dist/`:

1. **Biblioteca** (`index`, `primitives`, `rich-text`, `spreadsheet`, `code-block`, `isometric`, `hooks`) — ESM + CJS + `.d.ts`, sourcemaps, splitting, banner `"use client"`; React, Next, Radix, TanStack, Tiptap, Shiki, MapLibre, Motion, Zod etc. são externos. Ao final copia `styles/lopes-ui.css` → `dist/styles.css`.
2. **Utils** — ESM + CJS isomórfico (sem `"use client"`), utilizável no servidor.
3. **CLI** — CJS para `node18` → `dist/cli.js` (bin `lopes-ui`).

O build roda automaticamente em `prepare` (instalação via git/`npm install`). Apenas `dist/` é publicado. `sideEffects` restringe-se a `**/*.css`. Na v1.5.0, o bundle raiz (`dist/index.mjs`) foi reduzido em **-46,9%** (com modularização de `Chart2D`, `Chart3D`, `CodeEditor`, `KanbanBoard`, `SelectField`, `EmailComposer`, `rich-text/Toolbar` e `DataTableToolbar`), e `npm run check:bundle` garante em CI o orçamento de tamanho e a presença correta de `"use client"` para RSC.

---

## 19. Roadmap e pendências

- **Inventário automatizado de `componentId` (não implementado):** extrator estático (`ts-morph`/Babel) gerando `manifest.json` em CI, sincronização com o banco (diff New/Removed/Changed) e tela administrativa para aprovar e atribuir permissões, com cache e auditoria. Hoje a governança é manual via `componentId` + `AccessControlProvider`.
