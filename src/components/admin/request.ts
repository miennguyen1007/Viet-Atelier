/** Calls an admin endpoint and throws the server's readable message on failure. */
export async function adminRequest<T>(path: string, method: string, body?: unknown): Promise<T> {
  const isForm = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(`/api/admin/${path}`, {
      method,
      headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: isForm ? body : body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Không kết nối được tới website. Nội dung bạn viết vẫn còn trên màn hình, hãy thử lại.");
  }
  const result = await response.json().catch(() => ({})) as T & { error?: string };
  if (!response.ok) throw new Error(result.error ?? "Có lỗi xảy ra. Vui lòng thử lại.");
  return result;
}

export async function uploadImages(files: File[]): Promise<{ src: string; title: string }[]> {
  const images = [];
  for (const file of files) {
    const form = new FormData();
    form.append("file", file);
    const { src } = await adminRequest<{ src: string }>("media", "POST", form);
    images.push({ src, title: "" });
  }
  return images;
}

export const errorMessage = (error: unknown) => (error instanceof Error ? error.message : "Có lỗi xảy ra. Vui lòng thử lại.");
