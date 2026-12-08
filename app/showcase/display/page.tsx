"use client";

import { useDisplaySections } from "@/app/components/demos/display";
import { DocsSections } from "@/app/showcase/_shared";

const ORDER = [
  "avatars",
  "badges",
  "cards",
  "carousel",
  "ping-indicator",
  "service-status",
  "stat-card",
  "calendar",
  "status-badge",
  "detail-layout",
  "emoji-picker",
  "progress",
  "hover-card",
  "item-list",
  "countdown",
  "diff",
  "hover-gallery",
  "indicator-stack-mask",
  "mockups",
  "bento-grid",
  "action-grid-switches",
  "callout-spoiler-highlight",
  "image-lightbox",
  "qrcode",
  "watermark",
  "skeleton-suite",
  "masonry",
];

export default function Page() {
  const sections = useDisplaySections();
  return <DocsSections sections={sections} order={ORDER} />;
}
