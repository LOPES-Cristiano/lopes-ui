"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Search } from "lucide-react";
import { cn } from "@/utils/cn";
import { COMPONENT_LINKS, SIDEBAR_GROUPS, hasDocsSidebar, type DocsLink } from "./docs-config";

/** Evento disparado quando a URL muda via history.replaceState (ex.: feed /components). */
export const HASH_EVENT = "lopes:hashchange";
/** Evento disparado quando o usuário clica num link com #hash da mesma rota (Next.js Link usa pushState e não dispara hashchange). */
export const NAVIGATE_HASH_EVENT = "lopes:navigate-hash";

function subscribeHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  window.addEventListener(HASH_EVENT, cb);
  return () => {
    window.removeEventListener("hashchange", cb);
    window.removeEventListener(HASH_EVENT, cb);
  };
}

export function useLocationHash() {
  return useSyncExternalStore(
    subscribeHash,
    () => window.location.hash,
    () => "",
  );
}

function isActive(link: DocsLink, pathname: string, hash: string) {
  const [path, anchor] = link.href.split("#");
  if (path !== pathname) return false;
  if (anchor) return hash === `#${anchor}`;
  // Link de página: ativo quando nenhum outro link com âncora da mesma rota está ativo.
  return pathname !== "/" || hash === "" || hash === "#";
}

function NavLink({
  link,
  pathname,
  active,
  onNavigate,
}: {
  link: DocsLink;
  pathname: string;
  active: boolean;
  onNavigate?: () => void;
}) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const [linkPath, anchor] = link.href.split("#");
    if (anchor && linkPath === pathname) {
      e.preventDefault();
      const nextHash = `#${anchor}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, "", `${linkPath}${nextHash}`);
      }
      window.dispatchEvent(new Event(HASH_EVENT));
      window.dispatchEvent(
        new CustomEvent(NAVIGATE_HASH_EVENT, { detail: { slug: anchor } }),
      );
    }
    onNavigate?.();
  };

  return (
    <Link
      href={link.href}
      onClick={handleClick}
      aria-current={active ? "page" : undefined}
      data-active={active || undefined}
      className={cn(
        "group flex min-h-10 md:min-h-0 md:h-8 w-full items-center gap-2 rounded-md px-2.5 md:px-2 text-sm md:text-[13px] transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        active
          ? "bg-muted font-medium text-foreground"
          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
      )}
    >
      <span className="truncate">{link.title}</span>
      {link.label && (
        <span className="ml-auto rounded-full bg-brand-soft px-1.5 py-px text-[10px] font-medium leading-4 text-brand">
          {link.label}
        </span>
      )}
    </Link>
  );
}

/** Lista de navegação compartilhada entre a sidebar fixa (desktop) e o drawer (mobile). */
export function DocsNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const hash = useLocationHash();
  const [filter, setFilter] = useState("");

  const q = filter.trim().toLowerCase();
  const components = q ? COMPONENT_LINKS.filter((c) => c.title.toLowerCase().includes(q)) : COMPONENT_LINKS;

  return (
    <nav aria-label="Documentação" className="flex flex-col gap-6 pb-10">
      {SIDEBAR_GROUPS.map((group) => (
        <div key={group.title} className="flex flex-col gap-0.5">
          <h4 className="mb-1 px-2 text-xs font-medium text-muted-foreground/80">{group.title}</h4>
          {group.items.map((link) => (
            <NavLink key={link.href} link={link} pathname={pathname} active={isActive(link, pathname, hash)} onNavigate={onNavigate} />
          ))}
        </div>
      ))}

      <div className="flex flex-col gap-0.5">
        <div className="mb-1 flex items-center justify-between px-2">
          <h4 className="text-xs font-medium text-muted-foreground/80">Componentes</h4>
          <span className="text-[11px] tabular-nums text-muted-foreground/70">{COMPONENT_LINKS.length}</span>
        </div>
        <div className="relative mb-1.5">
          <Search
            className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filtrar componentes…"
            aria-label="Filtrar componentes"
            className="h-10 md:h-8 w-full rounded-md border border-border bg-transparent pl-8 md:pl-7 pr-2 text-sm md:text-[13px] text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>
        {components.length === 0 && (
          <p className="px-2 py-1.5 text-[13px] text-muted-foreground">Nenhum componente encontrado.</p>
        )}
        {components.map((link) => (
          <NavLink key={link.title} link={link} pathname={pathname} active={isActive(link, pathname, hash)} onNavigate={onNavigate} />
        ))}
      </div>
    </nav>
  );
}

/** Sidebar fixa da documentação (desktop). Oculta na landing, templates e UI Builder. */
export default function AppSidebar() {
  const pathname = usePathname();
  const hash = useLocationHash();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Mantém o link ativo visível ao navegar (útil na longa lista A–Z).
  useEffect(() => {
    const root = scrollRef.current;
    const el = root?.querySelector<HTMLElement>("[data-active]");
    if (!root || !el) return;
    const top = el.offsetTop - root.offsetTop;
    if (top < root.scrollTop + 48 || top > root.scrollTop + root.clientHeight - 48) {
      root.scrollTo({ top: top - root.clientHeight / 3 });
    }
  }, [pathname, hash]);

  if (!hasDocsSidebar(pathname)) return null;

  return (
    <aside
      aria-label="Navegação da documentação"
      className="sticky top-14 z-30 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 border-r border-border md:block"
    >
      <div ref={scrollRef} className="h-full [scrollbar-width:thin] overflow-y-auto overscroll-contain px-3 py-6">
        <DocsNav />
      </div>
    </aside>
  );
}
