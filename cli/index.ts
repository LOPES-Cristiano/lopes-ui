#!/usr/bin/env node

import fs from "fs";
import path from "path";
import { execSync } from "child_process";

// ── Constants ────────────────────────────────────────────────────────────────

const cwd = process.cwd();

/**
 * Core peer deps required by the main `lopes-ui` entry (excluding react/react-dom/next).
 */
const CORE_PEERS: Record<string, string> = {
  "lucide-react": "^1.29.0",
  "motion": "^12.40.0",
  "zod": "^4.4.3",
};

const SPREADSHEET_PEERS: Record<string, string> = {
  "@tanstack/react-table": "^8.21.3",
  "@tanstack/react-virtual": "^3.14.15",
};

const CODE_PEERS: Record<string, string> = {
  "shiki": "^4.4.2",
};

const TIPTAP_PEERS: Record<string, string> = {
  "@tiptap/starter-kit": "^3.31.3",
  "@tiptap/react": "^3.31.3",
  "@tiptap/pm": "^3.31.3",
  "@tiptap/extension-character-count": "^3.31.3",
  "@tiptap/extension-color": "^3.31.3",
  "@tiptap/extension-font-family": "^3.31.3",
  "@tiptap/extension-highlight": "^3.31.3",
  "@tiptap/extension-image": "^3.31.3",
  "@tiptap/extension-link": "^3.31.3",
  "@tiptap/extension-placeholder": "^3.31.3",
  "@tiptap/extension-subscript": "^3.31.3",
  "@tiptap/extension-superscript": "^3.31.3",
  "@tiptap/extension-table": "^3.31.3",
  "@tiptap/extension-table-cell": "^3.31.3",
  "@tiptap/extension-table-header": "^3.31.3",
  "@tiptap/extension-table-row": "^3.31.3",
  "@tiptap/extension-task-item": "^3.31.3",
  "@tiptap/extension-task-list": "^3.31.3",
  "@tiptap/extension-text-align": "^3.31.3",
  "@tiptap/extension-text-style": "^3.31.3",
  "@tiptap/extension-typography": "^3.31.3",
  "@tiptap/extension-underline": "^3.31.3",
};

const ESSENTIAL_PEERS = [
  "lucide-react",
  "motion",
  "tailwind-merge",
  "clsx",
] as const;

const GLOBALS_CSS_CANDIDATES = [
  "app/globals.css",
  "src/app/globals.css",
  "styles/globals.css",
  "src/styles/globals.css",
  "src/index.css",
  "globals.css",
] as const;

// ── Doctor Types ─────────────────────────────────────────────────────────────

export type DoctorStatus = "pass" | "warn" | "fail";

export interface DoctorCheck {
  id: string;
  label: string;
  status: DoctorStatus;
  detail: string;
  fix?: string;
}

