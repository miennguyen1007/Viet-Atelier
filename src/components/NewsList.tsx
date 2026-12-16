"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { NewsAdminBar } from "@/components/NewsAdminBar";
import { NewsCard } from "@/components/NewsCard";
import type { NewsSummary } from "@/lib/news-types";

export function NewsList({ posts, canEdit }: { posts: NewsSummary[]; canEdit: boolean }) {
  const { locale } = useLanguage();
  const isVietnamese = locale === "vi";

  return (
    <div className="news-page">
      {canEdit && <NewsAdminBar />}
      <header className="news-heading">
        <h1>{isVietnamese ? "Tin tức" : "News"}</h1>
        <p className="block-text">{isVietnamese ? "Câu chuyện phía sau mỗi tác phẩm và gợi ý cho không gian sống." : "The stories behind each piece, and ideas for the place you live."}</p>
      </header>
      {posts.length > 0
        ? <div className="news-grid">{posts.map((post) => <NewsCard key={post.slug} locale={locale} post={post} />)}</div>
        : <p className="news-empty">{isVietnamese ? "Chưa có bài viết. Mời bạn quay lại sau." : "No posts yet. Please check back soon."}</p>}
    </div>
  );
}
