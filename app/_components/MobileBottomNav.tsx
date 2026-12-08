"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Box, Home, LayoutTemplate, Wrench } from "lucide-react";
import { cn } from "@/utils/cn";

const MOBILE_TABS = [
  { label: "Início", href: "/", icon: Home },
  { label: "Docs", href: "/showcase/tokens", icon: BookOpen },
  { label: "Comp.", href: "/components", icon: Box },
  { label: "Templates", href: "/templates", icon: LayoutTemplate },
  { label: "Builder", href: "/ui-builder", icon: Wrench },
] as const;

function isTabActive(href: string, pathname: string) {
  if (href === "/") return pathname === "/";
  if (href === "/showcase/tokens") return pathname.startsWith("/showcase");
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Barra de navegação fixa inferior exclusiva para mobile (< md).
 * Oculta no /ui-builder porque o estúdio possui sua própria barra inferior móvel.
 */
export default function MobileBottomNav() {
  const pathname = usePathname();

  if (pathname === "/ui-builder" || pathname.startsWith("/ui-builder/")) {
    return null;
  }

  return (
    <>
      <div
        className="h-[calc(4rem+env(safe-area-inset-bottom,0px))] shrink-0 md:hidden"
        aria-hidden="true"
      />
      <nav
        aria-label="Navegação rápida mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/85 md:hidden"
        style={{
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
          paddingLeft: "env(safe-area-inset-left, 0px)",
          paddingRight: "env(safe-area-inset-right, 0px)",
        }}
      >
        <ul className="grid h-16 grid-cols-5 items-stretch">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = isTabActive(tab.href, pathname);
            return (
              <li key={tab.href} className="min-w-0">
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-full w-full flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40",
                    active
                      ? "text-brand font-semibold"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                      active && "bg-brand-soft text-brand",
                    )}
                  >
                    <Icon className="size-[18px]" aria-hidden="true" />
                  </span>
                  <span className="truncate leading-none">{tab.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
