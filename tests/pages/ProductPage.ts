import { expect, type Locator, type Page } from "@playwright/test";

export class ProductPage {
  readonly page: Page;
  readonly stageImage: Locator;
  readonly thumbnails: Locator;
  readonly video: Locator;
  readonly dayButton: Locator;
  readonly nightButton: Locator;
  readonly quotationLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.stageImage = page.locator(".gallery-stage img");
    this.thumbnails = page.locator(".detail-thumbnails button");
    this.video = page.locator(".gallery-stage video");
    this.dayButton = page.getByRole("button", { name: "Day", exact: true });
    this.nightButton = page.getByRole("button", { name: "Night", exact: true });
    this.quotationLink = page.getByRole("link", { name: /Ask about this piece/ });
  }

  async open(slug: string, language: "en" | "vi" = "en") {
    await this.page.goto(`${language === "en" ? "/en" : ""}/products/${slug}`);
  }

  async chooseTab(name: "In a room" | "Images" | "Video") {
    await this.page.getByRole("button", { name, exact: true }).click();
  }

  async expectStageImageLoaded() {
    await expect.poll(() => this.stageImage.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  }
}
