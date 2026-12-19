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
      alternateName: company.mapsName,
      url: address("/"),
      logo: address("/brand/viet-atelier-logo.png"),
      image: [address("/images/share/home.jpg"), address("/brand/viet-atelier-logo.png")],
      slogan: locale === "vi" ? "Cho những ngày muốn trở về." : "For the days you long to come home.",
      email: company.email,
      telephone: company.phoneInternational,
      address: { "@type": "PostalAddress", streetAddress: "Huỳnh Tấn Phát, Nhà Bè", addressLocality: locale === "vi" ? "TP. Hồ Chí Minh" : "Ho Chi Minh City", postalCode: "70000", addressCountry: "VN" },
      location: { "@type": "Place", address: { "@type": "PostalAddress", streetAddress: "Huỳnh Tấn Phát, Nhà Bè", addressLocality: locale === "vi" ? "TP. Hồ Chí Minh" : "Ho Chi Minh City", postalCode: "70000", addressCountry: "VN" }, geo: { "@type": "GeoCoordinates", ...company.geo }, hasMap: company.maps },
      areaServed: { "@type": "Country", name: "Vietnam" },
      sameAs: [company.facebook, company.instagram, company.tiktok, company.maps],
    },
    { "@type": "WebSite", name: company.name, url: address(localHref(locale, "/")), inLanguage: locale, publisher: organization() },
  ],
});

const breadcrumbs = (locale: Locale, steps: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: steps.map(([name, path], index) => ({ "@type": "ListItem", position: index + 1, name, item: address(localHref(locale, path)) })),
});

const homeStep = (locale: Locale): [string, string] => [locale === "vi" ? "Trang chủ" : "Home", "/"];

/** Every piece is made after the order; made-to-order pieces cannot be returned. */
function offersFor(product: Product, url: string) {
  const prices = product.variants.map((variant) => variant.price);
  const shared = {
    priceCurrency: "VND",
    availability: "https://schema.org/MadeToOrder",
    url,
    seller: organization(),
    hasMerchantReturnPolicy: { "@type": "MerchantReturnPolicy", applicableCountry: "VN", returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted" },
  };
  const low = Math.min(...prices), high = Math.max(...prices);
  return low === high
    ? { "@type": "Offer", price: low, ...shared }
    : { "@type": "AggregateOffer", lowPrice: low, highPrice: high, offerCount: new Set(prices).size, ...shared };
}

export const productData = (product: Product, locale: Locale) => {
  const url = address(localHref(locale, `/products/${product.slug}`));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        url,
        name: `${categoryTitles[product.category][locale]} ${product.name[locale]}`,
        description: `${product.description[locale]} ${product.story[locale]}`,
        category: categoryTitles[product.category][locale],
        image: product.media.filter((item) => item.kind === "artwork").map((item) => address(item.src)),
        brand: { "@type": "Brand", name: company.name },
        manufacturer: organization(),
        material: product.material[locale],
        color: product.options.find((group) => group.id === "color")?.values.map((value) => value.label[locale]).join(", "),
        size: [...new Set(product.variants.map(({ size }) => `${size.width} × ${size.height} × ${size.depth} mm`))],
        additionalProperty: [
          { "@type": "PropertyValue", name: locale === "vi" ? "Khung" : "Frame", value: [...new Set(product.variants.map((variant) => (variant.frame ?? product.frame)[locale]))].join(" · ") },
          { "@type": "PropertyValue", name: locale === "vi" ? "Bảo hành" : "Warranty", value: product.warranty[locale] },
        ],
        offers: offersFor(product, url),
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
