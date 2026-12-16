import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/metadata";
import { RootShell } from "@/views/RootShell";

export const metadata: Metadata = { metadataBase: new URL(siteUrl()) };

export default function Layout({ children }: { children: ReactNode }) {
  return <RootShell locale="en">{children}</RootShell>;
}
