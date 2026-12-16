import { JsonLd } from "@/components/JsonLd";
import { ProductCatalog } from "@/components/ProductCatalog";
import { staticMetadata } from "@/lib/metadata";
import { faqData } from "@/lib/structured-data";

export const metadata = staticMetadata("products", "en");

export default function ProductsPage() {
  return <><JsonLd data={faqData("en")} /><ProductCatalog /></>;
}
