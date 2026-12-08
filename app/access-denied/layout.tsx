import type { ReactNode } from "react";
import { buildMetadata } from "@/app/_components/seo";

export const metadata = buildMetadata({
  title: "Acesso Negado",
  description: "Página de demonstração de acesso negado (403).",
  path: "/access-denied",
  noIndex: true,
});

export default function AccessDeniedLayout({ children }: { children: ReactNode }) {
  return children;
}
