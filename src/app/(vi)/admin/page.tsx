import { AdminPosts } from "@/components/admin/AdminPosts";
import { isAdmin } from "@/lib/admin";
import { getAllPosts } from "@/lib/news";
import { isLive } from "@/lib/news-types";

export default async function AdminPage() {
  if (!(await isAdmin())) return null;
  return <AdminPosts posts={getAllPosts().map((post) => ({ slug: post.slug, title: post.vi.title, date: post.date, status: post.status, live: isLive(post) }))} />;
}
