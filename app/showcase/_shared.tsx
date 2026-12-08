"use client";

import React, { Fragment, useState } from "react";
import { Check, Link2 } from "lucide-react";

function CopyAnchorButton({ id, title }: { id: string; title: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      const url = `${window.location.origin}${window.location.pathname}#${id}`;
      await navigator.clipboard.writeText(url);
      window.history.replaceState(null, "", `#${id}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.hash = id;
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "Link copiado" : `Copiar link para ${title}`}
      title={`Copiar link (#${id})`}
      className="inline-flex size-8 sm:size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground opacity-70 transition-[opacity,color,background-color] hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 sm:opacity-0 sm:group-hover/demo:opacity-100"
    >
      {copied ? (
        <Check className="size-3.5 text-success" aria-hidden="true" />
      ) : (
        <Link2 className="size-3.5" aria-hidden="true" />
      )}
    </button>
  );
}

/** Título de seção (h2). Aparece no sumário "Nesta página". */
export function SectionHeader({ label, title, description }: { label?: string; title: string; description?: string }) {
  return (
    <div data-section-header className="mb-6">
      {label && <p className="mb-1 text-xs font-medium text-muted-foreground">{label}</p>}
      <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground text-balance sm:text-2xl">
        {title}
      </h2>
      {description && (
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty">{description}</p>
      )}
    </div>
  );
}

/** Bloco de exemplo: título (h3) + área de preview com borda, no estilo de documentação. */
export function DemoCard({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <div id={id} className="group/demo mb-6 min-w-0 scroll-mt-20">
      <div className="mb-2.5 flex min-h-6 items-center gap-1.5">
        <h3
          data-toc="3"
          data-toc-id={id}
          className="text-sm font-semibold tracking-tight text-foreground sm:text-[15px]"
        >
          {title}
        </h3>
        {id && <CopyAnchorButton id={id} title={title} />}
      </div>
      <div
        role="region"
        aria-label={title}
        className="overflow-x-auto rounded-[var(--radius-card)] border border-border bg-background p-3.5 sm:p-6"
      >
        {children}
      </div>
    </div>
  );
}

export function PropsTable({ rows, headers }: { rows: string[][]; headers?: string[] }) {
  const hdrs = headers ?? (rows[0]?.length === 3 ? ["Componente", "Principais props", "Descrição"] : ["Prop", "Tipo", "Padrão", "Descrição"]);
  return (
    <div className="my-2 w-full">
      {/* Mobile stacked cards (< sm) */}
      <div className="flex flex-col gap-2.5 sm:hidden">
        {rows.map((row, i) => (
          <div
            key={i}
            className="rounded-[var(--radius-card)] border border-border bg-background p-3.5 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <code className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-semibold text-foreground break-all">
                {row[0]}
              </code>
              {row.length > 3 && row[2] && row[2] !== "—" && row[2] !== "-" && (
                <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  <span className="font-medium">{hdrs[2]}:</span>
                  <code className="rounded bg-muted/70 px-1.5 py-0.5 font-mono text-[11px] text-foreground break-all">
                    {row[2]}
                  </code>
                </span>
              )}
            </div>
            {row[1] && (
              <div className="text-xs">
                <span className="mr-1.5 text-[11px] font-medium text-muted-foreground">{hdrs[1]}:</span>
                <code className="font-mono text-[11.5px] text-brand break-all">{row[1]}</code>
              </div>
            )}
            <p className="text-xs leading-relaxed text-muted-foreground text-pretty">
              {row[row.length - 1]}
            </p>
          </div>
        ))}
      </div>

      {/* Desktop / tablet table (>= sm) */}
      <div
        role="region"
        aria-label="Tabela de propriedades"
        tabIndex={0}
        className="hidden sm:block w-full overflow-x-auto rounded-[var(--radius-card)] border border-border"
      >
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              {hdrs.map((h) => (
                <th key={h} className="h-10 whitespace-nowrap px-4 text-left text-[13px] font-medium text-foreground">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row, i) => (
              <tr key={i} className="align-top">
                <td className="px-4 py-3">
                  <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[12.5px] font-medium text-foreground break-all">
                    {row[0]}
                  </code>
                </td>
                <td className="px-4 py-3">
                  <code className="font-mono text-[12.5px] text-muted-foreground break-all">{row[1]}</code>
                </td>
                {row.length > 3 && (
                  <td className="px-4 py-3">
                    <code className="font-mono text-[12.5px] text-muted-foreground break-all">{row[2]}</code>
                  </td>
                )}
                <td className="px-4 py-3 text-[13px] leading-relaxed text-muted-foreground">{row[row.length - 1]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const HR = () => <hr className="my-12 border-border" />;

/** Renderiza as seções de uma categoria na ordem dada, separadas por divisórias. */
export function DocsSections({
  sections,
  order,
}: {
  sections: Record<string, React.ReactNode>;
  order: string[];
}) {
  return (
    <div className="flex flex-col divide-y divide-border [&>section]:py-10 [&>section:first-child]:pt-0 [&>section:last-child]:pb-0">
      {order.map((key) => (
        <Fragment key={key}>{sections[key]}</Fragment>
      ))}
    </div>
  );
}
