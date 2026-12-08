"use client";

import { useAnimationSections } from "@/app/components/demos/animation";
import { DocsSections } from "@/app/showcase/_shared";

const ORDER = [
  "codeblock",
  "snippet",
  "code-editor",
  "stepper",
  "timeline",
  "tour",
  "text-rotate",
  "marquee",
  "animated-number",
  "leaderboard-podium",
  "motion-collapse",
  "stagger-list",
];

export default function Page() {
  const sections = useAnimationSections();
  return <DocsSections sections={sections} order={ORDER} />;
}
