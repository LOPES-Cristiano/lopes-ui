import type { ReactNode } from "react";
import { getDocsPage } from "@/app/_components/docs-config";
import { buildMetadata } from "@/app/_components/seo";

const meta = getDocsPage("/showcase/forms");

export const metadata = buildMetadata({
  title: meta?.page.title ?? "forms",
  description: meta?.page.description,
  path: "/showcase/forms",
});

export default function ShowcaseSectionLayout({ children }: { children: ReactNode }) {
  return children;
}
