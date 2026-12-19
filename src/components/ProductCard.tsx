import Image from "next/image";
import Link from "next/link";
import { localHref } from "@/lib/locale";
import { activeCategories, categoryLabels, categoryTitles, sceneAlt, sceneOf, type Product } from "@/lib/products";
import type { Locale } from "@/components/LanguageProvider";
import { Swatch } from "@/components/Swatch";

type ProductCardProps = { product: Product; locale: Locale };

const sizes = "(max-width: 800px) 66vw, (max-width: 1100px) 31vw, 22vw";

export function ProductCard({ product, locale }: ProductCardProps) {
  const colors = product.options.find((group) => group.id === "color")?.values ?? [];
  const href = localHref(locale, `/products/${product.slug}`);
  const hoverScene = sceneOf(product.cardHoverImage);
  const dimensions = [...new Set(product.variants.map(({ size }) => `${size.width} × ${size.height}`))];

  return (
    <article className="product-card" data-testid="product-card">
      <Link className="product-image" href={href}>
        <Image alt={`${categoryTitles[product.category][locale]} ${product.name[locale]}`} fill sizes={sizes} src={product.cardImage} />
        <Image alt={hoverScene ? sceneAlt(product, hoverScene.room, hoverScene.night, locale) : ""} className="product-image-hover" fill sizes={sizes} src={product.cardHoverImage} />
        <span className="product-view">{locale === "vi" ? "Xem tác phẩm" : "View piece"} <span aria-hidden="true">↗</span></span>
      </Link>
      <div className="product-card-copy">
        {activeCategories.length > 1 && <span className="product-category">{categoryLabels[product.category][locale]}</span>}
        <Link href={href}><h3>{product.name[locale]}</h3></Link>
        <p className="product-card-line">{product.description[locale]}</p>
        <ul className="product-card-facts">
          <li>{dimensions.join(" / ")} mm</li>
          {colors.length === 1 ? (
            <li><Swatch colors={colors[0].swatch} /> {colors[0].label[locale]}</li>
          ) : colors.length > 1 ? (
            // Several colours stay on one line: swatches and a count, the names for screen readers and on hover.
            <li className="card-colors" title={colors.map((color) => color.label[locale]).join(", ")}>
              {colors.map((color) => <Swatch colors={color.swatch} key={color.id} />)}
              <span aria-hidden="true"> {colors.length} {locale === "vi" ? "màu" : "colours"}</span>
              <span className="visually-hidden">{colors.map((color) => color.label[locale]).join(", ")}</span>
            </li>
          ) : null}
        </ul>
      </div>
    </article>
  );
}
