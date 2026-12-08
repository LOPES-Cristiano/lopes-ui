"use client";

import { useNavigationSections } from "@/app/components/demos/navigation";
import { DocsSections } from "@/app/showcase/_shared";

const ORDER = [
  "accordion",
  "app-launcher",
  "breadcrumb",
  "command-menu",
  "header",
  "page-header",
  "quick-actions",
  "shortcut-hint",
  "sidebar",
  "split-pane",
  "footer",
  "tabs",
  "pagination",
  "dock",
  "collapsible-separator-scroll-kbd",
  "table-of-contents",
];

export default function Page() {
  const sections = useNavigationSections();
  return <DocsSections sections={sections} order={ORDER} />;
}
