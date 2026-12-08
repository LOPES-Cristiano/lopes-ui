"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/utils/cn";
import { getDocsPage } from "./docs-config";

type TocItem = { id: string; title: string; level: 2 | 3 };

/** Lê os títulos marcados com data-toc dentro do conteúdo. */
function collectToc(root: HTMLElement): TocItem[] {
  const all = Array.from(root.querySelectorAll<HTMLElement>("[data-toc]"))
    .map((el) => ({
      id: el.dataset.tocId ?? el.closest<HTMLElement>("section[id]")?.id ?? "",
      title: (el.textContent ?? "").trim(),
      level: (el.dataset.toc === "3" ? 3 : 2) as 2 | 3,
    }))
    .filter((t) => t.id && t.title);
  const h2 = all.filter((t) => t.level === 2);
  // Páginas com várias seções listam só as seções; páginas de uma seção listam os exemplos.
  return h2.length >= 2 ? h2 : all.filter((t) => t.level === 3);
}

function TableOfContents({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (items.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = items[0]?.id ?? null;
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= 120) current = item.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav aria-label="Nesta página" className="flex flex-col gap-2.5 text-xs">
      <p className="text-[13px] font-medium text-foreground">Nesta página</p>
      <ul className="flex flex-col gap-1 border-l border-border">
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "-ml-px block border-l py-1 pl-3 leading-5 transition-colors text-pretty",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  isActive
                    ? "border-foreground font-medium text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {item.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * Moldura das páginas de documentação: breadcrumb, título, descrição, conteúdo,
 * paginação anterior/próximo e sumário lateral ("Nesta página").
 */
export default function DocsPageShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const meta = getDocsPage(pathname);
  const [contentEl, setContentEl] = useState<HTMLDivElement | null>(null);
  const [toc, setToc] = useState<TocItem[]>([]);

  useEffect(() => {
    if (!contentEl) return;
    let signature = "";
    const refresh = () => {
      const next = collectToc(contentEl);
      const sig = next.map((t) => `${t.level}:${t.id}:${t.title}`).join("|");
      if (sig === signature) return;
      signature = sig;
      setToc(next);
    };
    const frame = requestAnimationFrame(refresh);
    // Seções podem montar depois (lazy/dynamic): recalcula com debounce quando o DOM muda.
    let timer = 0;
    const observer = new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, 400);
    });
    observer.observe(contentEl, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [contentEl, pathname]);

  return (
    <div className="mx-auto flex w-full max-w-7xl gap-8 px-4 sm:px-6 lg:px-10">
      <main className="min-w-0 flex-1 py-6 sm:py-8 lg:py-10">
        <div className="mx-auto w-full max-w-4xl">
          {meta && (
            <header className="mb-8 border-b border-border pb-6">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Link href="/" className="hover:text-foreground">
                  Docs
                </Link>
                <ChevronRight className="size-3.5" aria-hidden="true" />
                <span className="text-foreground">{meta.page.title}</span>
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {meta.page.title}
              </h1>
              {meta.page.description && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty sm:text-[15px]">
                  {meta.page.description}
                </p>
              )}
            </header>
          )}

          <div ref={setContentEl} data-docs-content className="docs-content">
            {children}
          </div>

          {meta && (meta.prev || meta.next) && (
            <nav aria-label="Paginação" className="mt-16 flex items-center justify-between gap-4 border-t border-border pt-6">
              {meta.prev ? (
                <Link
                  href={meta.prev.href}
                  className="group inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3 text-sm font-medium text-foreground shadow-[var(--shadow-control)] hover:bg-muted"
                >
                  <ChevronLeft className="size-4 text-muted-foreground" aria-hidden="true" />
                  {meta.prev.title}
                </Link>
              ) : (
                <span />
              )}
              {meta.next && (
                <Link
                  href={meta.next.href}
                  className="group inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3 text-sm font-medium text-foreground shadow-[var(--shadow-control)] hover:bg-muted"
                >
                  {meta.next.title}
                  <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
                </Link>
              )}
            </nav>
          )}
        </div>
      </main>

      <aside className="hidden w-56 shrink-0 xl:block">
        <div className="sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto py-8 lg:py-10 [scrollbar-width:thin]">
          <TableOfContents items={toc} />
        </div>
      </aside>
    </div>
  );
}
