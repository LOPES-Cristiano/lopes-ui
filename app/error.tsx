"use client";

import Link from "next/link";
import State from "@/components/State";
import { AlertTriangle } from "lucide-react";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <State kind="page"
      variant="500"
      code={500}
      pill="500 · Erro Interno"
      title="Algo deu errado"
      description={
        error?.message
          ? `Detalhes: ${error.message}`
          : "Ocorreu um erro inesperado no servidor. Nossa equipe foi notificada. Tente novamente em instantes."
      }
      icon={<AlertTriangle />}
      actions={
        <div className="flex flex-wrap gap-3 justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-control)] bg-destructive px-5 py-2.5 text-sm font-medium text-destructive-foreground shadow-[var(--shadow-control)] transition-colors hover:bg-destructive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            ↻ Tentar novamente
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground shadow-[var(--shadow-control)] transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            ← Início
          </Link>
        </div>
      }
    />
  );
}
