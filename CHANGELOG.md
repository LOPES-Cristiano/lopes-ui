# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [1.5.0] - 2026-04-12

### Adicionado
- Catálogo consolidado com **158 componentes** acessíveis em `lopes-ui` e seus subpaths, com **100% de cobertura `Preview | Código`** em todos os **217 `DemoCard`s**.
- Novo hub de documentação em `/docs` + **4 guias técnicos completos** (`/docs/theming`, `/docs/rbac`, `/docs/forms`, `/docs/cli`) e **Playground Interativo** em `/docs/playground` com geração de código TSX em tempo real.
- **Theme Customizer ao vivo** integrado ao cabeçalho (`SiteHeader`) para pré-visualização e ajuste em tempo real de tokens de cor, raio e modo claro/escuro, aliado à busca `⌘K` com sinônimos.
- Novo comando **`npx lopes-ui doctor`** na CLI para diagnosticar peer dependencies, configuração do Tailwind CSS v4 (`@source`) e diretivas RSC.
- Gate de CI **`npm run check:bundle`** com orçamento de tamanho de bundle e verificação automática da diretiva `"use client"` para React Server Components (RSC).
- Governança de contribuição com **`CONTRIBUTING.md`** e templates oficiais de Pull Request e Issues.
- `EmailComposer` com seleção de múltiplos remetentes (`fromOptions`), popover de múltiplas assinaturas HTML (`signatures`) e listas de distribuição (`broadcastLists`) com inserção em 1 clique e deduplicação automática.
- `Tabs` com nova variante visual `segmented`.
- `FloatButtonGroup` com expansão nas **4 direções** (`up`, `down`, `left`, `right`).
- `Tour` com **modo spotlight** ancorado em elementos do DOM via seletor CSS (`target`), cálculo automático de posicionamento e fechamento por `Escape`.
- Motor vetorial 3D **Isometric** (`lopes-ui/isometric`) com cenas interativas, presets e bancada (`IsometricBench`, `IsometricShowcase`).
- Suporte a `variant="animated"` em componentes interativos com respeito a `prefers-reduced-motion`.
- Cobertura de testes expandida para **38 suítes unitárias (343 testes)** com Vitest e Testing Library + **testes E2E smoke com Playwright**.

### Alterado
- **Otimização de bundle:** redução de **-46,9%** em `dist/index.mjs`, protegida por orçamento automático via `check:bundle`.
- **Modularização arquitetural** de componentes complexos em submódulos coesos: `Chart2D`, `Chart3D`, `CodeEditor`, `KanbanBoard`, `SelectField`, `EmailComposer`, `rich-text/Toolbar` e `DataTableToolbar`.
- Página `/templates` completamente redesenhada com layouts corporativos prontos para uso.
- `Drawer` agora é redimensionável (`resizable`) por padrão.
- `ScopeSelector` migrado para dropdown em **portal** (`createPortal`), evitando recortes por containers com `overflow`.
- Padronização de seletores sobre primitivas **Radix Select** em toda a biblioteca para navegação por teclado e acessibilidade consistentes.

## [1.4.0] - 2026-03-01

### Adicionado
- Arquitetura dual: biblioteca empacotada via `tsup` (`dist/`) com 9 subpath exports (`lopes-ui`, `primitives`, `rich-text`, `spreadsheet`, `code-block`, `isometric`, `hooks`, `utils`, `styles.css`) e showcase interativo em Next.js.
- Sistema de tokens CSS-first em Tailwind CSS v4 (`styles/lopes-ui.css`) com suporte a temas `light`, `dark` e `system` sem stagger.
- Controle de acesso RBAC nativo (`AccessControlProvider`, `Can`, `AccessGuard`, `Controllable`, `useAccessControl`) com suporte a `componentId`.
- Shell unificado (`ShellProvider`, `Header`, `Sidebar`) com sincronização SSR-safe e suporte a mobile.
- CLI `npx lopes-ui init` para instalação automatizada de peer dependencies e configuração do `globals.css`.
- UI Builder visual em `/ui-builder` e verificação automática do catálogo via `npm run check:registry`.
