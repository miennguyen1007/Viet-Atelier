import fs from "node:fs/promises";
import path from "node:path";
import { mediaFolder } from "@/lib/news";

/** Serves uploaded images: files added to `public` after a build are not picked up. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!/^[a-f0-9-]{36}\.webp$/.test(file)) return new Response("Not found", { status: 404 });
  try {
    return new Response(new Uint8Array(await fs.readFile(path.join(mediaFolder, file))), {
      headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
