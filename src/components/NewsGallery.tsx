"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Locale } from "@/components/LanguageProvider";
import { Lightbox } from "@/components/Lightbox";
import type { NewsImage } from "@/lib/news-types";

export function NewsGallery({ images, locale }: { images: NewsImage[]; locale: Locale }) {
  const [index, setIndex] = useState<number>();
  const dialog = useRef<HTMLDialogElement>(null);
  const active = images[index ?? 0];
  const single = images.length === 1;

  return (
    <div className={single ? "news-gallery is-single" : "news-gallery"}>
      {images.map((image, imageIndex) => (
        <figure key={`${imageIndex}-${image.src}`}>
          <button aria-label={`${locale === "vi" ? "Phóng to" : "Enlarge"}: ${image.title}`} onClick={() => { setIndex(imageIndex); dialog.current?.showModal(); }} type="button">
            <Image alt={image.title} fill sizes={single ? "(max-width: 1100px) 100vw, 1000px" : "(max-width: 800px) 100vw, 33vw"} src={image.src} />
          </button>
          {image.title && <figcaption>{image.title}</figcaption>}
        </figure>
      ))}
      <Lightbox
        alt={active.title}
        dialogRef={dialog}
        locale={locale}
        onMove={single ? undefined : (step) => setIndex((current) => ((current ?? 0) + step + images.length) % images.length)}
        src={index === undefined ? undefined : active.src}
        title={active.title}
      />
    </div>
  );
}
