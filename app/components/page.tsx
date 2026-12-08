import ComponentsFeed from "./ComponentsFeed";
import { SORTED_REGISTRY } from "./registry";
import { buildMetadata } from "@/app/_components/seo";

export const metadata = buildMetadata({
  title: "Componentes",
  description: `Todos os ${SORTED_REGISTRY.length} componentes da Lopes UI em ordem alfabética, com demonstração ao vivo e propriedades.`,
  path: "/components",
});

export default function ComponentsPage() {
  return <ComponentsFeed entries={SORTED_REGISTRY} />;
}
