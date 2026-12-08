import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/Toast";
import SiteHeader from "@/app/_components/SiteHeader";
import AppSidebar from "@/app/_components/AppSidebar";
import MobileBottomNav from "@/app/_components/MobileBottomNav";
import { ShellProvider } from "@/components/ShellContext";
import { ThemeProvider, ThemeScript } from "@/components/ThemeContext";
import { cookies } from "next/headers";

import {
  SITE_DEFAULT_TITLE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/app/_components/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_DEFAULT_TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "React",
    "Next.js",
    "Tailwind CSS v4",
    "Design System",
    "Componentes React",
    "Radix UI",
    "TypeScript",
    "Lopes UI",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: SITE_NAME,
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const sidebarCollapsed = cookieStore.get("shell_sidebar_collapsed")?.value === "true";

  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-dvh w-full flex flex-col bg-background text-foreground antialiased [scroll-padding-bottom:calc(4.5rem+env(safe-area-inset-bottom,0px))] md:[scroll-padding-bottom:0px]">
        <ThemeProvider>
          <Toaster position="top-right" maxToasts={6} />
          <ShellProvider defaultCollapsed={sidebarCollapsed} defaultHasSidebar>
            <SiteHeader />
            <div className="flex flex-1 min-h-0 min-w-0">
              <AppSidebar />
              <div className="flex-1 min-w-0">
                {children}
              </div>
            </div>
            <MobileBottomNav />
          </ShellProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
