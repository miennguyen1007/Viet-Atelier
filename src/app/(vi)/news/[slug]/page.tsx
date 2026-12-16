import { newsPostMetadata, NewsPostView } from "@/views/news";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return newsPostMetadata((await params).slug, "vi");
}

export default async function NewsPostPage({ params }: Props) {
  return <NewsPostView locale="vi" slug={(await params).slug} />;
}
