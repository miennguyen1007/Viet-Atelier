import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { NewsError } from "@/lib/news";

export const sessionCookie = "vietatelier-admin";
export const sessionSeconds = 60 * 60 * 24 * 14;

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Returns undefined until a usable password is set, which keeps the admin closed. */
function getPassword(): string | undefined {
  const password = process.env.ADMIN_PASSWORD;
  return password && password.length >= 10 ? password : undefined;
}

export const isAdminConfigured = () => Boolean(getPassword());

export function isPasswordCorrect(attempt: string): boolean {
  const password = getPassword();
  return Boolean(password) && timingSafeEqual(digest(attempt), digest(password!));
}

// Signed with the password, so changing it signs everyone out.
const sign = (expires: string, password: string) => createHmac("sha256", digest(`session:${password}`)).update(expires).digest("hex");

export function createSession(): string {
  const expires = String(Date.now() + sessionSeconds * 1000);
  return `${expires}.${sign(expires, getPassword()!)}`;
}

export async function isAdmin(): Promise<boolean> {
  const password = getPassword();
  const [expires, signature] = ((await cookies()).get(sessionCookie)?.value ?? "").split(".");
  if (!password || !expires || !signature || !(Number(expires) > Date.now())) return false;
  return timingSafeEqual(digest(signature), digest(sign(expires, password)));
}

/** Runs an admin request: rejects visitors and turns writer mistakes into readable messages. */
export async function adminRoute(action: () => Promise<unknown>) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Phiên đăng nhập đã hết. Hãy đăng nhập lại ở tab khác rồi thử lại." }, { status: 401 });
  try {
    return NextResponse.json(await action());
  } catch (error) {
    if (error instanceof NewsError) return NextResponse.json({ error: error.message }, { status: 400 });
    console.error("Admin request failed", error);
    return NextResponse.json({ error: "Có lỗi khi lưu. Vui lòng thử lại." }, { status: 500 });
  }
}
