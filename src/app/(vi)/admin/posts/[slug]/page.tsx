import { notFound } from "next/navigation";
import { PostEditor } from "@/components/admin/PostEditor";
import { isAdmin } from "@/lib/admin";
import { getPost } from "@/lib/news";

export default async function EditPostPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!(await isAdmin())) return null;
  const post = getPost((await params).slug);
  if (!post) notFound();
  return <PostEditor key={post.slug} post={post} />;
}
