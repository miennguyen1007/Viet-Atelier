"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { useLanguage } from "@/components/LanguageProvider";
import { getFaq } from "@/lib/faq";
import { localHref } from "@/lib/locale";
import { activeCategories, categoryLabels, products, type ProductCategory } from "@/lib/products";

type CategoryFilter = "all" | ProductCategory;

export function ProductCatalog() {
  const { locale } = useLanguage();
  const [category, setCategory] = useState<CategoryFilter>("all");
  const isVietnamese = locale === "vi";

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("category");
    const initialCategory = activeCategories.find((value) => value === requested);
    if (initialCategory) setCategory(initialCategory);
  }, []);

  const visibleProducts = products.filter((product) => category === "all" || product.category === category);

  const filters: { value: CategoryFilter; label: string }[] = [
    { value: "all", label: isVietnamese ? "Tất cả" : "All pieces" },
    ...activeCategories.map((value) => ({ value, label: categoryLabels[value][locale] })),
  ];

  return (
    <div className="catalog-page">
      <section className="catalog-heading">
        <h1>{isVietnamese ? "Tranh gỗ nổi khối treo tường" : "Products"}</h1>
        <p className="block-text">{isVietnamese
          ? "Tranh 3D treo tường nổi khối, mỗi tác phẩm kể một câu chuyện riêng."
          : "Sculptural 3D wall art, each piece with a story of its own."}</p>
      </section>
      <section className="catalog-content collection-layout" aria-label={isVietnamese ? "Danh mục sản phẩm" : "Product catalogue"}>
        {activeCategories.length > 1 && <div className="filter-list" aria-label={isVietnamese ? "Lọc theo danh mục" : "Filter by category"}>
          {filters.map((filter) => <button aria-pressed={category === filter.value} className={category === filter.value ? "filter-button is-active" : "filter-button"} key={filter.value} onClick={() => setCategory(filter.value)} type="button">{filter.label}</button>)}
        </div>}
        <div className="product-grid catalog-grid">{visibleProducts.map((product) => <ProductCard key={product.slug} locale={locale} product={product} />)}</div>
      </section>
      <section className="faq-section">
        <h2 className="block-title">{isVietnamese ? "Câu hỏi thường gặp" : "Common questions"}</h2>
        <div>
          {getFaq(locale).map(({ question, answer }) => <details key={question}><summary><h3>{question}</h3></summary><p>{answer}</p></details>)}
        </div>
      </section>
      <section className="catalog-enquiry">
        <h2 className="block-title">{isVietnamese ? "Tìm tác phẩm cho ngôi nhà của bạn?" : "Looking for a piece for your home?"}</h2>
        <p className="block-text">{isVietnamese ? "Hãy kể cho chúng tôi về căn phòng bạn muốn treo tranh." : "Tell us about the room you have in mind."}</p>
        <Link className="text-link catalog-policy" href={localHref(locale, "/chinh-sach")}>{isVietnamese ? "Xem chính sách đặt hàng, giao hàng, bảo hành" : "See our ordering, delivery and warranty policy"} <span aria-hidden="true">→</span></Link>
        <a className="button button-dark" href={localHref(locale, "/#contact")}>{isVietnamese ? "Gửi lời nhắn" : "Send message"} <span aria-hidden="true">↗</span></a>
      </section>
    </div>
  );
}
