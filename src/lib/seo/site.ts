import site from "./site.json";

/**
 * The public address of the site, for canonical links, sitemaps, robots.txt,
 * structured data and the Google sign-in callback. To move to a new domain,
 * change src/lib/seo/site.json (see docs/domain-move.md).
 */
export const SITE_URL: string = site.url;
export const SITE_HOST = new URL(SITE_URL).host;

/** Clips a description to what search results show (about 160 characters), without markup. */
export function clip(text: string, max = 158) {
  const plain = text.replace(/\*\*|`|\[\[|\]\]/g, "").replace(/\s+/g, " ").trim();
  return plain.length <= max ? plain : `${plain.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

/** A JSON-LD block for structured data; "<" is escaped so content cannot close the script tag. */
export function jsonLd(data: object) {
  return { __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") };
}

/** Tool and practice pages: reachable by links, kept out of search results. */
export const NOINDEX = { index: false, follow: true } as const;
