import { expect, type Locator, type Page } from "@playwright/test";

export class ProductsPage {
  readonly page: Page;
  readonly productCards: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productCards = page.getByTestId("product-card");
  }

  async open() {
    await this.page.goto("/en/products");
  }

  async expectProductCount(count: number) {
    await expect(this.productCards).toHaveCount(count);
  }
}
