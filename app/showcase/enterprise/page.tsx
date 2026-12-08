"use client";

import { useEnterpriseSections } from "@/app/components/demos/enterprise";
import { DocsSections } from "@/app/showcase/_shared";

const ORDER = [
  "tenant-scope",
  "cnpj-smart-object",
  "viewer-timer",
  "access-guard",
  "error-boundary",
  "cookie-banner",
];

export default function Page() {
  const sections = useEnterpriseSections();
  return <DocsSections sections={sections} order={ORDER} />;
}
