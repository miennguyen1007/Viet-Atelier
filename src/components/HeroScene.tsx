"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { localHref, type Locale } from "@/lib/locale";
import { getProduct } from "@/lib/products";

// Neighbouring scenes always show a different artwork.
const scenes = [
  { product: "dong-song", file: "living-day" },
  { product: "manh-ghep", file: "sofa-night" },
  { product: "diem-nhan", file: "living-day" },
  { product: "dong-song", file: "study-day" },
  { product: "manh-ghep", file: "living-day" },
  { product: "diem-nhan", file: "lounge-night" },
  { product: "dong-song", file: "bedroom-night" },
  { product: "manh-ghep", file: "lounge-night" },
  { product: "diem-nhan", file: "lounge-day" },
];

const storageKey = "vietatelier-hero-scene";
const imageOf = (index: number) => {
  const { product, file } = scenes[index];
  return getImageProps({ alt: "", fill: true, priority: true, sizes: "(max-width: 800px) 100vw, 50vw", src: `/images/products/${product}/${file}.webp` }).props;
};

declare global {
  interface Window {
    /** The scene for this page load, so it stays the same when the visitor comes back to the home page. */
    heroScene?: number;
  }
}

function nextScene(): number {
  try {
    const previous = window.localStorage.getItem(storageKey);
    const next = previous === null ? 0 : (Number.parseInt(previous, 10) + 1) % scenes.length || 0;
    window.localStorage.setItem(storageKey, String(next));
    return next;
  } catch {
    return Math.floor(Math.random() * scenes.length);
  }
}

// Runs while the page is still loading, so the picture does not have to wait for the rest of the scripts.
// It must pick the same scene as nextScene().
const earlyScript = `(function(){var s=${JSON.stringify(scenes.map((_, index) => imageOf(index).srcSet))},n;
try{var p=localStorage.getItem("${storageKey}");n=p===null?0:(parseInt(p,10)+1)%s.length||0;localStorage.setItem("${storageKey}",n)}catch(e){n=Math.floor(Math.random()*s.length)}
window.heroScene=n;document.currentScript.previousElementSibling.srcset=s[n]})()`;

export function HeroScene({ locale }: { locale: Locale }) {
  const [index, setIndex] = useState<number>();

  useEffect(() => {
    window.heroScene ??= nextScene();
    setIndex(window.heroScene);
  }, []);

  const scene = index === undefined ? undefined : scenes[index];
  const name = scene ? getProduct(scene.product)?.name[locale] : "";
  const isVietnamese = locale === "vi";
  const { src, srcSet, sizes, style } = imageOf(index ?? 0);

  return (
    <>
      <div className="hero-visual">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt={scene ? (isVietnamese ? `Tranh treo tường nổi khối ${name} trong không gian nội thất — phối cảnh minh hoạ` : `${name} sculptural wall art in an interior — illustrative setting`) : ""}
          className="hero-image"
          decoding="async"
          fetchPriority="high"
          sizes={sizes}
          src={scene ? src : undefined}
          srcSet={scene ? srcSet : undefined}
          style={style}
          suppressHydrationWarning
        />
        <script dangerouslySetInnerHTML={{ __html: earlyScript }} />
      </div>
      <div className="hero-image-caption">
        {scene && <>
          <Link href={localHref(locale, `/products/${scene.product}`)}>{isVietnamese ? `Tranh ${name}` : `${name} wall art`} <span aria-hidden="true">↗</span></Link>
          <span>{isVietnamese ? "Phối cảnh minh hoạ" : "Illustrative setting"}</span>
        </>}
      </div>
    </>
  );
}
