import type { ReactNode } from "react";
import { getDocsPage } from "@/app/_components/docs-config";
import { buildMetadata } from "@/app/_components/seo";

const meta = getDocsPage("/showcase/actions");

export const metadata = buildMetadata({
  title: meta?.page.title ?? "actions",
  description: meta?.page.description,
  path: "/showcase/actions",
});

export default function ShowcaseSectionLayout({ children }: { children: ReactNode }) {
  return children;
}
