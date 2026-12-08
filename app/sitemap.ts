import type { MetadataRoute } from "next";
import { DOCS_PAGES } from "@/app/_components/docs-config";
import { SITE_URL } from "@/app/_components/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/components`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/templates`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/ui-builder`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];

  const docRoutes: MetadataRoute.Sitemap = DOCS_PAGES.map((doc) => ({
    url: `${SITE_URL}${doc.href}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...docRoutes];
}
