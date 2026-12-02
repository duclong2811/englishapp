export function safeNext(value: string | null, fallback = "/") {
  if (!value || value.length > 1500 || !value.startsWith("/") || value.startsWith("//") ||
      /[\\\u0000-\u0020\u007f]/.test(value) || /^\/(?:%2f|%5c)/i.test(value)) return fallback;
  try {
    const base = "https://internal.invalid";
    const url = new URL(value, base);
    if (url.origin !== base || url.pathname.startsWith("//")) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
