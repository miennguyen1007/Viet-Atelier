import { AboutContent } from "@/components/AboutContent";
import { staticMetadata } from "@/lib/metadata";

export const metadata = staticMetadata("about", "vi");

export default function AboutPage() {
  return <AboutContent />;
}
