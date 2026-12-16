import { Be_Vietnam_Pro, Cormorant_Garamond } from "next/font/google";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { LanguageProvider } from "@/components/LanguageProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import type { Locale } from "@/lib/locale";
import { companyData } from "@/lib/structured-data";
import "@/app/globals.css";

// Downloaded at build time and served from this website.
const serif = Cormorant_Garamond({ subsets: ["vietnamese", "latin"], weight: "600", variable: "--font-serif", display: "swap" });
const sans = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600"], variable: "--font-sans", display: "swap" });
// Only used for slanted words inside news posts, so it is not preloaded.
const sansItalic = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "600"], style: "italic", variable: "--font-sans-italic", display: "swap", preload: false });

/** The frame around every page, one per language. */
export function RootShell({ children, locale }: { children: ReactNode; locale: Locale }) {
  return (
    <html className={`${serif.variable} ${sans.variable} ${sansItalic.variable}`} lang={locale}>
      <body>
        <JsonLd data={companyData(locale)} />
        <LanguageProvider locale={locale}>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </LanguageProvider>
      </body>
    </html>
  );
}
