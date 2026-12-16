import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/metadata";

/** Open to every search engine and AI assistant, except the admin. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }, sitemap: `${siteUrl()}/sitemap.xml` };
}
