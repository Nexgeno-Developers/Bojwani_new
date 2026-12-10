import type { Metadata, Viewport } from "next";
import crypto from "node:crypto";
import { getSettings } from "@/lib/content";
import { requestOrigin } from "@/lib/site-url";
import "./site.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  // Share links must point at the address the site is really served from, so the
  // preview image is fetched from this server (a stale "Website address" gave 404s).
  let base: URL | undefined;
  try {
    base = new URL(await requestOrigin(s));
  } catch {
    base = undefined;
  }
  // Link previews (WhatsApp, LinkedIn, Facebook, X) show og:image, not the favicon.
  // /share-image sends the admin's "Share image" (else the favicon), enlarged onto a white
  // square when it is too small or an SVG / ICO. ?v= changes with the image, so apps fetch it afresh.
  const chosen = s.share_image || s.favicon || "/uploads/bhojwani-share.png";
  const shareImage = `/share-image?v=${crypto.createHash("sha1").update(chosen).digest("hex").slice(0, 8)}`;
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
      card: "summary",
      title: shareTitle,
      description: s.meta_description,
      ...(shareImage ? { images: [shareImage] } : {}),
    },
    ...(s.favicon ? { icons: { icon: s.favicon, shortcut: s.favicon, apple: s.favicon } } : {}),
    appleWebApp: { capable: true, title: s.site_title, statusBarStyle: "default" },
    formatDetection: { telephone: false },
    // Google Search Console ownership check
    verification: { google: "X_vjL81fFOJvr8HFtIyIAZrHE37Dl0YBDgrCtDfG-C4" },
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
        {/* Google Tag Manager (GTM-T25XDPJ9) */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});",
          }}
        />
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-T25XDPJ9" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Jost:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        {/* Google Tag Manager for visitors without JavaScript */}
        <noscript>
          <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-T25XDPJ9" height="0" width="0" style={{ display: "none", visibility: "hidden" }} />
        </noscript>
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
