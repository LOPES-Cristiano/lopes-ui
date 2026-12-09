# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [1.5.0] - 2026-04-12

### Adicionado
- Catálogo consolidado com **158 componentes** acessíveis em `lopes-ui` e seus subpaths.
- Nova documentação guiada em `/docs` com referência de instalação, tokens, tema, shell e boas práticas.
- **Theme Customizer ao vivo** para pré-visualização e ajuste em tempo real de tokens de cor, raio e modo claro/escuro.
- `EmailComposer` com seleção de múltiplos remetentes (`fromOptions`), popover de múltiplas assinaturas HTML (`signatures`) e listas de distribuição (`broadcastLists`) com inserção em 1 clique e deduplicação automática.
- `Tabs` com nova variante visual `segmented`.
- `FloatButtonGroup` com expansão nas **4 direções** (`up`, `down`, `left`, `right`).
- `Tour` com **modo spotlight** ancorado em elementos do DOM via seletor CSS (`target`), cálculo automático de posicionamento e fechamento por `Escape`.
- Motor vetorial 3D **Isometric** (`lopes-ui/isometric`) com cenas interativas, presets e bancada (`IsometricBench`, `IsometricShowcase`).
- Suporte a `variant="animated"` em componentes interativos com respeito a `prefers-reduced-motion`.
- Cobertura expandida para **22+ suítes de testes unitários** com Vitest e Testing Library.

### Alterado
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
