"use client";

import { useDataSections } from "@/app/components/demos/data";
import { DocsSections } from "@/app/showcase/_shared";

const ORDER = [
  "activity-feed",
  "filter-bar",
  "datatable",
  "inbox-list",
  "kanban-board",
  "tables",
  "treeview",
  "spreadsheet",
  "transfer-list",
  "charts",
  "description-list",
  "json-viewer",
  "barcode",
  "expandable-data-card",
  "kpi-carousel",
  "touch-chart-card",
];

export default function Page() {
  const sections = useDataSections();
  return <DocsSections sections={sections} order={ORDER} />;
}
