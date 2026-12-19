"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { localHref } from "@/lib/locale";

export function SiteFooter() {
  const { locale } = useLanguage();
  if (usePathname().startsWith("/admin")) return null;

  return (
    <footer className="site-footer">
      <div className="footer-main">
        <Link aria-label="VIET ATELIER home" className="footer-brand" href={localHref(locale, "/")}>
          <Image alt="VIET ATELIER" height={72} src="/brand/viet-atelier-logo.png" width={95} />
        </Link>
        <p>{locale === "vi"
          ? <>Đồ trang trí mang tinh thần Việt,<br />cho những ngày muốn trở về.</>
          : <>Vietnamese-inspired objects,<br />for the days you long to come home.</>}</p>
        <div className="footer-links">
          <Link href={localHref(locale, "/chinh-sach")}>{locale === "vi" ? "Chính sách bán hàng" : "Sales policy"}</Link>
          <a href={localHref(locale, "/#contact")}>{locale === "vi" ? "Trò chuyện cùng chúng tôi" : "Start a conversation"} <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </footer>
  );
}
