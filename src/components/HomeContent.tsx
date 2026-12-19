"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { ContactLinks } from "@/components/ContactLinks";
import { HeroScene } from "@/components/HeroScene";
import { ProductCard } from "@/components/ProductCard";
import { QuotationForm } from "@/components/QuotationForm";
import { ScreenScroll } from "@/components/ScreenScroll";
import { company } from "@/lib/company";
import { localHref } from "@/lib/locale";
import { products } from "@/lib/products";

export function HomeContent() {
  const { locale } = useLanguage();
  const isVietnamese = locale === "vi";

  return (
    <>
      <ScreenScroll />
      <div className="screen first-screen">
        <section className="hero" id="home">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-line" /> {isVietnamese ? "ĐỒ TRANG TRÍ MANG TINH THẦN VIỆT" : "DECORATIVE OBJECTS, A VIETNAMESE SPIRIT"}</span>
            <h1>{isVietnamese ? <>Cho những ngày<br /><em>muốn trở về.</em></> : <>For the days<br /><em>you long to come home.</em></>}</h1>
            <p>{isVietnamese
              ? "VIET ATELIER chuyển cảm hứng từ thiên nhiên, văn hóa và con người Việt Nam thành đồ trang trí cho không gian sống hiện đại."
              : "Decorative objects shaped by Vietnamese nature, culture and people, made for modern living."}</p>
            <div className="hero-actions">
              <Link className="button button-dark" href={localHref(locale, "/products")}>{isVietnamese ? "Khám phá sản phẩm" : "Explore products"} <span aria-hidden="true">↗</span></Link>
              <a className="text-link" href="#contact">{isVietnamese ? "Trao đổi cùng chúng tôi" : "Start a conversation"} <span aria-hidden="true">→</span></a>
            </div>
          </div>
          <HeroScene locale={locale} />
        </section>
      </div>

      <section className="screen section collection-layout" id="featured">
        <div className="collection-intro">
          <div><span className="eyebrow">{isVietnamese ? "TRANH 3D TREO TƯỜNG NỔI KHỐI" : "SCULPTURAL 3D WALL ART"}</span><h2 className="block-title">{isVietnamese ? "Bộ sưu tập" : "The collection"}</h2></div>
          <Link className="text-link" href={localHref(locale, "/products")}>{isVietnamese ? "Xem tất cả sản phẩm" : "View all products"} <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="product-grid">
          {products.slice(0, 3).map((product) => <ProductCard key={product.slug} locale={locale} product={product} />)}
        </div>
      </section>

      <section className="screen editorial-section" id="projects">
        <div className="editorial-image">
          <Image alt={isVietnamese ? "Tranh 3D treo tường nổi khối Mảnh ghép trong phòng khách — phối cảnh minh hoạ" : "Mảnh ghép sculptural wall art in a living room — illustrative setting"} fill sizes="(max-width: 800px) 100vw, 50vw" src="/images/products/manh-ghep/living-day.webp" />
          <span className="image-reference-tag">{isVietnamese ? "Phối cảnh minh hoạ" : "Illustrative setting"}</span>
        </div>
        <div className="editorial-copy">
          <h2 className="block-title">{isVietnamese ? "Ngôi nhà kể chuyện của bạn" : "A home that tells your story"}</h2>
          <p className="block-text">{isVietnamese
            ? "“Tôi không tìm một món đồ đẹp. Tôi tìm những món đồ giúp ngôi nhà kể đúng câu chuyện của mình.”"
            : "“I’m not looking for a beautiful object. I’m looking for objects that tell my home’s story.”"}</p>
          <a className="text-link" href={localHref(locale, "/products")}>{isVietnamese ? "Tìm món đồ đồng điệu" : "Find your piece"} <span aria-hidden="true">→</span></a>
        </div>
      </section>

      <section className="screen contact-section" id="contact">
        <div className="contact-intro">
          <h2 className="block-title">{isVietnamese ? "Bắt đầu cuộc trò chuyện" : "Start a conversation"}</h2>
          <p className="block-text">{isVietnamese ? "Ngôi nhà của bạn đang muốn kể câu chuyện gì? Hãy chia sẻ đôi điều cùng VIET\u00a0ATELIER." : "What story would your home like to tell? Share a little of it with VIET\u00a0ATELIER."}</p>
          <ContactLinks locale={locale} />
          <p className="contact-address">{isVietnamese ? "Địa chỉ" : "Address"}<br /><a className="text-link" href={company.maps} rel="noopener noreferrer" target="_blank">{company.address[locale]} <span aria-hidden="true">↗</span><span className="visually-hidden">{isVietnamese ? " (mở Google Maps)" : " (opens Google Maps)"}</span></a></p>
        </div>
        <QuotationForm />
      </section>
    </>
  );
}
