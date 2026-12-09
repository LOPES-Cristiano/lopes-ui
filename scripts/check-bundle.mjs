// Verifica o tamanho dos bundles ESM gerados em dist/*.mjs contra orçamentos definidos.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(root, "dist");

// Orçamentos em KB (raw) para os entrypoints públicos ESM
const BUDGETS_KB = {
  "index.mjs": 1250,
  "rich-text.mjs": 120,
  "isometric.mjs": 60,
  "utils.mjs": 45,
  "spreadsheet.mjs": 40,
  "primitives.mjs": 25,
  "hooks.mjs": 15,
  "code-block.mjs": 15,
};

// Entrypoints client que devem preservar a diretiva "use client"
const CLIENT_ENTRIES = new Set([
  "index.mjs",
  "primitives.mjs",
  "rich-text.mjs",
  "spreadsheet.mjs",
  "code-block.mjs",
  "isometric.mjs",
  "hooks.mjs",
]);

let mjsFiles;
try {
  mjsFiles = readdirSync(distDir)
    .filter((f) => f.endsWith(".mjs"))
    .sort((a, b) => {
      const aBudget = a in BUDGETS_KB ? 0 : 1;
      const bBudget = b in BUDGETS_KB ? 0 : 1;
      if (aBudget !== bBudget) return aBudget - bBudget;
      return statSync(join(distDir, b)).size - statSync(join(distDir, a)).size;
    });
} catch {
  console.error("Erro: diretório dist/ não encontrado. Execute `npm run build:lib` antes.");
  process.exit(1);
}

const failures = [];

for (const required of Object.keys(BUDGETS_KB)) {
  if (!mjsFiles.includes(required)) {
    failures.push(`Arquivo esperado ausente em dist/: ${required}`);
  }
}

const rows = mjsFiles.map((file) => {
  const fullPath = join(distDir, file);
  const buf = readFileSync(fullPath);
  const rawKb = buf.length / 1024;
  const gzipKb = gzipSync(buf).length / 1024;
  const budget = BUDGETS_KB[file];

  let status = "info";
  if (budget !== undefined) {
    if (rawKb > budget) {
      status = "FAIL";
      failures.push(
        `${file} excedeu o orçamento: ${rawKb.toFixed(2)} KB > ${budget.toFixed(2)} KB`,
      );
    } else {
      status = "OK";
    }
  }

  if (CLIENT_ENTRIES.has(file)) {
    const head = buf.subarray(0, 32).toString("utf8").trimStart();
    if (!head.startsWith('"use client"') && !head.startsWith("'use client'")) {
      status = "FAIL";
      failures.push(`${file} não inicia com a diretiva "use client"`);
    }
  }

  return { file, rawKb, gzipKb, budget, status };
});

const nameWidth = Math.max(12, ...rows.map((r) => r.file.length)) + 2;
const header = [
  "Bundle".padEnd(nameWidth),
  "Raw (KB)".padStart(10),
  "Gzip (KB)".padStart(11),
  "Budget (KB)".padStart(13),
  "Status".padStart(8),
].join(" ");

console.log(header);
console.log("-".repeat(header.length));
for (const r of rows) {
  console.log(
    [
      r.file.padEnd(nameWidth),
      r.rawKb.toFixed(2).padStart(10),
      r.gzipKb.toFixed(2).padStart(11),
      (r.budget !== undefined ? r.budget.toFixed(2) : "-").padStart(13),
      r.status.padStart(8),
    ].join(" "),
  );
}

const totalRaw = rows.reduce((acc, r) => acc + r.rawKb, 0);
const totalGzip = rows.reduce((acc, r) => acc + r.gzipKb, 0);
console.log("-".repeat(header.length));
console.log(
  [
    "Total (ESM)".padEnd(nameWidth),
    totalRaw.toFixed(2).padStart(10),
    totalGzip.toFixed(2).padStart(11),
    "".padStart(13),
    (failures.length ? "FAIL" : "OK").padStart(8),
  ].join(" "),
);

if (failures.length) {
  console.error("\nFalhas no check:bundle:");
  for (const msg of failures) {
    console.error(`  - ${msg}`);
  }
  process.exit(1);
}

console.log("\ncheck:bundle OK — todos os bundles dentro do orçamento.");
