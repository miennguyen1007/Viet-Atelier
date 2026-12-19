export type Locale = "en" | "vi";

/** Pages whose English address is not just the Vietnamese one under /en. */
const englishPaths: Record<string, string> = { "/chinh-sach": "/policies" };

/** Vietnamese lives at the root, English under /en. Paths are always given in their Vietnamese form. */
export function localHref(locale: Locale, path: string): string {
  if (locale === "vi") return path;
  const [, page = "", rest = ""] = path.match(/^([^?#]*)(.*)$/) ?? [];
  const english = englishPaths[page] ?? page;
  return `/en${english === "/" ? "" : english}${rest}`;
}

/** The same address without its language prefix, in its Vietnamese form. */
export function withoutLocale(path: string): string {
  if (!/^\/en(?=\/|$)/.test(path)) return path || "/";
  const english = path.replace(/^\/en/, "") || "/";
  return Object.keys(englishPaths).find((page) => englishPaths[page] === english) ?? english;
}
