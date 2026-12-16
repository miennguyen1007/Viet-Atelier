import { AboutContent } from "@/components/AboutContent";
import { staticMetadata } from "@/lib/metadata";

export const metadata = staticMetadata("about", "en");

export default function AboutPage() {
  return <AboutContent />;
}
