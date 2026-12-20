import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { PageShell } from "@/components/layout/layout-primitives";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { PwaManager } from "@/components/pwa-manager";
import { ToastContainer } from "@/components/toast";
import { KeyboardShortcutsDialog } from "@/components/keyboard-shortcuts-dialog";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import { SiteAnalytics } from "@/components/site-analytics";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#212529",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  applicationName: SITE_NAME,
  description: SITE_DESCRIPTION,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: SITE_NAME,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: SITE_TITLE,
    siteName: SITE_NAME,
    url: SITE_URL,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" data-site-theme="system" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
              var root=document.documentElement;
              try{
                var theme=localStorage.getItem("webtools_theme");
                if(theme==="light"||theme==="dark"||theme==="system")root.dataset.siteTheme=theme;
                var size=localStorage.getItem("webtools_text_size");
                if(size)root.dataset.textSize=size;
              }catch(e){}
              if(window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone)root.dataset.standalone="true";
            })();`,
          }}
        />
      </head>
      <body className="site-theme antialiased">
        <PageShell skipToContent header={<SiteHeader />} footer={<SiteFooter />}>
          {children}
        </PageShell>
        <div className="site-theme">
          <div className="pointer-events-none fixed inset-x-0 bottom-[max(var(--mds-space-4),env(safe-area-inset-bottom,0px))] z-[var(--mds-z-notification)] mx-auto grid max-h-[60dvh] max-w-mds-dialog gap-mds-2 overflow-y-auto px-mds-4 py-mds-1 [&:has(:focus-visible)]:pointer-events-auto">
            <PwaManager />
            <ToastContainer embedded />
          </div>
          <KeyboardShortcutsDialog />
        </div>
        <SiteAnalytics />
      </body>
    </html>
  );
}
