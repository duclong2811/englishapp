/** The public address of the site, for canonical links, sitemaps and structured data. */
export const SITE_URL = "https://english.longfx.trade";

/** Clips a description to what search results show (about 160 characters), without markup. */
export function clip(text: string, max = 158) {
  const plain = text.replace(/\*\*|`|\[\[|\]\]/g, "").replace(/\s+/g, " ").trim();
  return plain.length <= max ? plain : `${plain.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

/** A JSON-LD block for structured data; "<" is escaped so content cannot close the script tag. */
export function jsonLd(data: object) {
  return { __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") };
}
