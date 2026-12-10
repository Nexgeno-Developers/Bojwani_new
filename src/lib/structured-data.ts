import type { Settings } from "./cms-schema";
import { siteUrl } from "./site-url";

/**
 * schema.org data for search engines, built from the admin settings.
 * Returned as a JSON string that is safe to put inside a <script type="application/ld+json">.
 */
export function structuredData(s: Settings, origin?: string): string {
  const base = origin || siteUrl(s);
  const abs = (u: string) => (!u ? undefined : /^https?:\/\//i.test(u) ? u : base + (u.startsWith("/") ? u : "/" + u));

  // "Samir Complex, 1st Floor / St Andrew’s Road, Bandra West / Mumbai 400050"
  const rows = (s.office_address || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  const last = rows[rows.length - 1] || "";
  const postal = last.match(/\b\d{6}\b/)?.[0];
  const locality = postal ? last.replace(postal, "").replace(/[,\s]+$/, "").trim() : "";
  const street = (postal ? rows.slice(0, -1) : rows).join(", ");
  const images = [s.share_image, s.landing_image, s.home_image].map(abs).filter(Boolean);

  const graph = [
    {
      "@type": "WebSite",
      "@id": `${base}/#website`,
      url: `${base}/`,
      name: s.site_title,
      inLanguage: "en-IN",
    },
    {
      "@type": "Organization",
      "@id": `${base}/#organization`,
      name: s.site_title,
      description: s.meta_description,
      url: `${base}/`,
      logo: abs(s.site_logo) || undefined,
      ...(images.length ? { image: images } : {}),
      ...(s.office_email ? { email: s.office_email } : {}),
      address: {
        "@type": "PostalAddress",
        ...(street ? { streetAddress: street } : {}),
        ...(locality ? { addressLocality: locality } : {}),
        ...(postal ? { postalCode: postal } : {}),
        addressCountry: "IN",
      },
    },
  ];

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
