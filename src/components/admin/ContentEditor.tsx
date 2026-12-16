"use client";

import { EditorContent, useEditor, type Editor, type JSONContent } from "@tiptap/react";
import { Placeholder } from "@tiptap/extensions";
import StarterKit from "@tiptap/starter-kit";
import { useRef, useState, type FormEvent } from "react";
import { FilePicker } from "@/components/admin/FilePicker";
import { GalleryNode } from "@/components/admin/GalleryNode";
import { errorMessage, uploadImages } from "@/components/admin/request";
import type { NewsNode } from "@/lib/news-types";

type Props = { content: NewsNode; onChange: (content: NewsNode) => void };

const imagesIn = (list?: FileList | null) => [...(list ?? [])].filter((file) => file.type.startsWith("image/"));

export function ContentEditor({ content, onChange }: Props) {
  const [message, setMessage] = useState("");
  const [link, setLink] = useState<string>();
  const instance = useRef<Editor | null>(null);

  async function insertImages(files: File[], position?: number) {
    setMessage("Đang tải ảnh lên…");
    try {
      const images = await uploadImages(files);
      const editor = instance.current;
      // Inserted after the selection, so a selected gallery is never replaced.
      const at = position ?? editor?.state.selection.to ?? 0;
      editor?.chain().focus().insertContentAt(at, [{ type: "gallery", attrs: { images } }, { type: "paragraph" }]).run();
      setMessage("");
    } catch (error) {
      setMessage(errorMessage(error));
    }
  }

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        code: false,
        codeBlock: false,
        heading: { levels: [2, 3] },
        link: { openOnClick: false, defaultProtocol: "https" },
      }),
      Placeholder.configure({ placeholder: "Viết nội dung bài ở đây. Có thể kéo ảnh từ máy thả vào bài." }),
      GalleryNode,
    ],
    content: content as JSONContent,
    editorProps: {
      attributes: { "aria-label": "Nội dung bài viết", "aria-multiline": "true", class: "news-text", role: "textbox" },
      handlePaste: (_view, event) => {
        const files = imagesIn(event.clipboardData?.files);
        // Text copied from Word also carries a picture of itself; keep the text.
        if (files.length === 0 || event.clipboardData?.getData("text/plain")) return false;
        void insertImages(files);
        return true;
      },
      handleDrop: (view, event) => {
        const files = imagesIn(event.dataTransfer?.files);
        if (files.length === 0) return false;
        event.preventDefault();
        void insertImages(files, view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos);
        return true;
      },
    },
    onCreate: ({ editor: created }) => { instance.current = created; },
    onUpdate: ({ editor: updated }) => onChange(updated.getJSON() as NewsNode),
  });

  if (!editor) return <p>Đang mở trình soạn thảo…</p>;

  const run = () => editor.chain().focus();

  function applyLink(event: FormEvent) {
    event.preventDefault();
    const typed = (link ?? "").trim();
    const href = /^(https?:|mailto:|tel:|\/|#)/i.test(typed) ? typed : `https://${typed}`;
    if (!typed) run().extendMarkRange("link").unsetLink().run();
    else if (editor!.state.selection.empty && !editor!.isActive("link")) run().insertContent({ type: "text", text: typed, marks: [{ type: "link", attrs: { href } }] }).run();
    else run().extendMarkRange("link").setLink({ href }).run();
    setLink(undefined);
  }

  const tool = (label: string, face: string, active: boolean, action: () => void, disabled = false) => (
    <button aria-label={label} aria-pressed={active} disabled={disabled} onClick={action} onMouseDown={(event) => event.preventDefault()} title={label} type="button">{face}</button>
  );

  return (
    <>
      <div aria-label="Định dạng" className="admin-toolbar" role="toolbar">
        <select
          aria-label="Kiểu chữ"
          onChange={(event) => (event.target.value === "p" ? run().setParagraph().run() : run().setHeading({ level: Number(event.target.value) as 2 | 3 }).run())}
          value={editor.isActive("heading", { level: 2 }) ? "2" : editor.isActive("heading", { level: 3 }) ? "3" : "p"}
        >
          <option value="p">Đoạn văn</option>
          <option value="2">Tiêu đề lớn</option>
          <option value="3">Tiêu đề nhỏ</option>
        </select>
        {tool("Chữ đậm", "B", editor.isActive("bold"), () => run().toggleBold().run())}
        {tool("Chữ nghiêng", "I", editor.isActive("italic"), () => run().toggleItalic().run())}
        {tool("Gạch chân", "U", editor.isActive("underline"), () => run().toggleUnderline().run())}
        {tool("Danh sách chấm", "• Danh sách", editor.isActive("bulletList"), () => run().toggleBulletList().run())}
        {tool("Danh sách số", "1. Danh sách", editor.isActive("orderedList"), () => run().toggleOrderedList().run())}
        {tool("Trích dẫn", "Trích dẫn", editor.isActive("blockquote"), () => run().toggleBlockquote().run())}
        {tool("Chèn đường dẫn", "Đường dẫn", editor.isActive("link"), () => setLink(link === undefined ? String(editor.getAttributes("link").href ?? "") : undefined))}
        {tool("Đường kẻ ngang", "Kẻ ngang", false, () => run().setHorizontalRule().run())}
        <FilePicker multiple onFiles={(files) => void insertImages(files)}>Thêm ảnh / bộ ảnh</FilePicker>
        {tool("Hoàn tác", "↶", false, () => run().undo().run(), !editor.can().undo())}
        {tool("Làm lại", "↷", false, () => run().redo().run(), !editor.can().redo())}
      </div>
      {link !== undefined && (
        <form className="admin-link" onSubmit={applyLink}>
          <label htmlFor="admin-link">Địa chỉ</label>
          <input autoFocus id="admin-link" onChange={(event) => setLink(event.target.value)} placeholder="https://… hoặc /products" value={link} />
          <button type="submit">{link.trim() ? "Gắn" : "Bỏ đường dẫn"}</button>
          <button onClick={() => setLink(undefined)} type="button">Huỷ</button>
        </form>
      )}
      {message && <p className="admin-message" role="status">{message}</p>}
      <EditorContent className="admin-content" editor={editor} />
    </>
  );
}
