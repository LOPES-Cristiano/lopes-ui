"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
} from "react";
import { ArrowLeft, ArrowRight, Check, Copy, ExternalLink } from "lucide-react";
import { HASH_EVENT } from "@/app/_components/AppSidebar";
import { slugify, type ComponentEntry } from "./registry";

const DEFAULT_HEIGHT = 480;
/** Demos ficam montadas quando estão a até 1 viewport (acima) e 2 viewports (abaixo) da tela. */
const BEFORE_VIEWPORTS = 1;
const AFTER_VIEWPORTS = 2;
/** Altura da barra fixa do feed: usada como scroll-padding e nos cálculos de posição. */
const STICKY_OFFSET = 52;

// ── Demos: carregadas sob demanda por categoria (chunk JS só baixa quando entra perto da tela) ──

type SectionMap = Record<string, ReactNode>;
type LoaderProps = { onUpdate: (page: string, sections: SectionMap) => void };

function createCategoryLoader(
  page: string,
  importer: () => Promise<() => SectionMap>,
): ComponentType<LoaderProps> {
  return dynamic(
    async () => {
      const useSections = await importer();
      return function CategoryLoader({ onUpdate }: LoaderProps) {
        const sections = useSections();
        useLayoutEffect(() => {
          onUpdate(page, sections);
        });
        return null;
      };
    },
    { ssr: false },
  );
}

const CATEGORY_LOADERS: Record<string, ComponentType<LoaderProps>> = {
  actions: createCategoryLoader("actions", () => import("./demos/actions").then((m) => m.useActionsSections)),
  animation: createCategoryLoader("animation", () => import("./demos/animation").then((m) => m.useAnimationSections)),
  communication: createCategoryLoader("communication", () =>
    import("./demos/communication").then((m) => m.useCommunicationSections),
  ),
  data: createCategoryLoader("data", () => import("./demos/data").then((m) => m.useDataSections)),
  display: createCategoryLoader("display", () => import("./demos/display").then((m) => m.useDisplaySections)),
  enterprise: createCategoryLoader("enterprise", () =>
    import("./demos/enterprise").then((m) => m.useEnterpriseSections),
  ),
  forms: createCategoryLoader("forms", () => import("./demos/forms").then((m) => m.useFormsSections)),
  navigation: createCategoryLoader("navigation", () =>
    import("./demos/navigation").then((m) => m.useNavigationSections),
  ),
};

type DemosStore = {
  getSection: (page: string, anchor: string) => ReactNode | null;
  subscribe: (page: string, cb: () => void) => () => void;
  ensureLoaded: (pages: string[]) => void;
};

const DemosContext = createContext<DemosStore | null>(null);

/**
 * Mantém um cache por categoria e só monta o loader (dynamic import + hook) quando
 * algum componente daquela categoria entra na janela visível.
 */
function DemosProvider({ children }: { children: ReactNode }) {
  const sectionsRef = useRef<Record<string, SectionMap>>({});
  const listenersRef = useRef<Record<string, Set<() => void>>>({});
  const [loadedPages, setLoadedPages] = useState<string[]>([]);

  const handleUpdate = useCallback((page: string, sections: SectionMap) => {
    sectionsRef.current[page] = sections;
    listenersRef.current[page]?.forEach((cb) => cb());
  }, []);

  const store = useMemo<DemosStore>(
    () => ({
      getSection: (page, anchor) => sectionsRef.current[page]?.[anchor] ?? null,
      subscribe: (page, cb) => {
        const set = (listenersRef.current[page] ??= new Set());
        set.add(cb);
        return () => {
          set.delete(cb);
        };
      },
      ensureLoaded: (pages) => {
        setLoadedPages((prev) => {
          const missing = pages.filter((p) => CATEGORY_LOADERS[p] && !prev.includes(p));
          return missing.length === 0 ? prev : [...prev, ...missing];
        });
      },
    }),
    [],
  );

  return (
    <DemosContext.Provider value={store}>
      {loadedPages.map((page) => {
        const Loader = CATEGORY_LOADERS[page];
        return Loader ? <Loader key={page} onUpdate={handleUpdate} /> : null;
      })}
      {children}
    </DemosContext.Provider>
  );
}

