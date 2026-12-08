import type { ReactNode } from "react";
import DocsPageShell from "@/app/_components/DocsPageShell";

export default function ShowcaseLayout({ children }: { children: ReactNode }) {
  return <DocsPageShell>{children}</DocsPageShell>;
}
