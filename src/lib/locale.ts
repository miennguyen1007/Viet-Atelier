export type Locale = "en" | "vi";

/** Vietnamese lives at the root, English under /en. */
export function localHref(locale: Locale, path: string): string {
  if (locale === "vi") return path;
  return `/en${/^\/($|[#?])/.test(path) ? path.slice(1) : path}`;
}

/** The same address without its language prefix. */
export function withoutLocale(path: string): string {
  return path.replace(/^\/en(?=\/|$)/, "") || "/";
}
