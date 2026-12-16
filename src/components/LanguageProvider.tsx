"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/locale";

export type { Locale };

const LanguageContext = createContext<Locale | null>(null);

/** The language comes from the address, so each one can be found and shared on its own. */
export function LanguageProvider({ children, locale }: { children: ReactNode; locale: Locale }) {
  return <LanguageContext.Provider value={locale}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): { locale: Locale } {
  const locale = useContext(LanguageContext);
  if (!locale) throw new Error("useLanguage must be used within LanguageProvider");
  return { locale };
}
