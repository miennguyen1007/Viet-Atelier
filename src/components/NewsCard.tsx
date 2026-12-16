import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/components/LanguageProvider";
import { localHref } from "@/lib/locale";
import type { NewsSummary } from "@/lib/news-types";

export function formatNewsDate(date: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${date}T00:00:00Z`));
}

export function NewsCard({ post, locale }: { post: NewsSummary; locale: Locale }) {
  return (
    <article className="news-card">
      <Link href={localHref(locale, `/news/${post.slug}`)}>
        <div className="news-card-image"><Image alt="" fill sizes="(max-width: 800px) 100vw, 33vw" src={post.cover} /></div>
        <time dateTime={post.date}>{formatNewsDate(post.date, locale)}</time>
        <h2>{post.title[locale]}</h2>
        <p>{post.excerpt[locale]}</p>
      </Link>
    </article>
  );
}
