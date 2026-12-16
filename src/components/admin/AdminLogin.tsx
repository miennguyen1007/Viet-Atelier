"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { adminRequest, errorMessage } from "@/components/admin/request";

export function AdminLogin({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await adminRequest("session", "POST", { password: new FormData(event.currentTarget).get("password") });
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
      setBusy(false);
    }
  }

  return (
    <div className="admin-login">
      <h1>Quản trị tin tức</h1>
      {configured ? (
        <form onSubmit={submit}>
          <label htmlFor="admin-password">Mật khẩu</label>
          <input autoComplete="current-password" autoFocus id="admin-password" name="password" required type="password" />
          {error && <p className="admin-error" role="alert">{error}</p>}
          <button className="admin-primary" disabled={busy} type="submit">{busy ? "Đang đăng nhập…" : "Đăng nhập"}</button>
        </form>
      ) : <p>Chưa có mật khẩu. Thêm dòng <code>ADMIN_PASSWORD=…</code> (ít nhất 10 ký tự) vào file <code>.env.local</code> rồi khởi động lại website.</p>}
      <Link href="/news">← Về trang Tin tức</Link>
    </div>
  );
}
