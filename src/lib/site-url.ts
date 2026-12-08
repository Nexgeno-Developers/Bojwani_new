import type { Settings } from "./cms-schema";

/** The live site address from settings (General & SEO → Website address), without a trailing slash. */
export function siteUrl(s: Settings): string {
  try {
    const u = new URL(s.site_url || "https://homesatthegrand.com");
    return u.origin;
  } catch {
    return "https://homesatthegrand.com";
  }
}
