import type { Metadata, Viewport } from "next";
import { getSettings } from "@/lib/content";
import "./site.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  let base: URL | undefined;
  try {
    base = s.site_url ? new URL(s.site_url) : undefined;
  } catch {
    base = undefined;
  }
  // Link previews (WhatsApp, LinkedIn, Facebook, X) show og:image, not the favicon.
  // Those apps cannot show SVG or ICO files, so such a favicon is skipped.
  const raster = (u: string) => (u && !/\.(svg|ico)(\?|$)/i.test(u) ? u : "");
  const shareImage = raster(s.share_image) || raster(s.landing_image) || raster(s.favicon);
  const shareTitle = s.share_title || s.site_title;
  return {
    metadataBase: base,
    title: s.site_title,
    description: s.meta_description,
    alternates: { canonical: "/" },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: s.site_title,
      title: shareTitle,
      description: s.meta_description,
      url: base ? base.href : undefined,
      locale: "en_IN",
      ...(shareImage ? { images: [{ url: shareImage, alt: shareTitle }] } : {}),
    },
    twitter: {
      card: s.share_image ? "summary_large_image" : "summary",
      title: shareTitle,
      description: s.meta_description,
      ...(shareImage ? { images: [shareImage] } : {}),
    },
    ...(s.favicon ? { icons: { icon: s.favicon, shortcut: s.favicon, apple: s.favicon } } : {}),
    appleWebApp: { capable: true, title: s.site_title, statusBarStyle: "default" },
    formatDetection: { telephone: false },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const s = await getSettings();
  return { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: s.theme_color };
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Jost:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        {/* Tablets show the phone layout scaled up: --z = width / 430 upright, min(width / 430, height / 600) sideways (see site.css) */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){function z(){var w=innerWidth,h=innerHeight,v=w>=h?Math.min(w/430,h/600):w/430;document.documentElement.style.setProperty("--z",String(Math.min(2.6,Math.max(1,v))))}z();addEventListener("resize",z)})();',
          }}
        />
        {children}
      </body>
    </html>
  );
}
