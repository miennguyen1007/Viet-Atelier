import { PostEditor } from "@/components/admin/PostEditor";
import { isAdmin } from "@/lib/admin";

export default async function NewPostPage() {
  if (!(await isAdmin())) return null;
  return <PostEditor />;
}
