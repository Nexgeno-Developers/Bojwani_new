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
  const shareImage = raster(s.share_image) || raster(s.favicon) || raster(s.hero_image);
  const shareTitle = s.share_title || s.site_title;
  return {
    metadataBase: base,
    title: s.site_title,
    description: s.meta_description,
    alternates: { canonical: "/" },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: s.logo_text || s.site_title,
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
    appleWebApp: { capable: true, title: s.logo_text, statusBarStyle: "black" },
    formatDetection: { telephone: false },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const s = await getSettings();
  return { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: s.theme_color };
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;1,9..144,300;1,9..144,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: 'try{history.scrollRestoration="manual";}catch(_){}window.scrollTo(0,0);',
          }}
        />
      </head>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
