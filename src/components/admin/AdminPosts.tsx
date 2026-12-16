"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminRequest, errorMessage } from "@/components/admin/request";
import type { NewsStatus } from "@/lib/news-types";

type Row = { slug: string; title: string; date: string; status: NewsStatus; live: boolean };
type Filter = "all" | NewsStatus;

const filters: [Filter, string][] = [["all", "Tất cả"], ["published", "Đã đăng"], ["draft", "Bản nháp"], ["trash", "Thùng rác"]];
const matches = (row: Row, filter: Filter) => (filter === "all" ? row.status !== "trash" : row.status === filter);
const formatDate = (date: string) => date.split("-").reverse().join("/");

function statusLabel({ status, live }: Row) {
  if (status === "draft") return "Bản nháp";
  if (status === "trash") return "Trong thùng rác";
  return live ? "Đã đăng" : "Hẹn ngày đăng";
}

export function AdminPosts({ posts }: { posts: Row[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState("");
  const rows = posts.filter((row) => matches(row, filter));

  async function run(action: () => Promise<unknown>) {
    setError("");
    setConfirming("");
    try {
      await action();
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }
  const setStatus = (slug: string, status: NewsStatus) => run(() => adminRequest("posts", "PATCH", { slug, status }));

  return (
    <div className="admin-list">
      <header className="admin-list-head">
        <h1>Bài viết</h1>
        <Link className="admin-primary" href="/admin/new">Viết bài mới</Link>
        <nav>
          <Link href="/news">Xem trang Tin tức</Link>
          <button onClick={() => run(() => adminRequest("session", "DELETE"))} type="button">Đăng xuất</button>
        </nav>
      </header>

      <div aria-label="Lọc bài viết" className="admin-filters" role="group">
        {filters.map(([id, label]) => (
          <button aria-pressed={filter === id} key={id} onClick={() => setFilter(id)} type="button">{label} ({posts.filter((row) => matches(row, id)).length})</button>
        ))}
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}

      {rows.length === 0 ? <p className="admin-empty">{filter === "all" ? "Chưa có bài viết nào. Bấm “Viết bài mới” để bắt đầu." : "Không có bài nào ở mục này."}</p> : (
        <ul className="admin-rows">
          {rows.map((row) => {
            const title = <strong>{row.title || "(Chưa có tiêu đề)"}</strong>;
            return (
              <li key={row.slug}>
                <div>
                  {row.status === "trash" ? title : <Link href={`/admin/posts/${row.slug}`}>{title}</Link>}
                  <span className={`admin-status is-${row.status}`}>{statusLabel(row)}</span>
                  <time dateTime={row.date}>{formatDate(row.date)}</time>
                </div>
                <div className="admin-actions">
                  {row.status === "trash" ? (
                    <>
                      <button onClick={() => setStatus(row.slug, "draft")} type="button">Khôi phục</button>
                      {confirming === row.slug
                        ? <button className="is-danger" onClick={() => run(() => adminRequest("posts", "DELETE", { slug: row.slug }))} type="button">Bấm lần nữa để xoá hẳn</button>
                        : <button className="is-danger" onClick={() => setConfirming(row.slug)} type="button">Xoá hẳn</button>}
                    </>
                  ) : (
                    <>
                      <Link href={`/admin/posts/${row.slug}`}>Sửa</Link>
                      <Link href={`/news/${row.slug}`}>{row.live ? "Xem" : "Xem trước"}</Link>
                      {row.status === "published"
                        ? <button onClick={() => setStatus(row.slug, "draft")} type="button">Gỡ bài</button>
                        : <button onClick={() => setStatus(row.slug, "published")} type="button">Đăng</button>}
                      <button className="is-danger" onClick={() => setStatus(row.slug, "trash")} type="button">Bỏ vào thùng rác</button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
