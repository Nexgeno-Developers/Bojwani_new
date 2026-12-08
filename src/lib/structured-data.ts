import type { Settings } from "./cms-schema";
import { siteUrl } from "./site-url";

const strip = (html: string) =>
  html.replace(/<br\s*\/?>/gi, ", ").replace(/<[^>]*>/g, "").replace(/\s*,\s*(,\s*)+/g, ", ").replace(/\s+/g, " ").trim();

/**
 * schema.org data for search engines (Google rich results / maps), built from the admin settings.
 * Returned as a JSON string that is safe to put inside a <script type="application/ld+json">.
 */
export function structuredData(s: Settings): string {
  const base = siteUrl(s);
  const abs = (u: string) => (!u ? undefined : /^https?:\/\//i.test(u) ? u : base + (u.startsWith("/") ? u : "/" + u));

  // "The Grand, Shankar Rao Naram Path, Lower Parel West, Mumbai 400013, Maharashtra"
  const parts = strip(s.location_address || "").split(/\s*,\s*/).filter(Boolean);
  const name = s.hero_title ? s.hero_title.replace(/\b\w+/g, (w) => w[0] + w.slice(1).toLowerCase()) : "The Grand";
  const body = parts[0] && parts[0].toLowerCase() === name.toLowerCase() ? parts.slice(1) : parts;
  const cityIdx = body.findIndex((p) => /\b\d{6}\b/.test(p));
  const postal = cityIdx >= 0 ? body[cityIdx].match(/\b\d{6}\b/)![0] : undefined;
  const locality = cityIdx >= 0 ? body[cityIdx].replace(/\b\d{6}\b/, "").trim() || undefined : undefined;
  const street = cityIdx > 0 ? body.slice(0, cityIdx).join(", ") : body.slice(0, -1).join(", ") || undefined;
  const region = cityIdx >= 0 ? body[cityIdx + 1] : undefined;

  const geoMatch = (s.location_embed_url || "").match(/[?&]q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  const images = [s.hero_image, s.share_image, s.experience_image, s.amenities_image].map(abs).filter(Boolean);

  const graph = [
    {
      "@type": "WebSite",
      "@id": `${base}/#website`,
      url: `${base}/`,
      name,
      alternateName: s.site_title,
      inLanguage: "en-IN",
    },
    {
      "@type": "ApartmentComplex",
      "@id": `${base}/#residence`,
      name,
      description: s.meta_description,
      url: `${base}/`,
      ...(images.length ? { image: images } : {}),
      address: {
        "@type": "PostalAddress",
        ...(street ? { streetAddress: street } : {}),
        ...(locality ? { addressLocality: locality } : {}),
        ...(region ? { addressRegion: region } : {}),
        ...(postal ? { postalCode: postal } : {}),
        addressCountry: "IN",
      },
      ...(geoMatch ? { geo: { "@type": "GeoCoordinates", latitude: +geoMatch[1], longitude: +geoMatch[2] } } : {}),
      ...(s.location_map_url ? { hasMap: s.location_map_url } : {}),
      ...(s.rera_number ? { identifier: s.rera_number } : {}),
    },
  ];

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\u003c");
}
