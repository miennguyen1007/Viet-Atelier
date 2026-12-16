import { NextResponse } from "next/server";
import { createSession, isPasswordCorrect, sessionCookie, sessionSeconds } from "@/lib/admin";

const maxFailures = 10;
const windowMs = 15 * 60 * 1000;
let failures: number[] = [];

export async function POST(request: Request) {
  failures = failures.filter((time) => time > Date.now() - windowMs);
  if (failures.length >= maxFailures) {
    return NextResponse.json({ error: "Sai mật khẩu quá nhiều lần. Vui lòng thử lại sau 15 phút." }, { status: 429 });
  }
  const body = await request.json().catch(() => null) as { password?: unknown } | null;
  if (typeof body?.password !== "string" || !isPasswordCorrect(body.password)) {
    failures.push(Date.now());
    return NextResponse.json({ error: "Mật khẩu chưa đúng." }, { status: 401 });
  }
  failures = [];
  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookie, createSession(), {
    httpOnly: true,
    maxAge: sessionSeconds,
    path: "/",
    sameSite: "lax",
    secure: request.headers.get("x-forwarded-proto") === "https",
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(sessionCookie);
  return response;
}
