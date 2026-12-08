import type { Metadata } from "next";

export const SITE_NAME = "Lopes UI";
export const SITE_DEFAULT_TITLE = "Lopes UI — Design System React & Next.js";
export const SITE_DESCRIPTION =
  "Biblioteca corporativa de componentes React 19 e Next.js com Tailwind CSS v4, Radix UI, controle de acesso RBAC nativo e tokens claro/escuro.";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://ui.lopessoftware.com.br")
).replace(/\/+$/, "");

type BuildMetadataOptions = {
  title: string;
  description?: string;
  path: string;
  noIndex?: boolean;
};

export function buildMetadata({
  title,
  description = SITE_DESCRIPTION,
  path,
  noIndex = false,
}: BuildMetadataOptions): Metadata {
  const canonical = path.startsWith("/") ? path : `/${path}`;
  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title: `${title} · ${SITE_NAME}`,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: "pt_BR",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · ${SITE_NAME}`,
      description,
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}
