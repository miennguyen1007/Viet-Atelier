import { Fragment, type ReactNode } from "react";
import type { Locale } from "@/components/LanguageProvider";
import { NewsGallery } from "@/components/NewsGallery";
import { localHref } from "@/lib/locale";
import { galleryImages, type NewsNode } from "@/lib/news-types";

const safeLink = /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i;

/** Links to pages of this website stay in the language being read. */
const pageLink = (href: string, locale: Locale) => (/^\/(products|news|about|$|[#?])/.test(href) ? localHref(locale, href) : href);

function renderText(node: NewsNode, locale: Locale): ReactNode {
  return (node.marks ?? []).reduce<ReactNode>((content, mark) => {
    if (mark.type === "bold") return <strong>{content}</strong>;
    if (mark.type === "italic") return <em>{content}</em>;
    if (mark.type === "underline") return <u>{content}</u>;
    if (mark.type === "strike") return <s>{content}</s>;
    if (mark.type === "link") {
      const href = String(mark.attrs?.href ?? "");
      if (!safeLink.test(href)) return content;
      return /^https?:/i.test(href) ? <a href={href} rel="noopener noreferrer" target="_blank">{content}</a> : <a href={pageLink(href, locale)}>{content}</a>;
    }
    return content;
  }, node.text ?? "");
}

function renderNode(node: NewsNode, locale: Locale): ReactNode {
  if (node.type === "text") return renderText(node, locale);
  const children = (node.content ?? []).map((child, index) => <Fragment key={index}>{renderNode(child, locale)}</Fragment>);
  switch (node.type) {
    case "paragraph": return children.length > 0 ? <p>{children}</p> : null;
    case "heading": return node.attrs?.level === 3 ? <h3>{children}</h3> : <h2>{children}</h2>;
    case "bulletList": return <ul>{children}</ul>;
    case "orderedList": return <ol start={Number(node.attrs?.start) || 1}>{children}</ol>;
    case "listItem": return <li>{children}</li>;
    case "blockquote": return <blockquote>{children}</blockquote>;
    case "horizontalRule": return <hr />;
    case "hardBreak": return <br />;
    default: return children;
  }
}

export function NewsBody({ document, locale }: { document: NewsNode; locale: Locale }) {
  return (document.content ?? []).map((node, index) => {
    if (node.type !== "gallery") return <div className="news-text" key={index}>{renderNode(node, locale)}</div>;
    const images = galleryImages(node);
    return images.length > 0 ? <NewsGallery images={images} key={index} locale={locale} /> : null;
  });
}
