import type { ReactNode } from "react";
import { buildMetadata } from "@/app/_components/seo";

export const metadata = buildMetadata({
  title: "UI Builder",
  description:
    "Estúdio visual 2D para montar páginas com componentes da Lopes UI e exportar código TSX limpo.",
  path: "/ui-builder",
});

export default function UIBuilderLayout({ children }: { children: ReactNode }) {
  return children;
}
