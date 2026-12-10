import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import crypto from "node:crypto";
import { getSettings } from "@/lib/content";
import "./site.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  // Share links must point at the address the site is really served from, so the
  // preview image is fetched from this server (a stale "Website address" gave 404s).
  let base: URL | undefined;
  const h = await headers();
  const host = (h.get("x-forwarded-host") || h.get("host") || "").split(",")[0].trim();
  const proto = (h.get("x-forwarded-proto") || "").split(",")[0].trim() || (/^(localhost|127\.|\[::1\])/.test(host) ? "http" : "https");
  try {
    base = host ? new URL(`${proto}://${host}`) : s.site_url ? new URL(s.site_url) : undefined;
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
