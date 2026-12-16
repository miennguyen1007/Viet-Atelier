import type { ReactNode } from "react";

/** A file input that looks like the buttons next to it. */
export function FilePicker({ children, multiple, onFiles }: { children: ReactNode; multiple?: boolean; onFiles: (files: File[]) => void }) {
  return (
    <label className="admin-file">
      <input
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple={multiple}
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = "";
          if (files.length > 0) onFiles(files);
        }}
        type="file"
      />
      <span>{children}</span>
    </label>
  );
}