export interface DoctorReport {
  projectDir: string;
  checks: DoctorCheck[];
  hasFailures: boolean;
  hasWarnings: boolean;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function log(msg: string) {
  process.stdout.write(`  ${msg}\n`);
}

function success(msg: string) {
  process.stdout.write(`  ✓ ${msg}\n`);
}

function info(msg: string) {
  process.stdout.write(`  · ${msg}\n`);
}

function detectPM(): "pnpm" | "yarn" | "bun" | "npm" {
  if (fs.existsSync(path.join(cwd, "pnpm-lock.yaml"))) return "pnpm";
  if (fs.existsSync(path.join(cwd, "yarn.lock"))) return "yarn";
  if (fs.existsSync(path.join(cwd, "bun.lockb")) || fs.existsSync(path.join(cwd, "bun.lock"))) return "bun";
  return "npm";
}

function installCmd(pm: ReturnType<typeof detectPM>, packages: string[]): string {
  const pkgs = packages.join(" ");
  if (pm === "yarn") return `yarn add ${pkgs}`;
  if (pm === "pnpm") return `pnpm add ${pkgs}`;
  if (pm === "bun") return `bun add ${pkgs}`;
  return `npm install ${pkgs}`;
}

function findGlobalsCss(projectDir: string = cwd): string | null {
  for (const rel of GLOBALS_CSS_CANDIDATES) {
    const full = path.join(projectDir, rel);
    if (fs.existsSync(full)) return full;
  }
  return null;
}

/** Builds the @source path relative to the CSS file's directory. */
function buildSourceDirective(cssFile: string, projectDir: string = cwd): string {
  const cssDir = path.dirname(cssFile);
  const distAbs = path.join(projectDir, "node_modules", "lopes-ui", "dist");
  const rel = path.relative(cssDir, distAbs).replace(/\\/g, "/");
  return `@source "${rel}";`;
}

function parseMajorVersion(spec: string | undefined): number | null {
  if (!spec) return null;
  const match = spec.match(/(\d+)/);
  return match ? Number.parseInt(match[1], 10) : null;
}

function readConsumerPkg(): Record<string, Record<string, string>> {
  try {
    return JSON.parse(fs.readFileSync(path.join(cwd, "package.json"), "utf8"));
  } catch {
    return {};
  }
}

function installPeerGroup(
  label: string,
  group: Record<string, string>,
  installed: Record<string, string>,
  pm: ReturnType<typeof detectPM>,
) {
  const missing = Object.entries(group)
    .filter(([name]) => !installed[name])
    .map(([name, ver]) => `${name}@${ver}`);

  if (missing.length > 0) {
    log(`Installing ${label}: ${missing.length > 6 ? `${missing.length} packages` : missing.join(", ")}`);
    execSync(installCmd(pm, missing), { cwd, stdio: "inherit" });
    success(`${label} installed.`);
  } else {
    info(`${label} already present.`);
  }
}

// ── Commands ─────────────────────────────────────────────────────────────────

function runInit(options: { tiptap: boolean; spreadsheet: boolean; code: boolean }) {
  console.log("\n  lopes-ui — init\n");

  const consumerPkg = readConsumerPkg();
  const installed = {
    ...((consumerPkg.dependencies as Record<string, string>) ?? {}),
    ...((consumerPkg.devDependencies as Record<string, string>) ?? {}),
  };
  const pm = detectPM();

  // ── Step 1: core peer deps ──────────────────────────────────────────────
  installPeerGroup("Core peer dependencies", CORE_PEERS, installed, pm);

  // ── Step 2: optional peer groups ────────────────────────────────────────
  if (options.spreadsheet) {
    installPeerGroup("Spreadsheet dependencies (TanStack)", SPREADSHEET_PEERS, installed, pm);
  }
  if (options.code) {
    installPeerGroup("CodeBlock dependencies (Shiki)", CODE_PEERS, installed, pm);
  }
  if (options.tiptap) {
    installPeerGroup("RichTextEditor dependencies (Tiptap)", TIPTAP_PEERS, installed, pm);
  }

  // ── Step 3: patch globals.css ──────────────────────────────────────────
  const cssFile = findGlobalsCss();
  const stylesImport = '@import "lopes-ui/styles.css";';

  if (!cssFile) {
    log("globals.css not found. Add these lines to your CSS file manually right after `@import \"tailwindcss\";`:");
    log(`  ${stylesImport}`);
    log('  @source "./node_modules/lopes-ui/dist";');
  } else {
    let content = fs.readFileSync(cssFile, "utf8");
    const sourceDirective = buildSourceDirective(cssFile);
    const hasStylesImport = content.includes("lopes-ui/styles.css");
    const hasSource = content.includes("@source") && content.includes("lopes-ui");

    if (hasStylesImport && hasSource) {
      info(`globals.css already configured (${path.relative(cwd, cssFile)}).`);
    } else {
      const additions: string[] = [];
      if (!hasStylesImport) additions.push(stylesImport);
      if (!hasSource) additions.push(sourceDirective);

      const importMatch = content.match(/^@import\s+["']tailwindcss["'];?/m);
      content = importMatch
        ? content.replace(importMatch[0], `${importMatch[0]}\n${additions.join("\n")}`)
        : `${additions.join("\n")}\n${content}`;

      fs.writeFileSync(cssFile, content, "utf8");
      success(`Patched ${path.relative(cwd, cssFile)}`);
      for (const line of additions) log(`  Added: ${line}`);
    }
  }

  console.log("\n  Done! You can now import from lopes-ui:\n");
  console.log('  import { Button, DataTable, toast, ThemeProvider, ThemeScript } from "lopes-ui";');
  console.log('  import { Dialog, Tooltip, Popover } from "lopes-ui/primitives";');
  console.log('  import { useAsyncButton } from "lopes-ui/hooks";');
  console.log('  import { formatCurrency } from "lopes-ui/utils";\n');
}

interface ConsumerPackageJson {
  name?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

/**
 * Inspects a consumer project directory and validates all requirements
 * for using `lopes-ui` with React 19 + Tailwind CSS v4.
 */
export function runDoctor(projectDir: string): DoctorReport {
  const resolvedDir = path.resolve(projectDir);
  const checks: DoctorCheck[] = [];

  // ── Check 1: package.json exists & readable ────────────────────────────
  const pkgPath = path.join(resolvedDir, "package.json");
  if (!fs.existsSync(pkgPath)) {
    checks.push({
      id: "package-json",
      label: "package.json",
      status: "fail",
      detail: `package.json não encontrado em ${resolvedDir}.`,
      fix: "Execute o comando na raiz do projeto (diretório que contém o package.json).",
    });
    return {
      projectDir: resolvedDir,
      checks,
      hasFailures: true,
      hasWarnings: false,
    };
  }

  let pkg: ConsumerPackageJson;
  try {
    const raw = fs.readFileSync(pkgPath, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Formato inválido");
    }
    pkg = parsed as ConsumerPackageJson;
  } catch {
    checks.push({
      id: "package-json",
      label: "package.json",
      status: "fail",
      detail: "package.json encontrado, mas não pôde ser lido ou contém JSON inválido.",
      fix: "Verifique e corrija a sintaxe JSON do arquivo package.json.",
    });
    return {
      projectDir: resolvedDir,
      checks,
      hasFailures: true,
      hasWarnings: false,
    };
  }

  checks.push({
    id: "package-json",
    label: "package.json",
    status: "pass",
    detail: pkg.name
      ? `package.json válido encontrado (${pkg.name}).`
      : "package.json válido encontrado.",
  });

  const allDeps: Record<string, string> = {
    ...(pkg.dependencies ?? {}),
    ...(pkg.devDependencies ?? {}),
  };

  // ── Check 2: lopes-ui listed in dependencies or devDependencies ────────
  const lopesUiSpec = allDeps["lopes-ui"];
  if (lopesUiSpec) {
    checks.push({
      id: "lopes-ui-installed",
      label: "Pacote lopes-ui",
      status: "pass",
      detail: `lopes-ui (${lopesUiSpec}) listado no package.json.`,
    });
  } else {
    checks.push({
      id: "lopes-ui-installed",
      label: "Pacote lopes-ui",
      status: "fail",
      detail: 'Pacote "lopes-ui" não encontrado em dependencies ou devDependencies.',
      fix: "Instale o pacote com: npm install lopes-ui",
    });
  }

  // ── Check 3: react >= 19 and tailwindcss >= 4 ──────────────────────────
  const reactSpec = allDeps["react"];
  const reactMajor = parseMajorVersion(reactSpec);
  const tailwindSpec = allDeps["tailwindcss"];
  const tailwindMajor = parseMajorVersion(tailwindSpec);

  const missingRuntime: string[] = [];
  const outdatedRuntime: string[] = [];
  const unresolvedRuntime: string[] = [];

  if (!reactSpec) {
    missingRuntime.push("react >= 19");
  } else if (reactMajor === null) {
    unresolvedRuntime.push(`react (${reactSpec})`);
  } else if (reactMajor < 19) {
    outdatedRuntime.push(`react@${reactSpec} (esperado >= 19)`);
  }

  if (!tailwindSpec) {
    missingRuntime.push("tailwindcss >= 4");
  } else if (tailwindMajor === null) {
    unresolvedRuntime.push(`tailwindcss (${tailwindSpec})`);
  } else if (tailwindMajor < 4) {
    outdatedRuntime.push(`tailwindcss@${tailwindSpec} (esperado >= 4)`);
  }

  if (missingRuntime.length > 0 || outdatedRuntime.length > 0) {
    const problems = [
      ...(missingRuntime.length > 0 ? [`ausente: ${missingRuntime.join(", ")}`] : []),
      ...(outdatedRuntime.length > 0 ? [`incompatível: ${outdatedRuntime.join(", ")}`] : []),
    ];
    checks.push({
      id: "react-tailwind-versions",
      label: "React >= 19 e Tailwind CSS >= 4",
      status: "fail",
      detail: `Requisitos de versão não atendidos (${problems.join("; ")}).`,
      fix: "Atualize para React 19+ e Tailwind CSS v4+: npm install react@^19 react-dom@^19 && npm install -D tailwindcss@^4",
    });
  } else if (unresolvedRuntime.length > 0) {
    checks.push({
      id: "react-tailwind-versions",
      label: "React >= 19 e Tailwind CSS >= 4",
      status: "warn",
      detail: `Não foi possível verificar estaticamente a versão de: ${unresolvedRuntime.join(", ")}.`,
      fix: "Confirme que o projeto resolve react >= 19 e tailwindcss >= 4.",
    });
  } else {
    checks.push({
      id: "react-tailwind-versions",
      label: "React >= 19 e Tailwind CSS >= 4",
      status: "pass",
      detail: `react (${reactSpec}) e tailwindcss (${tailwindSpec}) compatíveis.`,
    });
  }

  // ── Check 4: Essential peer deps ───────────────────────────────────────
  const missingPeers = ESSENTIAL_PEERS.filter((dep) => !allDeps[dep]);
  if (missingPeers.length === 0) {
    checks.push({
      id: "essential-peers",
      label: "Peer dependencies essenciais",
      status: "pass",
      detail: `Todas as dependências essenciais estão presentes (${ESSENTIAL_PEERS.join(", ")}).`,
    });
  } else {
    checks.push({
      id: "essential-peers",
      label: "Peer dependencies essenciais",
      status: "warn",
      detail: `Dependências ausentes no package.json: ${missingPeers.join(", ")}.`,
      fix: `Instale as dependências faltantes: npm install ${missingPeers.join(" ")}`,
    });
  }

  // ── Check 5 & 6: Global CSS imports lopes-ui/styles.css & @source ──────
  const cssFile = findGlobalsCss(resolvedDir);
  if (!cssFile) {
    checks.push({
      id: "css-styles-import",
      label: 'Importação de "lopes-ui/styles.css"',
      status: "fail",
      detail:
        "Arquivo CSS global não encontrado (verificado: app/globals.css, src/app/globals.css, styles/globals.css, src/index.css).",
      fix: 'Crie o CSS global e adicione: @import "lopes-ui/styles.css";',
    });
    checks.push({
      id: "css-source-directive",
      label: "Diretiva @source do Tailwind v4",
      status: "fail",
      detail:
        "Não foi possível verificar a diretiva @source porque o arquivo CSS global não foi encontrado.",
      fix: 'Adicione @source "../node_modules/lopes-ui/dist"; ao arquivo CSS global.',
    });
  } else {
    const relCss = path.relative(resolvedDir, cssFile).replace(/\\/g, "/");
    let cssContent = "";
    try {
      cssContent = fs.readFileSync(cssFile, "utf8");
    } catch {
      cssContent = "";
    }

    const hasStylesImport = /@import\s+["']lopes-ui\/styles\.css["']/.test(cssContent);
    if (hasStylesImport) {
      checks.push({
        id: "css-styles-import",
        label: 'Importação de "lopes-ui/styles.css"',
        status: "pass",
        detail: `@import "lopes-ui/styles.css" encontrado em ${relCss}.`,
      });
    } else {
      checks.push({
        id: "css-styles-import",
        label: 'Importação de "lopes-ui/styles.css"',
        status: "fail",
        detail: `${relCss} não importa "lopes-ui/styles.css".`,
        fix: `Adicione @import "lopes-ui/styles.css"; em ${relCss} (ou execute npx lopes-ui init).`,
      });
    }

    const hasSourceDirective = /@source\s+["'][^"']*lopes-ui\/dist\/?["']/.test(cssContent);
    if (hasSourceDirective) {
      checks.push({
        id: "css-source-directive",
        label: "Diretiva @source do Tailwind v4",
        status: "pass",
        detail: `Diretiva @source para lopes-ui/dist encontrada em ${relCss}.`,
      });
    } else {
      const suggestedDirective = buildSourceDirective(cssFile, resolvedDir);
      checks.push({
        id: "css-source-directive",
        label: "Diretiva @source do Tailwind v4",
        status: "fail",
        detail: `${relCss} não declara @source apontando para lopes-ui/dist (obrigatório no Tailwind v4).`,
        fix: `Adicione ${suggestedDirective} em ${relCss} (ou execute npx lopes-ui init).`,
      });
    }
  }

  const hasFailures = checks.some((check) => check.status === "fail");
  const hasWarnings = checks.some((check) => check.status === "warn");

  return {
    projectDir: resolvedDir,
    checks,
    hasFailures,
    hasWarnings,
  };
}

const STATUS_ICON: Record<DoctorStatus, string> = {
  pass: "✓",
  warn: "!",
  fail: "✗",
};

export function formatDoctorReport(report: DoctorReport): string {
  const lines: string[] = [];
  lines.push("");
  lines.push("  lopes-ui — doctor");
  lines.push(`  Projeto: ${report.projectDir}`);
  lines.push("");

  for (const check of report.checks) {
    const icon = STATUS_ICON[check.status];
    lines.push(`  ${icon} ${check.label}`);
    lines.push(`    ${check.detail}`);
    if (check.fix && check.status !== "pass") {
      lines.push(`    → Correção: ${check.fix}`);
    }
  }

  const passed = report.checks.filter((c) => c.status === "pass").length;
  const warned = report.checks.filter((c) => c.status === "warn").length;
  const failed = report.checks.filter((c) => c.status === "fail").length;

  lines.push("");
  lines.push(`  Resumo: ${passed} aprovado(s), ${warned} aviso(s), ${failed} falha(s).`);

  if (report.hasFailures) {
    lines.push("  Foram encontradas falhas de configuração. Corrija os itens marcados com ✗.");
  } else if (report.hasWarnings) {
    lines.push("  Configuração funcional, mas há avisos recomendados para revisar.");
  } else {
    lines.push("  Tudo certo! O projeto está pronto para usar o lopes-ui.");
  }
  lines.push("");

  return lines.join("\n");
}

function printHelp() {
  console.log(`
  lopes-ui CLI

  Usage:
    npx lopes-ui init                Set up lopes-ui core + CSS tokens in this project
    npx lopes-ui init --tiptap       Also install RichTextEditor (lopes-ui/rich-text) dependencies
    npx lopes-ui init --spreadsheet  Also install Spreadsheet (lopes-ui/spreadsheet) dependencies
    npx lopes-ui init --code         Also install CodeBlock (lopes-ui/code-block) dependencies
    npx lopes-ui init --all          Install all optional peer dependencies
    npx lopes-ui doctor              Diagnose lopes-ui setup (package.json, peers, Tailwind v4 CSS)

  Options:
    --tiptap       Install Tiptap peer dependencies (for lopes-ui/rich-text)
    --spreadsheet  Install TanStack peer dependencies (for lopes-ui/spreadsheet)
    --code         Install Shiki peer dependency (for lopes-ui/code-block)
    --all          Install all optional peer dependencies
    --help         Show this help message
`);
}

// ── Entry point ───────────────────────────────────────────────────────────────

function isExecutedDirectly(): boolean {
  if (process.env.VITEST) return false;
  if (typeof require !== "undefined" && typeof module !== "undefined") {
    return require.main === module;
  }
  return false;
}

function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  const flags = new Set(args.slice(1));

  if (!command || command === "--help" || command === "-h" || flags.has("--help") || flags.has("-h")) {
    printHelp();
    process.exit(0);
  }

  if (command === "init") {
    const all = flags.has("--all");
    runInit({
      tiptap: all || flags.has("--tiptap"),
      spreadsheet: all || flags.has("--spreadsheet"),
      code: all || flags.has("--code"),
    });
  } else if (command === "doctor") {
    const report = runDoctor(process.cwd());
    process.stdout.write(formatDoctorReport(report));
    process.exit(report.hasFailures ? 1 : 0);
  } else {
    console.error(`  Unknown command: ${command}`);
    printHelp();
    process.exit(1);
  }
}

if (isExecutedDirectly()) {
  main();
}
