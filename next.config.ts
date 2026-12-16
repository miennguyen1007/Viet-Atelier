import type { NextConfig } from "next";
import path from "node:path";

const newsFiles = ["./content/news/**/*"];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  outputFileTracingRoot: path.resolve(process.cwd()),
  outputFileTracingIncludes: { "/news": newsFiles, "/news/[slug]": newsFiles, "/en/news": newsFiles, "/en/news/[slug]": newsFiles, "/sitemap.xml": newsFiles, "/media/[file]": newsFiles },
};

export default nextConfig;
