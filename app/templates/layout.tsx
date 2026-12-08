import type { ReactNode } from "react";
import { buildMetadata } from "@/app/_components/seo";

export const metadata = buildMetadata({
  title: "Templates",
  description:
    "Explore 5 aplicações corporativas completas (Dashboard Executivo, CRM, Helpdesk, RBAC e Vitrine) construídas com Lopes UI.",
  path: "/templates",
});

export default function TemplatesLayout({ children }: { children: ReactNode }) {
  return children;
}
