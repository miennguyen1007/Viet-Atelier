import { staticMetadata } from "@/lib/metadata";
import { NewsListView } from "@/views/news";

export const metadata = staticMetadata("news", "en");

export default function NewsPage() {
  return <NewsListView />;
}
