import type { MetadataRoute } from "next";
import { SITE_URL } from "@/app/_components/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/cause-error", "/access-denied"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
