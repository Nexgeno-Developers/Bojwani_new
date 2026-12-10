import { headers } from "next/headers";
import type { Settings } from "./cms-schema";

const FALLBACK = "https://bhojwani.co.in";

/** The site address from settings (General & SEO → Website address), without a trailing slash. */
export function siteUrl(s: Settings): string {
  try {
    return new URL(s.site_url || FALLBACK).origin;
  } catch {
    return FALLBACK;
  }
}

/**
 * The address this request was really made to (e.g. https://bojwani.webtesting.pw), so
 * share images, the sitemap and robots.txt always point at the domain the site is served
 * from, even when the "Website address" setting is out of date. Falls back to the setting.
 */
export async function requestOrigin(s: Settings): Promise<string> {
  try {
    const h = await headers();
    const host = (h.get("x-forwarded-host") || h.get("host") || "").split(",")[0].trim();
    if (!host) return siteUrl(s);
    const local = /^(localhost|127\.|\[::1\])/.test(host);
    const proto = (h.get("x-forwarded-proto") || "").split(",")[0].trim() || (local ? "http" : "https");
    return new URL(`${proto}://${host}`).origin;
  } catch {
    return siteUrl(s);
  }
}
