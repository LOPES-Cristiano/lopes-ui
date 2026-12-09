import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { formatDoctorReport, runDoctor, type DoctorCheck } from "../cli/index";

const tempDirs: string[] = [];

function createTempProject(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lopes-ui-doctor-"));
  tempDirs.push(dir);
  return dir;
}

function writeProjectFile(root: string, relPath: string, content: string): void {
  const fullPath = path.join(root, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, "utf8");
}

function findCheck(checks: DoctorCheck[], id: string): DoctorCheck | undefined {
  return checks.find((check) => check.id === id);
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("lopes-ui CLI doctor (runDoctor)", () => {
  it("approves a healthy Next.js + Tailwind v4 project with all checks passing", () => {
    const dir = createTempProject();

    writeProjectFile(
      dir,
      "package.json",
      JSON.stringify(
        {
          name: "biglar-painel",
          dependencies: {
            "lopes-ui": "^1.5.0",
            react: "^19.2.0",
            "react-dom": "^19.2.0",
            "lucide-react": "^1.29.0",
            motion: "^12.40.0",
            "tailwind-merge": "^3.6.0",
            clsx: "^2.1.1",
          },
          devDependencies: {
            tailwindcss: "^4.2.2",
          },
        },
        null,
        2,
      ),
    );

    writeProjectFile(
      dir,
      "app/globals.css",
      [
        '@import "tailwindcss";',
        '@import "lopes-ui/styles.css";',
        '@source "../node_modules/lopes-ui/dist";',
      ].join("\n"),
    );

    const report = runDoctor(dir);

    expect(report.hasFailures).toBe(false);
    expect(report.hasWarnings).toBe(false);
    expect(report.checks).toHaveLength(6);
    expect(report.checks.every((check) => check.status === "pass")).toBe(true);

    const formatted = formatDoctorReport(report);
    expect(formatted).toContain("✓");
    expect(formatted).not.toContain("✗");
    expect(formatted).toContain("6 aprovado(s), 0 aviso(s), 0 falha(s)");
  });

  it("supports Vite-style src/index.css as the global stylesheet", () => {
    const dir = createTempProject();

    writeProjectFile(
      dir,
      "package.json",
      JSON.stringify({
        name: "biglar-vite-app",
        dependencies: {
          "lopes-ui": "^1.5.0",
          react: "19.1.0",
          "lucide-react": "^1.0.0",
          motion: "^12.0.0",
          "tailwind-merge": "^3.0.0",
          clsx: "^2.1.0",
          tailwindcss: "^4.1.0",
        },
      }),
    );

    writeProjectFile(
      dir,
      "src/index.css",
      [
        '@import "tailwindcss";',
        '@import "lopes-ui/styles.css";',
        '@source "../node_modules/lopes-ui/dist";',
      ].join("\n"),
    );

    const report = runDoctor(dir);
    expect(report.hasFailures).toBe(false);
    expect(findCheck(report.checks, "css-styles-import")?.status).toBe("pass");
    expect(findCheck(report.checks, "css-source-directive")?.status).toBe("pass");
  });

  it("detects missing styles.css import, @source directive, and essential peer deps", () => {
    const dir = createTempProject();

    writeProjectFile(
      dir,
      "package.json",
      JSON.stringify(
        {
          name: "biglar-incompleto",
          dependencies: {
            "lopes-ui": "^1.5.0",
            react: "^19.0.0",
            "lucide-react": "^1.29.0",
          },
          devDependencies: {
            tailwindcss: "^4.0.0",
          },
        },
        null,
        2,
      ),
    );

    writeProjectFile(dir, "src/app/globals.css", '@import "tailwindcss";\n');

    const report = runDoctor(dir);

    expect(report.hasFailures).toBe(true);
    expect(report.hasWarnings).toBe(true);

    expect(findCheck(report.checks, "package-json")?.status).toBe("pass");
    expect(findCheck(report.checks, "lopes-ui-installed")?.status).toBe("pass");
    expect(findCheck(report.checks, "react-tailwind-versions")?.status).toBe("pass");

    const peersCheck = findCheck(report.checks, "essential-peers");
    expect(peersCheck?.status).toBe("warn");
    expect(peersCheck?.detail).toContain("motion");
    expect(peersCheck?.detail).toContain("tailwind-merge");
    expect(peersCheck?.detail).toContain("clsx");
    expect(peersCheck?.detail).not.toContain("lucide-react");

    const stylesCheck = findCheck(report.checks, "css-styles-import");
    expect(stylesCheck?.status).toBe("fail");
    expect(stylesCheck?.fix).toContain('lopes-ui/styles.css');

    const sourceCheck = findCheck(report.checks, "css-source-directive");
    expect(sourceCheck?.status).toBe("fail");
    expect(sourceCheck?.fix).toContain("@source");
    expect(sourceCheck?.fix).toContain("lopes-ui/dist");

    const formatted = formatDoctorReport(report);
    expect(formatted).toContain("✓");
    expect(formatted).toContain("!");
    expect(formatted).toContain("✗");
    expect(formatted).toContain("Correção:");
  });

  it("flags missing lopes-ui dependency and outdated React / Tailwind versions", () => {
    const dir = createTempProject();

    writeProjectFile(
      dir,
      "package.json",
      JSON.stringify({
        name: "biglar-legado",
        dependencies: {
          react: "^18.3.1",
          "lucide-react": "^1.29.0",
          motion: "^12.0.0",
          "tailwind-merge": "^3.0.0",
          clsx: "^2.1.0",
        },
        devDependencies: {
          tailwindcss: "^3.4.17",
        },
      }),
    );

    writeProjectFile(
      dir,
      "styles/globals.css",
      '@import "lopes-ui/styles.css";\n@source "../node_modules/lopes-ui/dist";\n',
    );

    const report = runDoctor(dir);

    expect(report.hasFailures).toBe(true);
    expect(findCheck(report.checks, "lopes-ui-installed")?.status).toBe("fail");
    expect(findCheck(report.checks, "react-tailwind-versions")?.status).toBe("fail");
    expect(findCheck(report.checks, "react-tailwind-versions")?.detail).toContain("react@^18.3.1");
    expect(findCheck(report.checks, "react-tailwind-versions")?.detail).toContain("tailwindcss@^3.4.17");
  });

  it("fails cleanly without throwing when package.json is missing", () => {
    const dir = createTempProject();

    expect(() => runDoctor(dir)).not.toThrow();

    const report = runDoctor(dir);
    expect(report.hasFailures).toBe(true);
    expect(report.checks).toHaveLength(1);
    expect(report.checks[0]?.id).toBe("package-json");
    expect(report.checks[0]?.status).toBe("fail");
    expect(report.checks[0]?.fix).toBeTruthy();
  });

  it("fails cleanly without throwing when package.json contains invalid JSON", () => {
    const dir = createTempProject();
    writeProjectFile(dir, "package.json", "{ invalid json");

    expect(() => runDoctor(dir)).not.toThrow();

    const report = runDoctor(dir);
    expect(report.hasFailures).toBe(true);
    expect(report.checks).toHaveLength(1);
    expect(report.checks[0]?.id).toBe("package-json");
    expect(report.checks[0]?.status).toBe("fail");
  });
});
