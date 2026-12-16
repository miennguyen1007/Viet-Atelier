"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { NewsAdminBar } from "@/components/NewsAdminBar";
import { NewsBody } from "@/components/NewsBody";
import { formatNewsDate, NewsCard } from "@/components/NewsCard";
import { localHref } from "@/lib/locale";
import type { NewsArticleData, NewsSummary } from "@/lib/news-types";

export function NewsArticle({ post, others, canEdit, live }: { post: NewsArticleData; others: NewsSummary[]; canEdit: boolean; live: boolean }) {
  const { locale } = useLanguage();
  const isVietnamese = locale === "vi";

  return (
    <div className="news-page">
      {canEdit && <NewsAdminBar live={live} slug={post.slug} />}
      <article className="news-article">
        <header>
          <Link className="detail-back" href={localHref(locale, "/news")}>← {isVietnamese ? "Tất cả tin tức" : "All news"}</Link>
          <h1>{post.title[locale]}</h1>
          <time dateTime={post.date}>{formatNewsDate(post.date, locale)}</time>
        </header>
        {post.cover && <div className="news-cover"><Image alt="" fill priority sizes="(max-width: 1100px) 100vw, 1000px" src={post.cover} /></div>}
        <NewsBody document={post.body[locale]} locale={locale} />
      </article>
      {others.length > 0 && (
        <section className="news-others">
          <h2>{isVietnamese ? "Bài viết khác" : "More to read"}</h2>
          <div className="news-grid">{others.map((other) => <NewsCard key={other.slug} locale={locale} post={other} />)}</div>
        </section>
      )}
    </div>
  );
}
