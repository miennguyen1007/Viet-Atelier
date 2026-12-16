import { HomeContent } from "@/components/HomeContent";
import { staticMetadata } from "@/lib/metadata";

export const metadata = staticMetadata("home", "en");

export default function HomePage() {
  return <HomeContent />;
}
