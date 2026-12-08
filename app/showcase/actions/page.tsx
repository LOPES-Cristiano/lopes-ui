"use client";

import { useActionsSections } from "@/app/components/demos/actions";
import { DocsSections } from "@/app/showcase/_shared";

const ORDER = [
  "button",
  "action-button",
  "button-group",
  "toggle-group",
  "alerts",
  "confirm-dialog",
  "drawer",
  "modals",
  "empty-state",
  "status-pages",
  "toasts",
  "popconfirm",
  "password-confirm",
  "result",
  "speed-dial",
  "float-button",
  "loading",
  "sortable-list",
  "pull-to-refresh",
  "swap",
  "unsaved-changes-dialog",
];

export default function Page() {
  const sections = useActionsSections();
  return <DocsSections sections={sections} order={ORDER} />;
}
