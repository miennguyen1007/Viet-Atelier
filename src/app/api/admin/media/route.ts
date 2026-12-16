import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { adminRoute } from "@/lib/admin";
import { assertWritable, mediaFolder, NewsError } from "@/lib/news";

const maxBytes = 25 * 1024 * 1024;

export function POST(request: Request) {
  return adminRoute(async () => {
    assertWritable();
    const file = (await request.formData()).get("file");
    if (!(file instanceof File)) throw new NewsError("Chưa chọn ảnh.");
    if (file.size > maxBytes) throw new NewsError(`Ảnh "${file.name}" lớn hơn 25 MB.`);

    // Re-encoding proves it is an image, and drops camera data such as GPS location.
    const image = await sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 86 })
      .toBuffer()
      .catch(() => { throw new NewsError(`Không đọc được ảnh "${file.name}". Hãy dùng ảnh JPG, PNG hoặc WebP.`); });

    const name = `${randomUUID()}.webp`;
    await fs.mkdir(mediaFolder, { recursive: true });
    await fs.writeFile(path.join(mediaFolder, name), image);
    return { src: `/media/${name}` };
  });
}
