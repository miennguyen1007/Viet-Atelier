import { productMetadata, productParams, ProductView } from "@/views/product";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = productParams;

export async function generateMetadata({ params }: Props) {
  return productMetadata((await params).slug, "en");
}

export default async function ProductPage({ params }: Props) {
  return <ProductView locale="en" slug={(await params).slug} />;
}
