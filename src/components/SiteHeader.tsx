"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { localHref, withoutLocale, type Locale } from "@/lib/locale";

export function SiteHeader() {
  const { locale } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const isVietnamese = locale === "vi";
  const closeMenu = () => setMenuOpen(false);
  const pathname = withoutLocale(usePathname());
  const [section, setSection] = useState("home");

  // On the home page, mark the menu item for the section being read.
  useEffect(() => {
    if (pathname !== "/") return;
    const update = () => {
      // Just below the header, so only the block at the top of the window counts.
      const line = 130;
      const isReading = (id: string) => {
        const box = document.getElementById(id)?.getBoundingClientRect();
        return Boolean(box && box.top <= line && box.bottom > line);
      };
      const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setSection(atEnd || isReading("contact") ? "contact" : "home");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);

  const current = pathname === "/" ? section : pathname.startsWith("/about") ? "about" : pathname.startsWith("/products") ? "products" : pathname.startsWith("/news") ? "news" : "";
  const menu = [
    { id: "home", href: "/#home", label: isVietnamese ? "Trang chủ" : "Home" },
    { id: "about", href: "/about", label: isVietnamese ? "Về chúng tôi" : "About Us" },
    { id: "products", href: "/products", label: isVietnamese ? "Sản phẩm" : "Products" },
    { id: "news", href: "/news", label: isVietnamese ? "Tin tức" : "News" },
    { id: "contact", href: "/#contact", label: isVietnamese ? "Liên hệ" : "Contact" },
  ];

  if (pathname.startsWith("/admin")) return null;

  // Opens the same page in the other language, keeping the chosen product and position.
  const languageLink = (target: Locale) => (
    <a
      aria-current={locale === target ? "true" : undefined}
      href={localHref(target, pathname)}
      hrefLang={target}
      onClick={(event) => { event.currentTarget.href = localHref(target, `${pathname}${window.location.search}${window.location.hash}`); }}
    >
      {target.toUpperCase()}
    </a>
  );

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="wordmark" href={localHref(locale, "/")} aria-label="Vietatelier home" onClick={closeMenu}>
          <Image
            alt="VIET ATELIER"
            className="brand-logo"
            height={80}
            priority
            src="/brand/viet-atelier-logo.png"
            width={105}
          />
        </Link>
        <button
          aria-expanded={menuOpen}
          aria-label={isVietnamese ? "Mở menu" : "Open menu"}
          className="menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          <span />
          <span />
        </button>
        <nav className={`main-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
          {menu.map((item) => <Link aria-current={current === item.id ? "true" : undefined} href={localHref(locale, item.href)} key={item.id} onClick={closeMenu}>{item.label}</Link>)}
        </nav>
        <div className="header-actions">
          <div className="language-switch" aria-label="Choose language">
            {languageLink("en")}
            <span aria-hidden="true">/</span>
            {languageLink("vi")}
          </div>
          <a className="header-cta" href={localHref(locale, "/#contact")}>{isVietnamese ? "Gửi lời nhắn" : "Message us"}</a>
        </div>
      </div>
    </header>
  );
}
