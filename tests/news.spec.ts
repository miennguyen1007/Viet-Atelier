import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { AdminPage } from "./pages/AdminPage";

const password = process.env.ADMIN_PASSWORD ?? "";
const mediaFolder = path.resolve("content/news/media");
const photo = (name: string) => path.resolve("public/images/products/manh-ghep", name);
const listMedia = () => (fs.existsSync(mediaFolder) ? fs.readdirSync(mediaFolder) : []);

test("news opens from the menu", async ({ page }) => {
  await page.goto("/");
  await page.locator(".main-nav").getByRole("link", { name: "Tin tức" }).click();
  await expect(page).toHaveURL(/\/news$/);
  await expect(page.getByRole("heading", { level: 1, name: "Tin tức" })).toBeVisible();
  await expect(page.locator(".news-admin-bar")).toHaveCount(0);
});

test("unknown news address returns 404", async ({ page }) => {
  expect((await page.goto("/news/khong-co-bai-nay"))?.status()).toBe(404);
});

test("visitors cannot reach the admin or change posts", async ({ page }) => {
  for (const address of ["/admin", "/admin/new", "/admin/posts/mot-dong-song-de-nho-ve"]) {
    await page.goto(address);
    await expect(page.getByLabel("Mật khẩu")).toBeVisible();
    await expect(page.locator(".admin-list, .admin-editor")).toHaveCount(0);
  }
  for (const address of ["/api/admin/posts", "/api/admin/media"]) {
    expect((await page.request.post(address, { data: {} })).status()).toBe(401);
  }
  expect((await page.request.delete("/api/admin/posts", { data: { slug: "mot-dong-song-de-nho-ve" } })).status()).toBe(401);
  const forged = { Cookie: `vietatelier-admin=${Date.now() + 1e9}.${"a".repeat(64)}` };
  expect((await page.request.patch("/api/admin/posts", { data: {}, headers: forged })).status()).toBe(401);

  await page.goto("/admin");
  await page.getByLabel("Mật khẩu").fill("mat-khau-sai");
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page.locator(".admin-error")).toHaveText("Mật khẩu chưa đúng.");
});

test("a writer drafts, previews, publishes, edits, unpublishes and deletes a post", async ({ page, browser }) => {
  test.skip(!password, "ADMIN_PASSWORD is not set in .env.local");
  test.setTimeout(120_000);
  const title = `Bài kiểm thử Đăng tin ${Date.now()}`;
  const slug = title.replace("Bài kiểm thử Đăng tin ", "bai-kiem-thu-dang-tin-");
  const mediaBefore = listMedia();
  const visitor = await (await browser.newContext()).newPage();
  const admin = new AdminPage(page);

  try {
    await admin.signIn(password);
    await admin.startPost();

    // An unfinished post is refused with a reason.
    await admin.button("Đăng bài").click();
    await expect(admin.notice).toContainText("cần có tiêu đề");

    await admin.title.fill(title);
    await admin.body.click();
    await page.getByLabel("Kiểu chữ").selectOption("2");
    await page.keyboard.type("Mục đầu tiên");
    await page.keyboard.press("Enter");
    await page.keyboard.type("Một đoạn ");
    await admin.button("Chữ đậm").click();
    await page.keyboard.type("in đậm");
    await admin.addImages([photo("front.webp"), photo("sofa-day.webp")]);
    await page.getByLabel("Tiêu đề ảnh 1").fill("Chính diện");
    await page.getByLabel("Tiêu đề ảnh 2").fill("Trên ghế sofa");

    // Preview: the writer sees it, visitors do not.
    const popup = page.waitForEvent("popup");
    await admin.button("Xem trước").click();
    const preview = await popup;
    await expect(preview).toHaveURL(new RegExp(`/news/${slug}$`));
    await expect(preview.locator(".news-admin-bar")).toContainText("chưa hiện với khách");
    expect((await visitor.goto(`/news/${slug}`))?.status()).toBe(404);

    await admin.button("Đăng bài").click();
    await expect(admin.notice).toHaveText("Bài đã hiện trên trang Tin tức.");
    await visitor.goto("/news");
    await visitor.getByRole("heading", { name: title }).click();
    await expect(visitor.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(visitor.getByRole("heading", { level: 2, name: "Mục đầu tiên" })).toBeVisible();
    await expect(visitor.locator(".news-text strong")).toHaveText("in đậm");
    await expect(visitor.locator(".news-gallery figcaption")).toHaveText(["Chính diện", "Trên ghế sofa"]);
    for (const image of await visitor.locator(".news-cover img, .news-gallery img").all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
    }

    // The gallery opens full screen and moves with the arrow keys.
    await visitor.getByRole("button", { name: "Phóng to: Chính diện" }).click();
    await visitor.keyboard.press("ArrowRight");
    await expect(visitor.getByRole("dialog")).toContainText("Trên ghế sofa");
    await visitor.keyboard.press("Escape");

    // Reopening the post keeps the content; an update shows at once.
    await page.goto(`/admin/posts/${slug}`);
    await expect(page.getByLabel("Tiêu đề ảnh 2")).toHaveValue("Trên ghế sofa");
    await admin.title.fill(`${title} đã sửa`);
    await admin.button("Cập nhật").click();
    await expect(admin.notice).toHaveText("Bài đã hiện trên trang Tin tức.");
    await visitor.reload();
    await expect(visitor.getByRole("heading", { level: 1 })).toHaveText(`${title} đã sửa`);

    for (const width of [390, 820, 1440]) {
      await visitor.setViewportSize({ width, height: 900 });
      expect(await visitor.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }

    await page.goto("/admin");
    await admin.row(title).getByRole("button", { name: "Gỡ bài" }).click();
    await expect(admin.row(title)).toContainText("Bản nháp");
    expect((await visitor.reload())?.status()).toBe(404);

    await admin.row(title).getByRole("button", { name: "Bỏ vào thùng rác" }).click();
    await page.getByRole("button", { name: /^Thùng rác/ }).click();
    await admin.row(title).getByRole("button", { name: "Xoá hẳn" }).click();
    await admin.row(title).getByRole("button", { name: "Bấm lần nữa để xoá hẳn" }).click();
    await expect(admin.row(title)).toHaveCount(0);
  } finally {
    fs.rmSync(path.resolve("content/news", `${slug}.json`), { force: true });
    for (const file of listMedia().filter((name) => !mediaBefore.includes(name))) fs.rmSync(path.join(mediaFolder, file));
    await visitor.context().close();
  }
});
