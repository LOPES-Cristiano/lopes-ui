import type { ReactNode } from "react";
import { buildMetadata } from "@/app/_components/seo";

export const metadata = buildMetadata({
  title: "Erro de Teste",
  description: "Página de teste para boundary de erro 500.",
  path: "/cause-error",
  noIndex: true,
});

export default function CauseErrorLayout({ children }: { children: ReactNode }) {
  return children;
}
