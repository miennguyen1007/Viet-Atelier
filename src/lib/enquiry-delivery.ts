type Channel = { name: string; send: (text: string) => Promise<void> };

async function post(url: string, body: object, headers: Record<string, string> = {}): Promise<Response> {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
}

function emailChannel(): Channel | undefined {
  const { RESEND_API_KEY: apiKey, QUOTATION_TO_EMAIL: recipient, QUOTATION_FROM_EMAIL: sender } = process.env;
  if (!apiKey || !recipient || !sender) return undefined;
  return {
    name: "email",
    async send(text) {
      const response = await post(
        "https://api.resend.com/emails",
        { from: `VIET ATELIER <${sender}>`, to: [recipient], subject: "Khách gửi lời nhắn — VIET ATELIER", text },
        { Authorization: `Bearer ${apiKey}` },
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    },
  };
}

/** A Zalo Bot message holds at most this many characters. */
const zaloTextLimit = 2000;

/** One channel per person, so a wrong id does not stop the others. */
function zaloChannels(): Channel[] {
  const token = process.env.ZALO_BOT_TOKEN?.trim();
  const chatIds = (process.env.ZALO_CHAT_ID ?? "").split(",").map((id) => id.trim()).filter(Boolean);
  if (!token) return [];
  return chatIds.map((chatId, index) => ({
    name: `Zalo ${index + 1}`,
    async send(text) {
      const short = text.length > zaloTextLimit ? `${text.slice(0, zaloTextLimit - 1)}…` : text;
      const response = await post(`https://bot-api.zaloplatforms.com/bot${token}/sendMessage`, { chat_id: chatId, text: short });
      // Zalo reports refusals in the body, so the HTTP status alone is not enough.
      const result = await response.json().catch(() => undefined) as { ok?: boolean; error_code?: number; description?: string } | undefined;
      if (!response.ok || !result?.ok) throw new Error(`HTTP ${response.status}, code ${result?.error_code}: ${result?.description}`);
    },
  }));
}

/**
 * Sends the enquiry to every channel that is set up, at the same time.
 * One delivery is enough for the visitor: the team has the message. Failures are logged without keys or visitor details.
 */
export async function deliverEnquiry(text: string): Promise<"sent" | "failed" | "not-configured"> {
  const email = emailChannel();
  const channels = [...(email ? [email] : []), ...zaloChannels()];
  if (!channels.length) return "not-configured";

  const results = await Promise.allSettled(channels.map((channel) => channel.send(text)));
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      console.error(`Enquiry not delivered by ${channels[index].name}: ${result.reason instanceof Error ? result.reason.message : "unknown error"}`);
    }
  });
  return results.some((result) => result.status === "fulfilled") ? "sent" : "failed";
}
