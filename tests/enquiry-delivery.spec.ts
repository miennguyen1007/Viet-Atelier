import { expect, test } from "@playwright/test";
import { POST } from "../src/app/api/quotation/route";

// The route is called directly with a stand-in for the network: nothing is really sent.
const settings = { RESEND_API_KEY: "re_test", QUOTATION_TO_EMAIL: "team@example.com", QUOTATION_FROM_EMAIL: "web@example.com", ZALO_BOT_TOKEN: "1:secret", ZALO_CHAT_ID: "anna, binh" };
const enquiry = { name: "Demo", phone: "0900 000 000", product: "Mảnh ghép — 1200 × 800 mm", delivery: "other", room: "other", roomNote: "Hành lang", message: "Xin chào" };

type Sent = { url: string; body: { chat_id?: string; to?: string[]; text: string } };

async function submit(answer: (url: string) => Response, overrides: Partial<Record<keyof typeof settings, string>> = {}, changes = {}) {
  const before = { fetch: globalThis.fetch, env: { ...process.env }, error: console.error };
  const sent: Sent[] = [];
  const log: string[] = [];
  Object.assign(process.env, settings, overrides);
  console.error = (...parts) => { log.push(parts.join(" ")); };
  globalThis.fetch = async (url, init) => {
    sent.push({ url: String(url), body: JSON.parse(String(init?.body)) });
    return answer(String(url));
  };
  try {
    const response = await POST(new Request("http://localhost/api/quotation", { method: "POST", body: JSON.stringify({ ...enquiry, ...changes }) }));
    return { status: response.status, sent, log: log.join("\n") };
  } finally {
    globalThis.fetch = before.fetch;
    process.env = before.env;
    console.error = before.error;
  }
}

const isZalo = (url: string) => url.includes("zaloplatforms");
const works = () => Response.json({ ok: true });
const zaloRefuses = (url: string) => (isZalo(url) ? Response.json({ ok: false, error_code: 410, description: "invalid chat_id" }) : works());
const emailRefuses = (url: string) => (isZalo(url) ? works() : new Response("", { status: 500 }));

test("an enquiry goes to the email and to everyone on Zalo with the same text", async () => {
  const { status, sent } = await submit(works);
  expect(status).toBe(200);
  expect(sent.map((item) => item.body.chat_id ?? item.body.to?.[0])).toEqual(["team@example.com", "anna", "binh"]);
  expect(new Set(sent.map((item) => item.body.text)).size).toBe(1);
  for (const detail of ["Demo", "0900 000 000", "Mảnh ghép — 1200 × 800 mm", "Tỉnh khác", "Khác (Hành lang)", "Xin chào"]) expect(sent[0].body.text).toContain(detail);
});

test("one working channel is enough, and failures are logged without keys", async () => {
  const zaloDown = await submit(zaloRefuses);
  expect(zaloDown.status).toBe(200);
  expect(zaloDown.log).toContain("invalid chat_id");
  expect(zaloDown.log).not.toContain("secret");
  expect((await submit(emailRefuses)).status).toBe(200);
  expect((await submit(() => new Response("", { status: 500 }))).status).toBe(502);
});

test("each channel works without the other, and a long message fits Zalo", async () => {
  expect((await submit(works, { ZALO_BOT_TOKEN: "" })).sent).toHaveLength(1);
  expect((await submit(works, { RESEND_API_KEY: "" })).sent).toHaveLength(2);
  expect((await submit(works, { RESEND_API_KEY: "", ZALO_CHAT_ID: "" })).status).toBe(503);
  const { sent } = await submit(works, {}, { message: "a".repeat(4000) });
  expect(sent[0].body.text.length).toBeGreaterThan(4000);
  expect(sent[1].body.text).toHaveLength(2000);
});
