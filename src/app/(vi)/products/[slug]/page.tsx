import { productMetadata, productParams, ProductView } from "@/views/product";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = productParams;

export async function generateMetadata({ params }: Props) {
  return productMetadata((await params).slug, "vi");
}

export default async function ProductPage({ params }: Props) {
  return <ProductView locale="vi" slug={(await params).slug} />;
}
