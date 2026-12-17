import { expect, type Locator, type Page } from "@playwright/test";

export class HomePage {
  readonly page: Page;
  readonly heroHeading: Locator;
  readonly quotationForm: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heroHeading = page.locator(".hero h1");
    this.quotationForm = page.locator(".quotation-form");
  }

  /** English by default; pass "/" for Vietnamese. */
  async open(address = "/en") {
    await this.page.goto(address);
  }

  /** Leave the product out when the page has already chosen it. */
  async requestQuotation({ product, message }: { product?: string; message?: string } = {}) {
    const form = this.quotationForm;
    await form.locator('input[name="name"]').fill("Demo Visitor");
    await form.locator('input[name="phone"]').fill("0900 000 000");
    if (product) await form.getByRole("radio", { name: product }).check();
    await form.getByRole("radio", { name: "Other province" }).check();
    await form.getByRole("radio", { name: "Bedroom" }).check();
    if (message) await form.locator('textarea[name="message"]').fill(message);
    await form.locator('button[type="submit"]').click();
  }

  async expectRequestSentNotice() {
    const notice = this.quotationForm.getByRole("status");
    await expect(notice).toBeVisible();
    await expect(notice).toContainText(/đã được gửi|has been sent/);
  }

  async openMobileMenu() {
    await this.page.getByRole("button", { name: /Mở menu|Open menu/ }).click();
  }
}
