import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ProductDetail } from "@/components/ProductDetail";
import type { Locale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";
import { getProduct, products } from "@/lib/products";
import { productData } from "@/lib/structured-data";

export const productParams = () => products.map(({ slug }) => ({ slug }));

export function productMetadata(slug: string, locale: Locale): Metadata {
  const product = getProduct(slug);
  if (!product) return {};
  const name = product.name[locale];
  const sizes = [...new Set(product.variants.map(({ size }) => `${size.width / 10} × ${size.height / 10}`))].join(" / ");
  const inches = [...new Set(product.variants.map(({ size }) => `${Math.round(size.width / 25.4)} × ${Math.round(size.height / 25.4)}`))].join(" / ");
  return pageMetadata({
    locale,
    title: locale === "vi" ? `Tranh gỗ nổi khối ${name} ${sizes} cm — VIET ATELIER` : `${name} ${sizes} cm, 3D wall art — VIET ATELIER`,
    description: locale === "vi"
      ? `${product.description.vi} Tranh gỗ nổi khối treo tường ${sizes} cm, bảo hành ${product.warranty.vi}, giao hàng toàn quốc.`
      : `${product.description.en} Sculptural 3D wall art from Vietnam, ${sizes} cm (${inches} in). ${product.material.en}.`,
    path: `/products/${product.slug}`,
    image: `/images/share/${product.slug}.jpg`,
  });
}

export function ProductView({ slug, locale }: { slug: string; locale: Locale }) {
  const product = getProduct(slug);
  if (!product) notFound();
  return <><JsonLd data={productData(product, locale)} /><ProductDetail key={product.slug} product={product} /></>;
}
