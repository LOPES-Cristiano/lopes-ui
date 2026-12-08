"use client";

import Link from "next/link";
import State from "@/components/State";
import { Lock } from "lucide-react";

export default function AccessDenied() {
  return (
    <State kind="page"
      variant="403"
      code={403}
      pill="403 · Acesso Negado"
      title="Você não tem permissão"
      description="Sua conta não possui acesso a este recurso. Se você acredita que isso é um equívoco, entre em contato com o administrador do sistema."
      icon={<Lock />}
      actions={
        <div className="flex flex-wrap gap-3 justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-[var(--radius-control)] bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-[var(--shadow-control)] transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            ← Início
          </Link>
          <a
            href="mailto:admin@empresa.com"
            className="inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground shadow-[var(--shadow-control)] transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            Contatar suporte
          </a>
        </div>
      }
    />
  );
}
