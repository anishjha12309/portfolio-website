/**
 * Canonical site URL, used for metadata, OG images, sitemap and robots.
 * Defaults to the production domain; override with NEXT_PUBLIC_SITE_URL
 * if you move to a custom domain later.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://anishjha-dev.vercel.app";
