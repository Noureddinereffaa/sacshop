/**
 * Single source of truth for the site origin.
 * NEXT_PUBLIC_SITE_URL is inlined at build time for client bundles;
 * the fallback keeps local/dev and self-hosted deploys working.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://serviceserigraphie.com"
).replace(/\/+$/, "");
