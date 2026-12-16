"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { localHref } from "@/lib/locale";

export function NotFoundContent() {
  const { locale } = useLanguage();
  const isVietnamese = locale === "vi";
  return (
    <section className="not-found">
      <h1 className="block-title">{isVietnamese ? "Không tìm thấy trang này" : "This page could not be found"}</h1>
      <p className="block-text">{isVietnamese ? "Địa chỉ có thể đã thay đổi." : "The address may have changed."}</p>
      <Link className="text-link" href={localHref(locale, "/")}>{isVietnamese ? "Về trang chủ" : "Back to the home page"} <span aria-hidden="true">→</span></Link>
    </section>
  );
}
