import type { Metadata } from "next";
import { localHref, type Locale } from "@/lib/locale";

/** The public address. Set SITE_URL when the website gets its domain. */
export function siteUrl(): string {
  const address = process.env.SITE_URL
    || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
    || "http://localhost:3000";
  return address.replace(/\/+$/, "");
}

type PageInfo = {
  locale: Locale;
  title: string;
  description: string;
  /** Address without the language prefix. */
  path: string;
  image?: string;
  /** False when the page only exists in Vietnamese. */
  translated?: boolean;
};

/** Search result text, language versions, and the picture shown when a link is shared. */
export function pageMetadata({ locale, title, description, path, image = "/images/share/home.jpg", translated = true }: PageInfo): Metadata {
  const url = localHref(translated ? locale : "vi", path);
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: translated ? { vi: path, en: localHref("en", path), "x-default": path } : undefined,
    },
    openGraph: { type: "website", siteName: "VIET ATELIER", locale: locale === "vi" ? "vi_VN" : "en_US", title, description, url, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

const pages = {
  home: {
    path: "/",
    vi: ["VIET ATELIER — Cho những ngày muốn trở về", "Tranh treo tường nổi khối và đồ trang trí mang tinh thần Việt, dành cho không gian sống hiện đại. Giao hàng toàn quốc."],
    en: ["VIET ATELIER — For the days you long to come home", "Sculptural wall art and decorative objects with a Vietnamese spirit, made for modern living."],
  },
  about: {
    path: "/about",
    vi: ["Về chúng tôi — VIET ATELIER", "VIET ATELIER chế tác các sản phẩm trang trí mang tinh thần Việt, kết hợp giữa thủ công và công nghệ, kỹ thuật và mỹ thuật."],
    en: ["About us — VIET ATELIER", "VIET ATELIER crafts decorative objects with a Vietnamese spirit, bringing together handcraft and technology, technique and art."],
  },
  products: {
    path: "/products",
    vi: ["Tranh treo tường nổi khối — VIET ATELIER", "Tranh treo tường nổi khối cho phòng khách, phòng ngủ, phòng làm việc. Mỗi tác phẩm kể một câu chuyện riêng. Giao hàng toàn quốc."],
    en: ["Sculptural wall art from Vietnam — VIET ATELIER", "Sculptural wall art for the living room, bedroom and workspace, each piece with a story of its own."],
  },
  news: {
    path: "/news",
    vi: ["Tin tức — VIET ATELIER", "Câu chuyện phía sau mỗi tác phẩm và gợi ý cho không gian sống."],
    en: ["News — VIET ATELIER", "The stories behind each piece, and ideas for the place you live."],
  },
} as const;

export function staticMetadata(page: keyof typeof pages, locale: Locale): Metadata {
  const [title, description] = pages[page][locale];
  return pageMetadata({ locale, title, description, path: pages[page].path });
}
