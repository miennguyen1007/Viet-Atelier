// Prints the ZALO_CHAT_ID of whoever messages the bot. Run: npm run zalo:chat-id
import fs from "node:fs";

if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
const token = process.env.ZALO_BOT_TOKEN?.trim();
if (!token) {
  console.error("Chưa có ZALO_BOT_TOKEN trong file .env.local.");
  process.exit(1);
}

async function call(method, body) {
  const response = await fetch(`https://bot-api.zaloplatforms.com/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(40_000),
  });
  return response.json();
}

console.log("Đang chờ. Mở Zalo và nhắn một tin bất kỳ cho bot của bạn...");
const end = Date.now() + 5 * 60_000;
while (Date.now() < end) {
  let answer;
  try {
    answer = await call("getUpdates", { timeout: "30" });
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    continue;
  }
  const updates = [answer.result].flat().filter(Boolean);
  const chat = updates.map((update) => update.message).find((message) => message?.chat?.id);
  if (chat) {
    console.log(`\nTin nhắn từ: ${chat.from?.display_name ?? "?"}\nZALO_CHAT_ID=${chat.chat.id}`);
    process.exit(0);
  }
  // 408 only means nobody has written yet.
  if (!answer.ok && answer.error_code !== 408) {
    console.error(`Zalo báo lỗi ${answer.error_code}: ${answer.description}`);
    process.exit(1);
  }
}
console.error("Chưa nhận được tin nhắn nào sau 5 phút. Hãy chạy lại.");
process.exit(1);
