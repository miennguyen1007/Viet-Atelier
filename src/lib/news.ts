import fs from "node:fs";
import path from "node:path";
import {
  emptyDocument, firstImage, isLive, isSiteImage, plainText, slugify, today,
  type NewsArticleData, type NewsCopy, type NewsNode, type NewsPost, type NewsStatus, type NewsSummary,
} from "@/lib/news-types";

const folder = path.join(process.cwd(), "content", "news");
export const mediaFolder = path.join(folder, "media");
const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** A problem the writer can fix; the message is shown in the admin. */
export class NewsError extends Error {}

const filePath = (slug: string) => path.join(folder, `${slug}.json`);

/** Vercel's disk is read-only, so posts written there would be lost. */
export function assertWritable() {
  if (process.env.VERCEL) throw new NewsError("Website trên Vercel chưa được nối nơi lưu bài viết, nên chưa lưu được tại đây.");
}

export function getPost(slug: string): NewsPost | undefined {
  if (!slugPattern.test(slug) || !fs.existsSync(filePath(slug))) return undefined;
  return JSON.parse(fs.readFileSync(filePath(slug), "utf8")) as NewsPost;
}

export function getAllPosts(): NewsPost[] {
  return fs.readdirSync(folder)
    .filter((file) => file.endsWith(".json"))
    .map((file) => getPost(file.slice(0, -".json".length)))
    .filter((post) => post !== undefined)
    .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt));
}

function write(post: NewsPost) {
  assertWritable();
  const temporary = `${filePath(post.slug)}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(post, null, 2)}\n`);
  fs.renameSync(temporary, filePath(post.slug));
}

const text = (value: unknown, limit: number) => (typeof value === "string" ? value.trim().slice(0, limit) : "");

function readCopy(value: unknown): NewsCopy {
  const copy = (value ?? {}) as Record<string, unknown>;
  const content = copy.content as NewsNode | undefined;
  return {
    title: text(copy.title, 200),
    excerpt: text(copy.excerpt, 500),
    content: content?.type === "doc" && Array.isArray(content.content) ? content : emptyDocument,
  };
}

function assertPublishable(post: NewsPost) {
  if (!post.vi.title) throw new NewsError("Bài cần có tiêu đề trước khi đăng.");
  if (!plainText(post.vi.content) && !firstImage(post.vi.content)) throw new NewsError("Bài chưa có nội dung.");
  if (!post.cover && !firstImage(post.vi.content)) throw new NewsError("Bài cần một ảnh đại diện trước khi đăng.");
}

/** Creates a post, or replaces the one at `previousSlug`. */
export function savePost(input: Record<string, unknown>, previousSlug?: string): NewsPost {
  const previous = previousSlug ? getPost(previousSlug) : undefined;
  if (previousSlug && !previous) throw new NewsError("Không tìm thấy bài viết này. Có thể bài đã bị xoá.");

  const vi = readCopy(input.vi);
  const base = slugify(text(input.slug, 120)) || slugify(vi.title) || "bai-viet";
  let slug = base;
  for (let copy = 2; slug !== previous?.slug && fs.existsSync(filePath(slug)); copy += 1) slug = `${base}-${copy}`;

  const date = text(input.date, 10);
  const post: NewsPost = {
    slug,
    status: input.status === "published" ? "published" : "draft",
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) ? date : today(),
    cover: isSiteImage(input.cover) ? input.cover : "",
    updatedAt: new Date().toISOString(),
    vi,
    en: readCopy(input.en),
  };
  if (post.status === "published") assertPublishable(post);
  write(post);
  if (previous && previous.slug !== slug) fs.unlinkSync(filePath(previous.slug));
  return post;
}

export function setStatus(slug: string, status: NewsStatus): NewsPost {
  const post = getPost(slug);
  if (!post) throw new NewsError("Không tìm thấy bài viết này.");
  const next = { ...post, status, updatedAt: new Date().toISOString() };
  if (status === "published") assertPublishable(next);
  write(next);
  return next;
}

/** Only posts already in the trash can be removed for good. */
export function deletePost(slug: string) {
  assertWritable();
  if (getPost(slug)?.status !== "trash") throw new NewsError("Chỉ xoá hẳn được bài trong thùng rác.");
  fs.unlinkSync(filePath(slug));
}

const hasBody = (copy: NewsCopy) => Boolean(plainText(copy.content) || firstImage(copy.content));

/** True when the post has its own English version. */
export const isTranslated = (post: NewsPost) => Boolean(post.en.title) && hasBody(post.en);

export function toArticle(post: NewsPost): NewsArticleData {
  const summarise = (copy: NewsCopy) => {
    if (copy.excerpt) return copy.excerpt;
    const body = plainText(copy.content);
    return body.length > 160 ? `${body.slice(0, 160).replace(/\s+\S*$/, "")}…` : body;
  };
  return {
    slug: post.slug,
    date: post.date,
    cover: post.cover || firstImage(post.vi.content),
    title: { vi: post.vi.title, en: post.en.title || post.vi.title },
    excerpt: { vi: summarise(post.vi), en: summarise(post.en) || summarise(post.vi) },
    body: { vi: post.vi.content, en: hasBody(post.en) ? post.en.content : post.vi.content },
  };
}

/** What visitors see, newest first. */
export function getLiveSummaries(): NewsSummary[] {
  return getAllPosts().filter(isLive).map((post) => {
    const { body, ...summary } = toArticle(post);
    return summary;
  });
}
