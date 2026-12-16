import type { LocalizedText } from "@/lib/products";

export type NewsImage = { title: string; src: string };

/** One node of the editor document, stored as JSON and never as HTML. */
export type NewsNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: NewsNode[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  text?: string;
};

export type NewsCopy = { title: string; excerpt: string; content: NewsNode };
export type NewsStatus = "draft" | "published" | "trash";

/** A post as written in the admin and saved to content/news/<slug>.json. */
export type NewsPost = {
  slug: string;
  status: NewsStatus;
  /** YYYY-MM-DD; a published post with a later date appears on that day. */
  date: string;
  cover: string;
  updatedAt: string;
  vi: NewsCopy;
  /** Empty fields fall back to Vietnamese. */
  en: NewsCopy;
};

export type NewsSummary = { slug: string; date: string; cover: string; title: LocalizedText; excerpt: LocalizedText };
export type NewsArticleData = NewsSummary & { body: { vi: NewsNode; en: NewsNode } };

export const emptyDocument: NewsNode = { type: "doc", content: [{ type: "paragraph" }] };

export function today(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
}

export function isLive(post: Pick<NewsPost, "status" | "date">): boolean {
  return post.status === "published" && post.date <= today();
}

export function slugify(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").slice(0, 80).replace(/^-+|-+$/g, "");
}

/** Only images held by this website are shown. */
export function isSiteImage(src: unknown): src is string {
  return typeof src === "string" && /^\/(media|images)\/[\w./-]+$/.test(src) && !src.includes("..");
}

export function galleryImages(node: NewsNode): NewsImage[] {
  const images = Array.isArray(node.attrs?.images) ? node.attrs.images : [];
  return images
    .filter((image) => isSiteImage(image?.src))
    .map((image) => ({ src: image.src as string, title: String(image.title ?? "") }));
}

export function plainText(node: NewsNode): string {
  if (node.type === "text") return node.text ?? "";
  return (node.content ?? []).map(plainText).join(node.type === "doc" ? " " : "").trim();
}

export function firstImage(node: NewsNode): string {
  if (node.type === "gallery") return galleryImages(node)[0]?.src ?? "";
  for (const child of node.content ?? []) {
    const src = firstImage(child);
    if (src) return src;
  }
  return "";
}