/** Renderiza uma seção da showcase, assinando apenas a sua categoria. */
const DemoSlot = memo(function DemoSlot({ page, anchor }: { page: string; anchor: string }) {
  const store = useContext(DemosContext);
  const subscribe = useCallback(
    (cb: () => void) => (store ? store.subscribe(page, cb) : () => {}),
    [store, page],
  );
  const getSnapshot = useCallback(
    () => (store ? store.getSection(page, anchor) : null),
    [store, page, anchor],
  );
  const content = useSyncExternalStore(subscribe, getSnapshot, () => null);
  return (
    <>
      {content ?? (
        <div className="flex h-36 items-center justify-center rounded-[var(--radius-card)] border border-dashed border-border text-xs text-muted-foreground">
          Carregando demonstração…
        </div>
      )}
    </>
  );
});

function ImportPill({ name }: { name: string }) {
  const [copied, setCopied] = useState(false);
  const code = `import { ${name} } from "lopes-ui";`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Copiar import"
      className="inline-flex w-full max-w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-border bg-muted/40 px-3 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 sm:w-auto"
    >
      <span className="truncate">{code}</span>
      {copied ? (
        <Check className="size-3.5 shrink-0 text-success" aria-hidden="true" />
      ) : (
        <Copy className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
      )}
    </button>
  );
}

// ── Itens do feed ──────────────────────────────────────────────────────────────────────────────

type Item = {
  entry: ComponentEntry;
  slug: string;
  /** categoria da showcase (ex.: "actions") ou null */
  page: string | null;
  /** rota da página antiga (para o link "abrir em página inteira") */
  path: string;
  anchor: string | null;
  /** slug do componente que mostra a demonstração (o primeiro, em ordem A–Z, a usar a mesma seção) */
  ownerSlug: string | null;
};

function buildItems(entries: ComponentEntry[]): Item[] {
  const ownerByHref = new Map<string, string>();
  return entries.map((entry) => {
    const [path, anchor] = entry.href.split("#");
    const slug = slugify(entry.name);
    const page = path.split("/").filter(Boolean).pop() ?? null;
    if (!anchor) return { entry, slug, page, path, anchor: null, ownerSlug: null };
    if (!ownerByHref.has(entry.href)) ownerByHref.set(entry.href, slug);
    return { entry, slug, page, path, anchor, ownerSlug: ownerByHref.get(entry.href) ?? slug };
  });
}

export default function ComponentsFeed({ entries }: { entries: ComponentEntry[] }) {
  return (
    <DemosProvider>
      <Feed entries={entries} />
    </DemosProvider>
  );
}

