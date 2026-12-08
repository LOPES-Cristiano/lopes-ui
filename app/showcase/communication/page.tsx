"use client";

import { useCommunicationSections } from "@/app/components/demos/communication";
import { DocsSections } from "@/app/showcase/_shared";

const ORDER = [
  "chat",
  "email-composer",
  "notification-bell",
  "interactions",
];

export default function Page() {
  const sections = useCommunicationSections();
  return <DocsSections sections={sections} order={ORDER} />;
}
