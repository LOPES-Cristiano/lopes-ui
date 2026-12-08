import { twMerge } from "tailwind-merge";

export type FooterLink = {
  label: string;
  href: string;
};

export type FooterColumn = {
  title: string;
  links: FooterLink[];
};

export type FooterProps = {
  brand?: string;
  tagline?: string;
  columns?: FooterColumn[];
  copyright?: string;
  /** @default "default" */
  variant?: "default" | "minimal" | "bordered";
  className?: string;
};

const defaultColumns: FooterColumn[] = [
  {
    title: "Produto",
    links: [
      { label: "Componentes", href: "#" },
      { label: "Templates", href: "#" },
      { label: "Changelog", href: "#" },
    ],
  },
  {
    title: "Recursos",
    links: [
      { label: "Documentação", href: "#" },
      { label: "GitHub", href: "#" },
      { label: "Suporte", href: "#" },
    ],
  },
];

export default function Footer({
  brand = "Lopes UI",
  tagline,
  columns = defaultColumns,
  copyright,
  variant = "default",
  className,
}: FooterProps) {
  const year = new Date().getFullYear();
  const copyrightText = copyright ?? `© ${year} ${brand}. Todos os direitos reservados.`;

  if (variant === "minimal") {
    return (
      <footer
        className={twMerge(
          "border-t border-border py-4 px-4 sm:px-6",
          "flex flex-wrap items-center justify-between gap-3",
          "bg-surface",
          className,
        )}
      >
        <span className="text-sm font-semibold text-foreground">{brand}</span>
        <span className="text-xs text-muted-foreground">{copyrightText}</span>
      </footer>
    );
  }

  return (
    <footer
      className={twMerge(
        "bg-surface",
        variant === "default" && "border-t border-border",
        variant === "bordered" && "border border-border rounded-[var(--radius-card)] overflow-hidden",
        className,
      )}
    >
      <div className="px-4 sm:px-8 pt-7 sm:pt-10 pb-6 sm:pb-8 flex flex-wrap gap-6 sm:gap-10">
        {/* Brand / tagline */}
        <div className="flex-1 min-w-[160px]">
          <span className="text-sm font-bold text-foreground">{brand}</span>
          {tagline && (
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed max-w-xs">
              {tagline}
            </p>
          )}
        </div>

        {/* Link columns */}
        <div className="flex flex-wrap gap-6 sm:gap-10">
          {columns.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">
                {col.title}
              </p>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="rounded-sm text-xs text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 sm:px-8 py-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-muted-foreground">{copyrightText}</span>
      </div>
    </footer>
  );
}
