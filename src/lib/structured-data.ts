import { company } from "@/lib/company";
import { getFaq } from "@/lib/faq";
import { localHref, type Locale } from "@/lib/locale";
import { siteUrl } from "@/lib/metadata";
import type { NewsArticleData } from "@/lib/news-types";
import { categoryTitles, type Product } from "@/lib/products";

/** Facts for search engines and AI assistants. Only what the website itself says: no prices or reviews are claimed. */
const address = (path: string) => `${siteUrl()}${path}`;
const organization = () => ({ "@id": address("/#company") });

export const companyData = (locale: Locale) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      ...organization(),
      name: company.name,
      legalName: company.legalName,
      url: address("/"),
      logo: address("/brand/viet-atelier-logo.png"),
      slogan: locale === "vi" ? "Cho những ngày muốn trở về." : "For the days you long to come home.",
      email: company.email,
      telephone: company.phoneInternational,
      address: { "@type": "PostalAddress", streetAddress: "Huỳnh Tấn Phát, Nhà Bè", addressLocality: locale === "vi" ? "TP. Hồ Chí Minh" : "Ho Chi Minh City", addressCountry: "VN" },
      areaServed: { "@type": "Country", name: "Vietnam" },
      sameAs: [company.facebook, company.instagram],
    },
    { "@type": "WebSite", name: company.name, url: address(localHref(locale, "/")), inLanguage: locale, publisher: organization() },
  ],
});

const breadcrumbs = (locale: Locale, steps: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: steps.map(([name, path], index) => ({ "@type": "ListItem", position: index + 1, name, item: address(localHref(locale, path)) })),
});

const homeStep = (locale: Locale): [string, string] => [locale === "vi" ? "Trang chủ" : "Home", "/"];

export const productData = (product: Product, locale: Locale) => {
  const url = address(localHref(locale, `/products/${product.slug}`));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        // An artwork, not a shop listing: Google requires a price, reviews or ratings for products, and none are published.
        "@type": "VisualArtwork",
        "@id": `${url}#artwork`,
        url,
        name: `${categoryTitles[product.category][locale]} ${product.name[locale]}`,
        description: `${product.description[locale]} ${product.story[locale]}`,
        artform: categoryTitles[product.category][locale],
        artMedium: product.material[locale],
        material: product.material[locale],
        image: product.media.filter((item) => item.kind === "artwork").map((item) => address(item.src)),
        creator: organization(),
        publisher: organization(),
        inLanguage: locale,
        size: product.variants.map(({ size }) => `${size.width} × ${size.height} × ${size.depth} mm`),
        keywords: locale === "vi" ? "tranh 3D, tranh treo tường, tranh nổi khối, tranh trang trí" : "3D wall art, wall sculpture, sculptural wall art, home decor",
      },
      breadcrumbs(locale, [homeStep(locale), [locale === "vi" ? "Sản phẩm" : "Products", "/products"], [product.name[locale], `/products/${product.slug}`]]),
    ],
  };
};

export const faqData = (locale: Locale) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  inLanguage: locale,
  mainEntity: getFaq(locale).map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
});

export const articleData = (post: NewsArticleData, locale: Locale) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: post.title[locale],
  description: post.excerpt[locale],
  datePublished: post.date,
  image: post.cover ? [address(post.cover)] : undefined,
  url: address(localHref(locale, `/news/${post.slug}`)),
  inLanguage: locale,
  author: organization(),
  publisher: organization(),
});
