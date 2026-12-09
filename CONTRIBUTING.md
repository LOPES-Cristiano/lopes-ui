# Guia de Contribuição — Lopes UI

Obrigado pelo interesse em contribuir com a **Lopes UI**! Este guia reúne o fluxo local, os padrões de código e o checklist de validação exigidos para manter a biblioteca consistente, acessível e confiável.

---

## 1. Setup local

### Pré-requisitos
- **Node.js** `>= 20`
- **npm** `>= 10`

### Instalação e execução
```bash
git clone https://github.com/LOPES-Cristiano/lopes-ui.git
cd lopes-ui
npm install
npm run dev
```

O showcase interativo e o UI Builder ficarão disponíveis em **http://localhost:3002**.

### Comandos úteis
| Comando | Finalidade |
| :--- | :--- |
| `npm run dev` | Sobe o showcase Next.js na porta `3002` |
| `npm run typecheck` | Verificação estrita de tipos (`tsc --noEmit`) |
| `npm run lint` | Executa o ESLint |
| `npm run check:registry` | Valida se todos os componentes estão registrados em `app/components/registry.ts` |
| `npm run test` | Executa a suíte de testes unitários com Vitest |
| `npm run test:watch` | Executa o Vitest em modo interativo |
| `npm run build:lib` | Compila os bundles da biblioteca (`dist/`) via `tsup` |
| `npm run build` | Executa o `next build` do showcase |

---

## 2. Padrões de código

1. **Tokens semânticos (Tailwind CSS v4)**
   - Use sempre os tokens semânticos da biblioteca (`bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-brand`, `bg-success-soft`, `rounded-[var(--radius-card)]`, `shadow-[var(--shadow-floating)]`, etc.).
   - Evite cores hardcoded quando existir token semântico equivalente, garantindo suporte nativo a modo claro e escuro.
2. **Animações e transições performáticas**
   - **Nunca use `transition-all`**. Especifique explicitamente as propriedades animadas (ex.: `transition-colors`, `transition-opacity`, `transition-[transform,opacity]`).
   - Toda animação com `motion/react` deve respeitar `useReducedMotion()`, e classes utilitárias de animação devem incluir `motion-reduce:transition-none` ou `motion-reduce:animate-none`.
3. **Tipagem estrita**
   - **Zero `any` explícito** em código novo (componentes, utilitários e testes). Prefira tipos nomeados, genéricos ou `unknown` com refinamento.
   - Exporte os tipos públicos das props junto ao componente.
4. **Acessibilidade e primitivos Radix**
   - Para padrões interativos complexos (menus, diálogos, popovers, selects, switches, tooltips, `asChild`), construa sobre os primitivos em `components/primitives/` baseados em **Radix UI**.
   - Garanta navegação por teclado, foco visível (`focus-visible:ring-2`) e atributos ARIA adequados (`role`, `aria-label`, `aria-expanded`, `aria-modal`, etc.).
5. **Compatibilidade com React Server Components**
   - Componentes interativos que utilizam hooks ou APIs de navegador devem iniciar com `"use client";`.

---

## 3. Como adicionar um novo componente

1. **Crie o componente** em `components/` (ou `components/form/` para campos de formulário) seguindo os padrões da seção anterior.
2. **Exporte o componente** em `components/index.ts` (ou no entrypoint de subpath correspondente, caso dependa de bibliotecas opcionais pesadas).
3. **Registre no catálogo** adicionando a entrada em `app/components/registry.ts` e crie/atualize o exemplo no showcase.
4. **Valide o registro** executando:
   ```bash
   npm run check:registry
   ```
5. **Adicione testes unitários** em `tests/components/` cobrindo renderização, interações principais, estados desabilitados e acessibilidade (teclado/ARIA).

---

## 4. Checklist de validação antes do Pull Request

Antes de abrir ou marcar um PR como pronto para revisão, confirme que todos os comandos abaixo passam sem erros:

```bash
npm run typecheck
npm run lint
npm run check:registry
npm run test
npm run build:lib
npm run build
```

- [ ] Sem uso de `any` explícito ou `transition-all`
- [ ] Tokens semânticos e suporte a tema claro/escuro verificados
- [ ] Respeito a `prefers-reduced-motion` (`useReducedMotion` / `motion-reduce:*`)
- [ ] Testes unitários adicionados/atualizados e passando
- [ ] `registry.ts` sincronizado (`npm run check:registry`)
- [ ] Documentação ou showcase atualizados quando aplicável
