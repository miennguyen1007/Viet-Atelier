import Link from "next/link";

/** Shown only to the signed-in writer. */
export function NewsAdminBar({ slug, live = true }: { slug?: string; live?: boolean }) {
  return (
    <div className="news-admin-bar">
      <span>{live ? "Bạn đang đăng nhập quản trị" : "Bản xem trước: bài chưa hiện với khách"}</span>
      {slug && <Link href={`/admin/posts/${slug}`}>Sửa bài này</Link>}
      <Link href="/admin/new">Viết bài mới</Link>
      <Link href="/admin">Quản lý bài viết</Link>
    </div>
  );
}