function Feed({ entries }: { entries: ComponentEntry[] }) {
  const store = useContext(DemosContext);
  const items = useMemo(() => buildItems(entries), [entries]);
  const nameBySlug = useMemo(() => new Map(items.map((i) => [i.slug, i.entry.name])), [items]);
  const pageBySlug = useMemo(
    () => new Map(items.map((i) => [i.slug, i.page])),
    [items],
  );

  const scrollerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const jumpRef = useRef<{ index: number; until: number } | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [mounted, setMounted] = useState<string[]>([]);
  const [heights, setHeights] = useState<Record<string, number>>({});
  /** Só sincroniza a URL depois do salto inicial para o #hash (evita sobrescrevê-lo). */
  const [ready, setReady] = useState(false);

  const alignTo = useCallback((index: number, smooth: boolean) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const el = scroller.querySelector<HTMLElement>(`[data-index="${index}"]`);
    if (!el) return;
    scroller.scrollTo({ top: el.offsetTop - STICKY_OFFSET, behavior: smooth ? "smooth" : "instant" });
  }, []);

  /**
   * Vai até um componente. As demos acima do destino ainda não foram medidas (têm altura estimada),
   * então o destino "anda" quando elas montam; por isso realinha por ~1,5s, a menos que o usuário role.
   */
  const scrollToIndex = useCallback(
    (index: number, smooth = true) => {
      const clamped = Math.max(0, Math.min(items.length - 1, index));
      jumpRef.current = { index: clamped, until: performance.now() + 1500 };
      alignTo(clamped, smooth);
    },
    [items.length, alignTo],
  );

  const scrollToSlug = useCallback(
    (slug: string, smooth = true) => {
      const index = items.findIndex((i) => i.slug === slug);
      if (index >= 0) scrollToIndex(index, smooth);
    },
    [items, scrollToIndex],
  );

  // Recalcula o item ativo e quais demos devem estar montadas.
  const update = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const articles = scroller.querySelectorAll<HTMLElement>("[data-index]");
    const viewport = scroller.clientHeight;
    const top = scroller.scrollTop;
    const from = top - viewport * BEFORE_VIEWPORTS;
    const to = top + viewport * (1 + AFTER_VIEWPORTS);

    let active = 0;
    const near: string[] = [];
    articles.forEach((el, i) => {
      if (el.offsetTop - STICKY_OFFSET <= top + 4) active = i;
      const bottom = el.offsetTop + el.offsetHeight;
      if (bottom >= from && el.offsetTop <= to) {
        const slug = el.dataset.slug;
        if (slug) near.push(slug);
      }
    });

    setMounted((prev) => (prev.join("|") === near.join("|") ? prev : near));
    if (active !== activeRef.current) {
      activeRef.current = active;
      setActiveIndex(active);
    }
  }, []);

  // Scroll → atualiza (throttle por frame). Gestos do usuário cancelam o realinhamento do salto.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    const cancelJump = () => {
      jumpRef.current = null;
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    scroller.addEventListener("wheel", cancelJump, { passive: true });
    scroller.addEventListener("touchstart", cancelJump, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      scroller.removeEventListener("wheel", cancelJump);
      scroller.removeEventListener("touchstart", cancelJump);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [update]);

  // Alturas medidas mudam o layout: recalcula e, se houver salto em andamento, realinha.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const jump = jumpRef.current;
      if (jump && performance.now() < jump.until) alignTo(jump.index, false);
      update();
    });
    return () => cancelAnimationFrame(frame);
  }, [heights, mounted, update, alignTo]);

  // Mede a altura real de cada demo montada.
  const observerRef = useRef<ResizeObserver | null>(null);
  useEffect(() => {
    const observer = new ResizeObserver((records) => {
      setHeights((prev) => {
        let next = prev;
        for (const r of records) {
          const slug = (r.target as HTMLElement).dataset.demoSlug;
          if (!slug) continue;
          const h = Math.ceil(r.contentRect.height);
          if (h > 0 && Math.abs((prev[slug] ?? 0) - h) >= 3) {
            if (next === prev) next = { ...prev };
            next[slug] = h;
          }
        }
        return next;
      });
    });
    observerRef.current = observer;
    return () => {
      observer.disconnect();
      observerRef.current = null;
    };
  }, []);
  const measureRef = useCallback((el: HTMLDivElement | null) => {
    if (el) observerRef.current?.observe(el);
  }, []);

  // Link direto (/components#alert) e mudanças de hash.
  useEffect(() => {
    const go = (smooth: boolean) => {
      const slug = decodeURIComponent(window.location.hash.replace(/^#/, ""));
      if (slug) scrollToSlug(slug, smooth);
    };
    const frame = requestAnimationFrame(() => {
      go(false);
      update();
      setReady(true);
    });
    const onHash = () => go(true);
    window.addEventListener("hashchange", onHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", onHash);
    };
  }, [scrollToSlug, update]);

  // Mantém a URL, o título e a sidebar em sincronia com o componente visível.
  const activeItem = items[activeIndex];
  useEffect(() => {
    if (!activeItem || !ready) return;
    const hash = `#${activeItem.slug}`;
    if (window.location.hash !== hash) {
      window.history.replaceState(null, "", hash);
      window.dispatchEvent(new Event(HASH_EVENT));
    }
    document.title = `${activeItem.entry.name} · Componentes · Lopes UI`;
  }, [activeItem, ready]);

  // Atalhos: ← anterior, → próximo.
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const el = ev.target as HTMLElement | null;
      const typing = !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
      if (typing || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        scrollToIndex(activeRef.current - 1);
      } else if (ev.key === "ArrowRight") {
        ev.preventDefault();
        scrollToIndex(activeRef.current + 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [scrollToIndex]);

  const mountedSet = useMemo(() => new Set(mounted), [mounted]);

  // Garante o carregamento apenas das categorias dos itens próximos à viewport.
  useEffect(() => {
    if (!store || mounted.length === 0) return;
    const pages = Array.from(
      new Set(mounted.map((slug) => pageBySlug.get(slug)).filter((p): p is string => Boolean(p))),
    );
    if (pages.length > 0) store.ensureLoaded(pages);
  }, [store, mounted, pageBySlug]);
  const prev = items[activeIndex - 1];
  const next = items[activeIndex + 1];

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] min-w-0 bg-background">
      <div
        ref={scrollerRef}
        className="relative min-w-0 flex-1 overflow-y-auto overscroll-contain scroll-pt-14"
      >
        {/* Barra sticky de navegação entre componentes */}
        <div className="sticky top-0 z-20 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-10">
          <div className="flex h-12 w-full items-center justify-between gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex - 1)}
              disabled={!prev}
              aria-label={prev ? `Anterior: ${prev.entry.name}` : "Anterior"}
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <ArrowLeft className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span className="hidden sm:inline">Anterior</span>
            </button>

            <div className="min-w-0 flex-1 text-center" aria-live="polite">
              <span className="block truncate font-mono text-xs font-semibold text-foreground sm:text-sm">
                {activeItem?.entry.name}
              </span>
              <span className="block truncate text-[11px] tabular-nums text-muted-foreground">
                {activeIndex + 1} de {items.length} · {activeItem?.entry.category}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <select
                aria-label="Ir para componente"
                value={activeItem?.slug ?? ""}
                onChange={(e) => scrollToSlug(e.target.value)}
                className="h-8 max-w-28 rounded-md border border-border bg-background px-2 text-xs text-foreground md:hidden"
              >
                {items.map((i) => (
                  <option key={i.slug} value={i.slug}>
                    {i.entry.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => scrollToIndex(activeIndex + 1)}
                disabled={!next}
                aria-label={next ? `Próximo: ${next.entry.name}` : "Próximo"}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <span className="hidden sm:inline">Próximo</span>
                <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="w-full px-4 sm:px-6 lg:px-10">
          {items.map((item, index) => {
            const { entry, slug, page, path, anchor, ownerSlug } = item;
            const isOwner = ownerSlug === slug;
            const showDemo = !!anchor && !!page && isOwner && mountedSet.has(slug);
            const height = heights[slug] ?? DEFAULT_HEIGHT;
            return (
              <article
                key={slug}
                id={`c-${slug}`}
                data-index={index}
                data-slug={slug}
                className="border-b border-border py-8 sm:py-10"
                aria-labelledby={`title-${slug}`}
              >
                <header className="mb-6 flex min-w-0 flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
                  <div className="min-w-0">
                    <p className="mb-1 text-xs font-medium text-muted-foreground">{entry.category}</p>
                    <h2
                      id={`title-${slug}`}
                      className="font-mono text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
                    >
                      {entry.name}
                    </h2>
                    <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground text-pretty">
                      {entry.description}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <ImportPill name={entry.name} />
                  </div>
                </header>

                {!anchor ? (
                  <div className="rounded-[var(--radius-card)] border border-dashed border-border p-6 text-sm text-muted-foreground">
                    <p className="mb-3">
                      <span className="font-mono font-medium text-foreground">{entry.name}</span> ainda não possui uma
                      seção de demonstração dedicada.
                    </p>
                    <Link
                      href={path}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground hover:underline"
                    >
                      Abrir página da categoria <ExternalLink className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                ) : !isOwner && ownerSlug ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-border bg-muted/30 p-5 text-sm">
                    <p className="text-muted-foreground">
                      A demonstração de <span className="font-mono font-medium text-foreground">{entry.name}</span> é
                      compartilhada com{" "}
                      <span className="font-mono font-medium text-foreground">{nameBySlug.get(ownerSlug)}</span>.
                    </p>
                    <button
                      type="button"
                      onClick={() => scrollToSlug(ownerSlug)}
                      className="inline-flex h-8 cursor-pointer items-center rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    >
                      Ver demonstração
                    </button>
                  </div>
                ) : (
                  <div>
                    {showDemo && page && anchor ? (
                      <div
                        ref={measureRef}
                        data-demo-slug={slug}
                        className="min-w-0 [&_[data-section-header]]:hidden [&>section]:pb-0"
                      >
                        <DemoSlot page={page} anchor={anchor} />
                      </div>
                    ) : (
                      <div
                        style={{ height }}
                        className="flex w-full items-center justify-center rounded-[var(--radius-card)] border border-dashed border-border text-sm text-muted-foreground"
                        role="status"
                      >
                        {heights[slug] ? "Role até aqui para carregar a demonstração" : "Carregando demonstração…"}
                      </div>
                    )}
                    <div className="mt-4 flex justify-end">
                      <Link
                        href={entry.href}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                      >
                        Abrir na página da categoria <ExternalLink className="size-3" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                )}
              </article>
            );
          })}

          <p className="py-12 text-center text-xs text-muted-foreground">
            Fim do catálogo · use{" "}
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px]">←</kbd>{" "}
            <kbd className="rounded border-border border bg-muted px-1.5 py-0.5 font-mono text-[11px]">→</kbd> para
            navegar ou <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px]">⌘K</kbd>{" "}
            para buscar
          </p>
        </div>
      </div>
    </div>
  );
}
