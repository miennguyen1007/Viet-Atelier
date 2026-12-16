"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ContentEditor } from "@/components/admin/ContentEditor";
import { FilePicker } from "@/components/admin/FilePicker";
import { adminRequest, errorMessage, uploadImages } from "@/components/admin/request";
import { emptyDocument, isLive, slugify, today, type NewsCopy, type NewsPost, type NewsStatus } from "@/lib/news-types";

type Language = "vi" | "en";

const emptyCopy: NewsCopy = { title: "", excerpt: "", content: emptyDocument };
const newPost = (): NewsPost => ({ slug: "", status: "draft", date: today(), cover: "", updatedAt: "", vi: emptyCopy, en: emptyCopy });

function savedMessage(post: NewsPost) {
  if (post.status === "draft") return "Đã lưu bản nháp.";
  return isLive(post) ? "Bài đã hiện trên trang Tin tức." : "Đã hẹn. Bài sẽ tự hiện vào ngày đăng.";
}

export function PostEditor({ post: initial }: { post?: NewsPost }) {
  const [post, setPost] = useState<NewsPost>(() => initial ?? newPost());
  const [saved, setSaved] = useState(initial);
  const [language, setLanguage] = useState<Language>("vi");
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const revision = useRef(0);
  const copy = post[language];
  const published = saved?.status === "published";

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change(update: (current: NewsPost) => NewsPost) {
    revision.current += 1;
    setDirty(true);
    setNotice(undefined);
    setPost(update);
  }
  const changePost = (part: Partial<NewsPost>) => change((current) => ({ ...current, ...part }));
  const changeCopy = (part: Partial<NewsCopy>) => change((current) => ({ ...current, [language]: { ...current[language], ...part } }));

  async function save(status: NewsStatus): Promise<NewsPost | undefined> {
    const savedRevision = revision.current;
    setBusy(true);
    setNotice(undefined);
    try {
      const result = await adminRequest<NewsPost>("posts", "POST", { ...post, status, previousSlug: saved?.slug });
      setSaved(result);
      // Keep anything typed while the request was running.
      if (revision.current === savedRevision) {
        setPost((current) => ({ ...current, slug: result.slug, date: result.date }));
        setDirty(false);
      }
      if (result.slug !== saved?.slug) window.history.replaceState(null, "", `/admin/posts/${result.slug}`);
      setNotice({ text: savedMessage(result) });
      return result;
    } catch (error) {
      setNotice({ text: errorMessage(error), error: true });
      return undefined;
    } finally {
      setBusy(false);
    }
  }

  async function preview() {
    // Opened straight away, otherwise the browser blocks it as a pop-up.
    const tab = window.open("", "_blank");
    const result = await save("draft");
    if (result && tab) tab.location.href = `/news/${result.slug}`;
    else tab?.close();
  }

  async function uploadCover(files: File[]) {
    setNotice({ text: "Đang tải ảnh lên…" });
    try {
      const [image] = await uploadImages(files.slice(0, 1));
      changePost({ cover: image.src });
    } catch (error) {
      setNotice({ text: errorMessage(error), error: true });
    }
  }

  return (
    <div className="admin-editor">
      <header className="admin-topbar">
        <Link href="/admin" onClick={(event) => { if (dirty && !window.confirm("Bài có thay đổi chưa lưu. Rời trang và bỏ các thay đổi này?")) event.preventDefault(); }}>← Bài viết</Link>
        <p aria-live="polite" className={notice?.error ? "is-error" : ""}>{busy ? "Đang lưu…" : notice?.text ?? (dirty ? "Có thay đổi chưa lưu" : "")}</p>
        {published ? (
          <>
            <a href={`/news/${saved.slug}`} rel="noopener" target="_blank">{isLive(saved) ? "Xem bài" : "Xem trước"}</a>
            <button disabled={busy} onClick={() => save("draft")} type="button">Gỡ về bản nháp</button>
            <button className="admin-primary" disabled={busy} onClick={() => save("published")} type="button">Cập nhật</button>
          </>
        ) : (
          <>
            <button disabled={busy} onClick={preview} type="button">Xem trước</button>
            <button disabled={busy} onClick={() => save("draft")} type="button">Lưu nháp</button>
            <button className="admin-primary" disabled={busy} onClick={() => save("published")} type="button">Đăng bài</button>
          </>
        )}
      </header>

      <div className="admin-workspace">
        <section className="admin-canvas">
          <div aria-label="Ngôn ngữ bài viết" className="admin-languages" role="group">
            <button aria-pressed={language === "vi"} onClick={() => setLanguage("vi")} type="button">Tiếng Việt</button>
            <button aria-pressed={language === "en"} onClick={() => setLanguage("en")} type="button">Tiếng Anh</button>
            {language === "en" && <span>Không bắt buộc. Để trống thì khách xem bản tiếng Việt.</span>}
          </div>
          <textarea
            aria-label="Tiêu đề bài viết"
            className="admin-title"
            maxLength={200}
            onChange={(event) => changeCopy({ title: event.target.value.replace(/\n/g, " ") })}
            placeholder={language === "vi" ? "Tiêu đề bài viết" : "Tiêu đề tiếng Anh"}
            rows={1}
            value={copy.title}
          />
          <ContentEditor content={copy.content} key={language} onChange={(content) => changeCopy({ content })} />
        </section>

        <aside className="admin-sidebar">
          <section>
            <h2>Ảnh đại diện</h2>
            {post.cover && <div className="admin-cover"><Image alt="Ảnh đại diện" fill sizes="300px" src={post.cover} /></div>}
            <div className="admin-cover-actions">
              <FilePicker onFiles={(files) => void uploadCover(files)}>{post.cover ? "Đổi ảnh" : "Chọn ảnh từ máy"}</FilePicker>
              {post.cover && <button onClick={() => changePost({ cover: "" })} type="button">Bỏ ảnh</button>}
            </div>
            {!post.cover && <p>Nếu để trống, website dùng ảnh đầu tiên trong bài.</p>}
          </section>
          <section>
            <label htmlFor="post-excerpt">Tóm tắt{language === "en" ? " (tiếng Anh)" : ""}</label>
            <textarea id="post-excerpt" maxLength={500} onChange={(event) => changeCopy({ excerpt: event.target.value })} rows={4} value={copy.excerpt} />
            <p>Hiện dưới tiêu đề ở trang danh sách. Để trống thì lấy đoạn đầu của bài.</p>
          </section>
          <section>
            <label htmlFor="post-date">Ngày đăng</label>
            <input id="post-date" onChange={(event) => changePost({ date: event.target.value })} type="date" value={post.date} />
            <p>Chọn ngày sau hôm nay để hẹn bài tự hiện vào ngày đó.</p>
          </section>
          <section>
            <label htmlFor="post-slug">Đường dẫn</label>
            <input
              id="post-slug"
              onBlur={() => { if (slugify(post.slug) !== post.slug) changePost({ slug: slugify(post.slug) }); }}
              onChange={(event) => changePost({ slug: event.target.value })}
              placeholder={slugify(post.vi.title) || "tu-dong-theo-tieu-de"}
              value={post.slug}
            />
            <p>{published ? "Đổi đường dẫn thì liên kết cũ sẽ không mở được nữa." : "Để trống thì tự tạo theo tiêu đề."}</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
