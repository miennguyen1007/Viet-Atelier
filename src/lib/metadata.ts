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
    vi: ["Tranh 3D, tranh gỗ nổi khối treo tường mang tinh thần Việt — VIET ATELIER", "Tranh 3D, tranh treo tường khối nổi bằng gỗ, làm tay, mang tinh thần Việt cho tổ ấm là nơi bạn muốn trở về. Ướm thử miễn phí, giao hàng toàn quốc."],
    en: ["3D wall art and wood wall sculptures from Vietnam — VIET ATELIER", "Sculptural 3D wall art and home decor from Vietnam, with pieces in natural wood. Made for modern living, for a home you long to come back to."],
  },
  about: {
    path: "/about",
    vi: ["Về chúng tôi — VIET ATELIER", "VIET ATELIER chế tác các sản phẩm trang trí mang tinh thần Việt, kết hợp giữa thủ công và công nghệ, kỹ thuật và mỹ thuật."],
    en: ["About us — VIET ATELIER", "VIET ATELIER crafts decorative objects with a Vietnamese spirit, bringing together handcraft and technology, technique and art."],
  },
  products: {
    path: "/products",
    vi: ["Tranh gỗ treo tường cho phòng khách, phòng ngủ — VIET ATELIER", "Tranh trang trí 3D nổi khối, có tranh gỗ tự nhiên, cho phòng khách, phòng ngủ, phòng làm việc. Mỗi tác phẩm kể một câu chuyện riêng. Giao hàng toàn quốc."],
    en: ["Wooden and sculptural 3D wall art for your home — VIET ATELIER", "Textured 3D wall art and wall sculptures for the living room, bedroom and workspace, some in natural wood. Each piece has a story of its own."],
  },
  policies: {
    path: "/chinh-sach",
    vi: ["Chính sách đặt hàng, giao hàng và bảo hành — VIET ATELIER", "Ướm thử miễn phí, đặt hàng và thời gian làm, đặt cọc, giao hàng toàn quốc, bảo hành 12 tháng cho tranh gỗ nổi khối VIET ATELIER."],
    en: ["Ordering, delivery and warranty policy — VIET ATELIER", "Free mock-ups, ordering and production time, deposits, delivery across Vietnam and a 12-month warranty for VIET ATELIER wall art."],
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
