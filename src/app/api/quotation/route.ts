import { NextResponse } from "next/server";
import { isPhone } from "@/lib/contact-check";
import { deliveryChoices, roomChoices } from "@/lib/enquiry";
import { deliverEnquiry } from "@/lib/enquiry-delivery";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const data = payload as Record<string, unknown>;
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const phone = typeof data.phone === "string" ? data.phone.trim() : "";
  const message = typeof data.message === "string" ? data.message.trim() : "";
  const delivery = deliveryChoices.find((choice) => choice.id === data.delivery);
  const room = roomChoices.find((choice) => choice.id === data.room);
  const product = typeof data.product === "string" ? data.product.trim() : "";
  const roomNote = typeof data.roomNote === "string" ? data.roomNote.trim() : "";

  if (
    name.length < 1 ||
    name.length > 120 ||
    !isPhone(phone) ||
    product.length < 1 ||
    product.length > 200 ||
    roomNote.length > 120 ||
    !delivery ||
    !room ||
    message.length > 5000
  ) {
    return NextResponse.json({ error: "Please check the submitted details" }, { status: 400 });
  }

  const outcome = await deliverEnquiry([
    "KHÁCH GỬI LỜI NHẮN TRÊN WEBSITE",
    "",
    `Họ tên: ${name}`,
    `Điện thoại / Zalo: ${phone}`,
    `Tác phẩm: ${product}`,
    `Nhận hàng: ${delivery.label.vi}`,
    `Treo ở phòng: ${room.label.vi}${room.id === "other" && roomNote ? ` (${roomNote})` : ""}`,
    ...(message ? ["", "Lời nhắn:", message] : []),
  ].join("\n"));

  if (outcome === "not-configured") return NextResponse.json({ error: "Delivery is not configured" }, { status: 503 });
  if (outcome === "failed") return NextResponse.json({ error: "Delivery failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
