import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { NewsArticle } from "@/components/NewsArticle";
import { NewsList } from "@/components/NewsList";
import { isAdmin } from "@/lib/admin";
import type { Locale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";
import { getLiveSummaries, getPost, isTranslated, toArticle } from "@/lib/news";
import { isLive } from "@/lib/news-types";
import { articleData } from "@/lib/structured-data";

/** Visitors only get live posts; the signed-in writer can also preview the rest. */
async function findPost(slug: string) {
  const signedIn = await isAdmin();
  const post = getPost(slug);
  return post && (isLive(post) || signedIn) ? post : undefined;
}

export async function newsPostMetadata(slug: string, locale: Locale): Promise<Metadata> {
  const post = await findPost(slug);
  if (!post) return {};
  const { title, excerpt, cover } = toArticle(post);
  return {
    ...pageMetadata({ locale, title: `${title[locale]} — VIET ATELIER`, description: excerpt[locale], path: `/news/${post.slug}`, image: cover || undefined, translated: isTranslated(post) }),
    robots: isLive(post) ? undefined : { index: false },
  };
}

export async function NewsListView() {
  return <NewsList canEdit={await isAdmin()} posts={getLiveSummaries()} />;
}

export async function NewsPostView({ slug, locale }: { slug: string; locale: Locale }) {
  const post = await findPost(slug);
  if (!post) notFound();
  const article = toArticle(post);
  const others = getLiveSummaries().filter((item) => item.slug !== post.slug).slice(0, 3);
  return <><JsonLd data={articleData(article, locale)} /><NewsArticle canEdit={await isAdmin()} live={isLive(post)} others={others} post={article} /></>;
}
