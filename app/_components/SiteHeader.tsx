"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { BookOpen, Box, LayoutTemplate, Menu, Wrench } from "lucide-react";
import CommandMenu, { type CommandItem } from "@/components/CommandMenu";
import Drawer from "@/components/Drawer";
import ThemeToggle from "@/components/ThemeToggle";
import { cn } from "@/utils/cn";
import { DocsNav } from "./AppSidebar";
import { COMPONENT_LINKS, DOCS_PAGES, MAIN_NAV } from "./docs-config";

const GITHUB_URL = "https://github.com/LOPES-Cristiano/lopes-ui";

function isNavActive(href: string, pathname: string) {
  if (href === "/docs") {
    // "Docs" cobre /docs e as páginas de documentação, exceto /showcase/animations.
    return (
      pathname === "/docs" ||
      pathname.startsWith("/docs/") ||
      (pathname.startsWith("/showcase") && pathname !== "/showcase/animations")
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function Logo() {
  return (
    <Link
      href="/"
      className="flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.svg" alt="" width={36} height={24} className="h-6 w-auto dark:invert" />
      <span className="text-[15px] font-semibold tracking-tight text-foreground">Lopes UI</span>
    </Link>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const commands = useMemo<CommandItem[]>(
    () => [
      { id: "home", label: "Introdução", href: "/", icon: BookOpen, group: "Páginas" },
      ...DOCS_PAGES.map((p) => ({
        id: `doc-${p.href}`,
        label: p.title,
        description: p.description,
        href: p.href,
        icon: BookOpen,
        group: "Documentação",
      })),
      { id: "templates", label: "Templates", href: "/templates", icon: LayoutTemplate, group: "Páginas" },
      { id: "builder", label: "UI Builder", href: "/ui-builder", icon: Wrench, group: "Páginas" },
      ...COMPONENT_LINKS.map((c) => ({
        id: `cmp-${c.title}`,
        label: c.title,
        description: c.description,
        href: c.href,
        icon: Box,
        group: "Componentes",
      })),
    ],
    [],
  );

  return (
    <header
      className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70"
      style={{
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingLeft: "env(safe-area-inset-left, 0px)",
        paddingRight: "env(safe-area-inset-right, 0px)",
      }}
    >
      <div className="flex h-14 items-center gap-1.5 px-3 sm:gap-2 sm:px-6">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Abrir navegação"
          className="-ml-1 inline-flex size-10 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 md:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>

        <Logo />

        <nav aria-label="Principal" className="ml-6 hidden items-center gap-1 md:flex">
          {MAIN_NAV.map((item) => {
            const active = isNavActive(item.href, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  active ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.title}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <CommandMenu
            items={commands}
            triggerLabel="Buscar na documentação…"
            placeholder="Buscar componentes, páginas e categorias…"
            recentStorageKey="lopes-docs-recent"
            className="h-10 w-10 justify-center px-0 border-border bg-muted/50 text-muted-foreground shadow-none hover:bg-muted sm:h-8 sm:w-64 sm:justify-start sm:px-3 lg:w-72 [&>span]:flex-1"
          />
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Repositório no GitHub"
            className="inline-flex size-10 sm:size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <GithubMark className="size-4" />
          </a>
          <ThemeToggle
            size={17}
            className="size-10 sm:size-8 rounded-md bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
          />
        </div>
      </div>

      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        side="left"
        size="sm"
        resizable={false}
        title={<Logo />}
      >
        <nav aria-label="Principal (mobile)" className="mb-6 flex flex-col gap-1 border-b border-border pb-6">
          {MAIN_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex min-h-10 items-center rounded-md px-2.5 py-2 text-sm",
                isNavActive(item.href, pathname) ? "bg-muted font-medium text-foreground" : "text-muted-foreground",
              )}
            >
              {item.title}
            </Link>
          ))}
        </nav>
        <DocsNav onNavigate={() => setMobileOpen(false)} />
      </Drawer>
    </header>
  );
}
