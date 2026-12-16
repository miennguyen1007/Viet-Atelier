import { adminRoute } from "@/lib/admin";
import { deletePost, NewsError, savePost, setStatus } from "@/lib/news";
import type { NewsStatus } from "@/lib/news-types";

async function readBody(request: Request): Promise<Record<string, unknown>> {
  const raw = await request.text();
  if (raw.length > 2_000_000) throw new NewsError("Bài viết quá dài.");
  try {
    const body: unknown = JSON.parse(raw);
    if (body && typeof body === "object" && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch { /* reported below */ }
  throw new NewsError("Dữ liệu gửi lên không hợp lệ.");
}

export function POST(request: Request) {
  return adminRoute(async () => {
    const { previousSlug, ...post } = await readBody(request);
    return savePost(post, typeof previousSlug === "string" && previousSlug ? previousSlug : undefined);
  });
}

export function PATCH(request: Request) {
  return adminRoute(async () => {
    const { slug, status } = await readBody(request);
    if (!["draft", "published", "trash"].includes(String(status))) throw new NewsError("Trạng thái không hợp lệ.");
    return setStatus(String(slug), status as NewsStatus);
  });
}

export function DELETE(request: Request) {
  return adminRoute(async () => {
    deletePost(String((await readBody(request)).slug));
    return { ok: true };
  });
}
