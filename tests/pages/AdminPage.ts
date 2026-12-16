import { type Locator, type Page } from "@playwright/test";

export class AdminPage {
  readonly page: Page;
  readonly title: Locator;
  readonly body: Locator;
  readonly notice: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole("textbox", { name: "Tiêu đề bài viết" });
    this.body = page.getByRole("textbox", { name: "Nội dung bài viết" });
    this.notice = page.locator(".admin-topbar p");
  }

  async signIn(password: string) {
    await this.page.goto("/admin");
    await this.page.getByLabel("Mật khẩu").fill(password);
    await this.page.getByRole("button", { name: "Đăng nhập" }).click();
  }

  async startPost() {
    await this.page.getByRole("link", { name: "Viết bài mới" }).click();
    await this.body.waitFor();
  }

  async addImages(files: string[]) {
    await this.page.locator(".admin-toolbar input[type=file]").setInputFiles(files);
    await this.page.locator(".admin-gallery figure").nth(files.length - 1).waitFor();
  }

  button(name: string) {
    return this.page.getByRole("button", { name, exact: true });
  }

  row(title: string) {
    return this.page.locator(".admin-rows li").filter({ hasText: title });
  }
}
