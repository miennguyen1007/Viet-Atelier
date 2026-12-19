import { PolicyContent } from "@/components/PolicyContent";
import { staticMetadata } from "@/lib/metadata";

export const metadata = staticMetadata("policies", "en");

export default function PolicyPage() {
  return <PolicyContent />;
}
