"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/components/LanguageProvider";
import { Lightbox } from "@/components/Lightbox";
import { categoryTitles, sceneAlt, type Product, type ProductMedia, type ProductVariant } from "@/lib/products";

type Kind = ProductMedia["kind"];

/** In display order; the first one opens by default. */
const tabLabels: Record<Kind, { en: string; vi: string }> = {
  space: { en: "In a room", vi: "Phối cảnh" },
  artwork: { en: "Images", vi: "Hình ảnh" },
  video: { en: "Video", vi: "Video" },
};

export function ProductGallery({ product, variant, locale }: { product: Product; variant: ProductVariant; locale: Locale }) {
  const [kind, setKind] = useState<Kind>("space");
  const [index, setIndex] = useState(0);
  const [night, setNight] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const isVietnamese = locale === "vi";

  const available = product.media.filter((item) =>
    Object.entries(item.when ?? {}).every(([group, value]) => variant.options[group] === value));
  const kinds = (Object.keys(tabLabels) as Kind[]).filter((value) => available.some((item) => item.kind === value));
  const shownKind = kinds.includes(kind) ? kind : kinds[0];
  const items = available.filter((item) => item.kind === shownKind);
  const active = items[index] ?? items[0];

  // A different colour can bring a different set of photos.
  useEffect(() => setIndex(0), [variant.id]);

  // Photos of this version are not taken yet: an empty frame, never photos of another version.
  if (!active) {
    return (
      <div className="detail-gallery">
        <div className="gallery-stage gallery-empty"><p>{isVietnamese ? "Ảnh của phiên bản này sẽ được cập nhật sau." : "Photos of this version are coming soon."}</p></div>
      </div>
    );
  }

  const source = (item: ProductMedia) => (night && item.nightSrc ? item.nightSrc : item.src);
  const describe = (item: ProductMedia, isNight: boolean) => item.kind === "space"
    ? sceneAlt(product, item.id, isNight, locale)
    : `${categoryTitles[product.category][locale]} ${product.name[locale]} — ${item.label[locale]}`;
  const alt = describe(active, night && Boolean(active.nightSrc) || active.src.endsWith("-night.webp"));
  const position = items.indexOf(active);
  const move = (step: number) => setIndex((position + step + items.length) % items.length);

  return (
    <div className="detail-gallery">
      <div aria-label={isVietnamese ? "Loại hình ảnh" : "Image type"} className="gallery-tabs" role="group">
        {kinds.map((value) => (
          <button aria-pressed={shownKind === value} className={shownKind === value ? "filter-button is-active" : "filter-button"} key={value} onClick={() => { setKind(value); setIndex(0); }} type="button">
            {tabLabels[value][locale]}
          </button>
        ))}
      </div>

      <div className={`gallery-stage is-${shownKind}`}>
        {active.kind === "video" ? (
          <video aria-label={alt} autoPlay controls key={active.src} loop muted playsInline poster={active.poster} src={active.src} />
        ) : (
          <button aria-label={isVietnamese ? "Phóng to ảnh" : "Enlarge image"} className="gallery-zoom" onClick={() => dialog.current?.showModal()} type="button">
            <Image alt={alt} fill priority sizes="(max-width: 900px) 100vw, 58vw" src={source(active)} />
          </button>
        )}
        {active.kind === "space" && <span className="image-reference-tag">{isVietnamese ? "Phối cảnh minh hoạ" : "Illustrative setting"}</span>}
        {active.nightSrc && (
          <div aria-label={isVietnamese ? "Ánh sáng" : "Lighting"} className="light-switch" role="group">
            <button aria-pressed={!night} onClick={() => setNight(false)} type="button">{isVietnamese ? "Ngày" : "Day"}</button>
            <button aria-pressed={night} onClick={() => setNight(true)} type="button">{isVietnamese ? "Đêm" : "Night"}</button>
          </div>
        )}
      </div>

      {active.kind !== "video" && <p aria-live="polite" className="gallery-caption">{active.label[locale]} <span>{position + 1} / {items.length}</span></p>}

      {items.length > 1 && (
        <div className="detail-thumbnails">
          {items.map((item, itemIndex) => (
            <button aria-label={item.label[locale]} aria-pressed={item === active} className={item === active ? "is-selected" : ""} key={item.id} onClick={() => setIndex(itemIndex)} type="button">
              <Image alt={describe(item, night && Boolean(item.nightSrc) || item.src.endsWith("-night.webp"))} fill sizes="110px" src={source(item)} />
            </button>
          ))}
        </div>
      )}

      <Lightbox alt={alt} dialogRef={dialog} locale={locale} onMove={items.length > 1 ? move : undefined} src={active.kind === "video" ? undefined : source(active)} title={active.label[locale]} />
    </div>
  );
}
