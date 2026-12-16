import { HomeContent } from "@/components/HomeContent";
import { staticMetadata } from "@/lib/metadata";

export const metadata = staticMetadata("home", "vi");

export default function HomePage() {
  return <HomeContent />;
}
