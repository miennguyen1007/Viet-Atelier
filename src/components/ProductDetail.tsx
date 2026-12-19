"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { ProductCard } from "@/components/ProductCard";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductOptions } from "@/components/ProductOptions";
import { localHref } from "@/lib/locale";
import { categoryTitles, formatPrice, formatSize, getVariant, products, statusLabels, type Product } from "@/lib/products";

export function ProductDetail({ product }: { product: Product }) {
  const { locale } = useLanguage();
  const [variantId, setVariantId] = useState("");
  const [storyOpen, setStoryOpen] = useState(false);

  const isVietnamese = locale === "vi";
  const variant = getVariant(product, variantId) ?? product.variants[0];
  const relatedProducts = products.filter((item) => item.category === product.category && item.slug !== product.slug).slice(0, 3);
  const specs = [
    [isVietnamese ? "Rộng × cao × dày" : "Width × height × depth", formatSize(variant.size)],
    [isVietnamese ? "Chất liệu" : "Material", product.material[locale]],
    [isVietnamese ? "Khung" : "Frame", (variant.frame ?? product.frame)[locale]],
    [isVietnamese ? "Thời gian thực hiện" : "Production time", variant.leadTime[locale]],
    [isVietnamese ? "Giao hàng" : "Delivery", isVietnamese ? "Toàn quốc" : "Anywhere in Vietnam"],
    [isVietnamese ? "Bảo hành" : "Warranty", product.warranty[locale]],
  ];

  return (
    <div className="detail-page">
      <div className="detail-breadcrumb"><Link href={localHref(locale, "/")}>{isVietnamese ? "Trang chủ" : "Home"}</Link><span>/</span><Link href={localHref(locale, "/products")}>{isVietnamese ? "Sản phẩm" : "Products"}</Link><span>/</span><span>{product.name[locale]}</span></div>
      <section className="detail-layout">
        <ProductGallery key={product.slug} locale={locale} product={product} variant={variant} />
        <div className="detail-copy">
          <h1><span className="eyebrow">{categoryTitles[product.category][locale]}</span> {product.name[locale]}</h1>
          <p className="detail-price">{formatPrice(variant.price, locale)}<small>{isVietnamese ? "Đặt trực tiếp để nhận thêm ưu đãi" : "Order directly for an extra offer"}</small></p>
          <p className="detail-story">{product.story[locale]}</p>
          <p className="detail-story" hidden={!storyOpen} id="story-more">{product.storyMore[locale]}</p>
          <button aria-controls="story-more" aria-expanded={storyOpen} className="text-link story-toggle" onClick={() => setStoryOpen(!storyOpen)} type="button">{storyOpen ? (isVietnamese ? "Thu gọn" : "Show less") : (isVietnamese ? "Đọc tiếp" : "Read on")}</button>
          <ProductOptions locale={locale} onChange={(next) => setVariantId(next.id)} product={product} variant={variant} />
          {variant.status !== "available" && <p className="detail-status">{statusLabels[variant.status][locale]} — {variant.leadTime[locale]}</p>}
          <a className="button button-dark detail-cta" href={localHref(locale, `/?product=${product.slug}&variant=${variant.id}#contact`)}>{isVietnamese ? "Hỏi về tác phẩm này" : "Ask about this piece"} <span aria-hidden="true">↗</span></a>
          <dl className="spec-list">
            {specs.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
          </dl>
          <Link className="text-link detail-policy" href={localHref(locale, "/chinh-sach")}>{isVietnamese ? "Xem chính sách đặt hàng, giao hàng, bảo hành" : "See our ordering, delivery and warranty policy"} <span aria-hidden="true">→</span></Link>
          <Link className="detail-back" href={localHref(locale, "/products")}>← {isVietnamese ? "Quay lại sản phẩm" : "Back to the collection"}</Link>
        </div>
      </section>

      <section className="section fit-section">
        <h2 className="block-title">{isVietnamese ? "Hợp với không gian nào" : "Where it fits"}</h2>
        <p className="block-text">{product.fitsSpace[locale]}</p>
      </section>

      {relatedProducts.length > 0 && (
        <section className="section related-section collection-layout">
          <div className="collection-intro"><h2 className="block-title">{isVietnamese ? "Các tác phẩm khác" : "Other pieces"}</h2></div>
          <div className="product-grid">{relatedProducts.map((item) => <ProductCard key={item.slug} locale={locale} product={item} />)}</div>
        </section>
      )}
    </div>
  );
}
