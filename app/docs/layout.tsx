import type { Metadata } from "next";
import type { ReactNode } from "react";
import DocsPageShell from "@/app/_components/DocsPageShell";

export const metadata: Metadata = {
  title: "Documentação · Lopes UI",
  description:
    "Guia oficial de instalação, configuração do Tailwind CSS v4, subpaths, temas claro/escuro, controle de acesso RBAC nativo e padrões da Lopes UI.",
};

export default function DocsLayout({ children }: { children: ReactNode }) {
  return <DocsPageShell>{children}</DocsPageShell>;
}
