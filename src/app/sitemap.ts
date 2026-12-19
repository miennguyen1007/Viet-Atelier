import type { MetadataRoute } from "next";
import { localHref } from "@/lib/locale";
import { siteUrl } from "@/lib/metadata";
import { getAllPosts, isTranslated } from "@/lib/news";
import { isLive } from "@/lib/news-types";
import { products } from "@/lib/products";

// News appears without a rebuild, so the list is made on request.
export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts().filter(isLive);
  const address = (locale: "vi" | "en", path: string) => `${siteUrl()}${localHref(locale, path)}`;
  const entry = (path: string, translated = true, lastModified?: string): MetadataRoute.Sitemap =>
    (translated ? (["vi", "en"] as const) : (["vi"] as const)).map((locale) => ({
      url: address(locale, path),
      lastModified,
      alternates: translated ? { languages: { vi: address("vi", path), en: address("en", path), "x-default": address("vi", path) } } : undefined,
    }));

  return [
    ...["/", "/about", "/products", "/chinh-sach", ...products.map(({ slug }) => `/products/${slug}`)].flatMap((path) => entry(path)),
    ...(posts.length > 0 ? entry("/news") : []),
    ...posts.flatMap((post) => entry(`/news/${post.slug}`, isTranslated(post), post.updatedAt)),
  ];
}
