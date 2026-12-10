/* Addresses of the old WordPress site (bhojwani.co.in). The new site is one page,
   so every old address is sent permanently (301) to the home page. Add more here. */
const OLD_PAGES = [
  "/testimonials",
  "/disclaimer",
  "/gallery",
  "/completed",
  "/projects",
  "/upcoming",
  "/terms-conditions",
  "/privacy-policy",
  "/about-us",
  "/contact-us",
  "/bandra-west",
  "/lower-parel",
  "/compliance-report",
  "/juhu-west",
];
/* whole old WordPress folders: categories, authors and uploaded files (old PDFs) */
const OLD_FOLDERS = ["/category/:path*", "/author/:path*", "/wp-content/:path*"];

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  experimental: {
    serverActions: { bodySizeLimit: "25mb" },
  },
  async redirects() {
    return [...OLD_PAGES, ...OLD_FOLDERS].map((source) => ({
      source,
      destination: "/",
      statusCode: 301,
    }));
  },
};

export default nextConfig;
