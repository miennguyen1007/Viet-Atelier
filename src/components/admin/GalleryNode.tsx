"use client";

import { mergeAttributes, Node } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { FilePicker } from "@/components/admin/FilePicker";
import { errorMessage, uploadImages } from "@/components/admin/request";
import type { NewsImage } from "@/lib/news-types";

function GalleryView({ node, updateAttributes, deleteNode, selected }: NodeViewProps) {
  const images = node.attrs.images as NewsImage[];
  // Titles can be typed while an upload is still running.
  const latest = useRef(images);
  latest.current = images;
  const [message, setMessage] = useState("");

  const change = (next: NewsImage[]) => (next.length > 0 ? updateAttributes({ images: next }) : deleteNode());
  const move = (from: number, to: number) => {
    const next = [...images];
    next.splice(to, 0, ...next.splice(from, 1));
    change(next);
  };
  async function add(files: File[]) {
    setMessage("Đang tải ảnh lên…");
    try {
      const added = await uploadImages(files);
      change([...latest.current, ...added]);
      setMessage("");
    } catch (error) {
      setMessage(errorMessage(error));
    }
  }

  return (
    <NodeViewWrapper className={`admin-gallery${selected ? " is-selected" : ""}`} contentEditable={false}>
      <div className="admin-gallery-images">
        {images.map((image, index) => (
          <figure key={`${index}-${image.src}`}>
            <div className="admin-gallery-image"><Image alt="" fill sizes="300px" src={image.src} /></div>
            <input
              aria-label={`Tiêu đề ảnh ${index + 1}`}
              onChange={(event) => change(images.map((item, itemIndex) => (itemIndex === index ? { ...item, title: event.target.value } : item)))}
              placeholder="Tiêu đề ảnh"
              value={image.title}
            />
            <div className="admin-gallery-tools">
              {images.length > 1 && <button aria-label="Chuyển ảnh lên trước" disabled={index === 0} onClick={() => move(index, index - 1)} type="button">←</button>}
              {images.length > 1 && <button aria-label="Chuyển ảnh ra sau" disabled={index === images.length - 1} onClick={() => move(index, index + 1)} type="button">→</button>}
              <button onClick={() => change(images.filter((_, itemIndex) => itemIndex !== index))} type="button">Bỏ ảnh</button>
            </div>
          </figure>
        ))}
      </div>
      <div className="admin-gallery-foot">
        <FilePicker multiple onFiles={(files) => void add(files)}>Thêm ảnh vào bộ này</FilePicker>
        <button onClick={() => deleteNode()} type="button">Xoá cả khối ảnh</button>
        {message && <span role="status">{message}</span>}
      </div>
    </NodeViewWrapper>
  );
}

/** One image, or several shown together, each with a title. */
export const GalleryNode = Node.create({
  name: "gallery",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      images: {
        default: [],
        parseHTML: (element: HTMLElement) => {
          try { return JSON.parse(element.getAttribute("data-images") ?? "[]"); } catch { return []; }
        },
        renderHTML: (attributes: Record<string, unknown>) => ({ "data-images": JSON.stringify(attributes.images) }),
      },
    };
  },
  parseHTML() {
    return [{ tag: "div[data-gallery]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-gallery": "" })];
  },
  addNodeView() {
    return ReactNodeViewRenderer(GalleryView);
  },
});
