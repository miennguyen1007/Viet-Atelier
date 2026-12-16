import Image from "next/image";
import type { RefObject } from "react";
import type { Locale } from "@/components/LanguageProvider";

type LightboxProps = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  locale: Locale;
  src?: string;
  alt: string;
  title: string;
  /** Leave out when there is only one image. */
  onMove?: (step: number) => void;
};

export function Lightbox({ dialogRef, locale, src, alt, title, onMove }: LightboxProps) {
  const isVietnamese = locale === "vi";
  const close = () => dialogRef.current?.close();

  return (
    <dialog
      aria-label={alt}
      className="lightbox"
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") onMove?.(1);
        if (event.key === "ArrowLeft") onMove?.(-1);
      }}
      ref={dialogRef}
    >
      {src && <div className="lightbox-image"><Image alt={alt} fill sizes="100vw" src={src} /></div>}
      <div className="lightbox-bar">
        {onMove && <button onClick={() => onMove(-1)} type="button">← {isVietnamese ? "Trước" : "Previous"}</button>}
        <span>{title}</span>
        {onMove && <button onClick={() => onMove(1)} type="button">{isVietnamese ? "Sau" : "Next"} →</button>}
        <button className="lightbox-close" onClick={close} type="button">{isVietnamese ? "Đóng" : "Close"} ✕</button>
      </div>
    </dialog>
  );
}
