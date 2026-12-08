import type { Settings } from "./cms-schema";

const FALLBACK = "https://bhojwani.co.in";

/** The live site address from settings (General & SEO → Website address), without a trailing slash. */
export function siteUrl(s: Settings): string {
  try {
    return new URL(s.site_url || FALLBACK).origin;
  } catch {
    return FALLBACK;
  }
}
