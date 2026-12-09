import { expect, test, type Page } from "@playwright/test";

function trackPageErrors(page: Page) {
  const errors: Error[] = [];
  page.on("pageerror", (error) => {
    errors.push(error);
  });
  return errors;
}

test.describe("Lopes UI showcase smoke suite", () => {
  test("Home (/) loads hero heading and navigation links", async ({ page }) => {
    const pageErrors = trackPageErrors(page);

    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /A base para seus produtos em React e Next\.js/i,
      }),
    ).toBeVisible();

    const mainNav = page.getByRole("navigation", { name: "Principal" });
    await expect(mainNav.getByRole("link", { name: /Docs/i })).toBeVisible();
    await expect(mainNav.getByRole("link", { name: /Componentes/i })).toBeVisible();
    await expect(mainNav.getByRole("link", { name: /Templates/i })).toBeVisible();
    await expect(mainNav.getByRole("link", { name: /UI Builder/i })).toBeVisible();

    await expect(page.getByRole("link", { name: /Explorar Componentes/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Documentação/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Playground Interativo/i }).first()).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test("Docs (/docs) & Playground (/docs/playground) update generated TSX in real time", async ({
    page,
  }) => {
    const pageErrors = trackPageErrors(page);

    await page.goto("/docs");
    await expect(
      page.getByRole("heading", { name: /Visão Geral & Requisitos/i }),
    ).toBeVisible();

    await page.goto("/docs/playground");
    await expect(
      page.getByRole("heading", { name: /Escolha um componente/i }),
    ).toBeVisible();

    const codeSection = page.locator("#codigo-gerado");
    await expect(codeSection).toBeVisible();
    await expect(codeSection).toContainText("<Button");
    await expect(codeSection).not.toContainText("loading");

    const loadingSwitch = page.getByRole("switch", { name: /loading/i });
    await page.getByText("loading", { exact: true }).click();

    await expect(loadingSwitch).toHaveAttribute("aria-checked", "true");
    await expect(codeSection).toContainText("loading");

    expect(pageErrors).toEqual([]);
  });

  test("Components (/components) renders catalog and sidebar click updates URL hash", async ({
    page,
  }) => {
    const pageErrors = trackPageErrors(page);

    await page.goto("/components");

    const sidebar = page.locator('aside[aria-label="Navegação da documentação"]');
    await expect(sidebar).toBeVisible();

    const buttonLink = sidebar.getByRole("link", { name: "Button", exact: true });
    await expect(buttonLink).toBeVisible();
    await buttonLink.click();

    await expect(page).toHaveURL(/\/components#button$/);

    const cardLink = sidebar.getByRole("link", { name: "Card", exact: true });
    await cardLink.click();

    await expect(page).toHaveURL(/\/components#card$/);

    expect(pageErrors).toEqual([]);
  });

  test("Templates (/templates) switches tabs and toggles Preview | Código", async ({ page }) => {
    const pageErrors = trackPageErrors(page);

    await page.goto("/templates");

    const dashboardTab = page.getByRole("tab", { name: /Dashboard Executivo/i });
    const crmTab = page.getByRole("tab", { name: /CRM & Pipeline/i });

    await expect(dashboardTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("app/dashboard/page.tsx")).toBeVisible();

    await crmTab.click();
    await expect(crmTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("app/crm/page.tsx")).toBeVisible();

    const codeButton = page.getByRole("button", { name: "Código", exact: true });
    const previewButton = page.getByRole("button", { name: "Preview", exact: true });

    await codeButton.click();
    await expect(page.locator("pre").first()).toBeVisible();
    await expect(page.locator("pre").first()).toContainText("KanbanBoard");

    await previewButton.click();
    await expect(page.locator("#crm")).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test("UI Builder (/ui-builder) renders the studio canvas without runtime errors", async ({
    page,
  }) => {
    const pageErrors = trackPageErrors(page);

    await page.goto("/ui-builder");

    const titleInput = page.getByRole("textbox", { name: "Título da tela no UI Studio" });
    await expect(titleInput).toBeVisible();
    await expect(titleInput).not.toHaveValue("");

    expect(pageErrors).toEqual([]);
  });

  test("Global UX: dark mode toggle, ThemeCustomizer --brand, and Ctrl+K CommandMenu", async ({
    page,
  }) => {
    const pageErrors = trackPageErrors(page);

    await page.goto("/");

    // 1. Dark mode toggle switches `.dark` on <html>
    const html = page.locator("html");
    const initiallyDark = await html.evaluate((el) => el.classList.contains("dark"));

    const themeToggle = page.getByRole("button", {
      name: initiallyDark ? "Ativar modo claro" : "Ativar modo escuro",
    });
    await themeToggle.click();

    await expect
      .poll(() => html.evaluate((el) => el.classList.contains("dark")))
      .toBe(!initiallyDark);

    // 2. ThemeCustomizer opens and applies `--brand`
    await page.getByRole("button", { name: "Personalizar tema" }).click();
    await expect(
      page.getByRole("heading", { name: "Personalizar tema" }),
    ).toBeVisible();

    const emeraldRadio = page.getByRole("radio", { name: "Emerald" });
    await emeraldRadio.click();
    await expect(emeraldRadio).toHaveAttribute("aria-checked", "true");

    await expect
      .poll(() =>
        html.evaluate((el) => el.style.getPropertyValue("--brand").trim()),
      )
      .toMatch(/^#(059669|10b981)$/i);

    // Close popover before opening CommandMenu
    await page.keyboard.press("Escape");

    // 3. Ctrl+K opens CommandMenu and matches "tabela" -> DataTable
    await page.keyboard.press("Control+k");

    const searchInput = page.getByPlaceholder("Buscar componentes, páginas e categorias…");
    await expect(searchInput).toBeVisible();
    await searchInput.fill("tabela");

    await expect(page.getByText("DataTable", { exact: true }).first()).toBeVisible();

    expect(pageErrors).toEqual([]);
  });
});
