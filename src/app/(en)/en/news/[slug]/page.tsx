import { newsPostMetadata, NewsPostView } from "@/views/news";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return newsPostMetadata((await params).slug, "en");
}

export default async function NewsPostPage({ params }: Props) {
  return <NewsPostView locale="en" slug={(await params).slug} />;
}
