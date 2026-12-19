import { expect, test } from "@playwright/test";
import { HomePage } from "./pages/HomePage";
import { ProductPage } from "./pages/ProductPage";
import { ProductsPage } from "./pages/ProductsPage";

test("new visitor sees Vietnamese, a focused menu and no internal notes", async ({ page }) => {
  const homePage = new HomePage(page);
  await homePage.open("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await expect(homePage.heroHeading).toContainText("Cho những ngày");
  await expect(page.locator(".main-nav a")).toHaveText(["Trang chủ", "Về chúng tôi", "Sản phẩm", "Tin tức", "Liên hệ"]);
  await expect(page.getByText(/insight trong tài liệu|sau khi cấu hình/)).toHaveCount(0);

  await page.getByRole("link", { name: "EN", exact: true }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(homePage.heroHeading).toContainText("For the days");
  await page.reload();
  await expect(homePage.heroHeading).toContainText("For the days");
});

test("every reload of the home page shows a different scene", async ({ page }) => {
  const homePage = new HomePage(page);
  await homePage.open();
  const seen: string[] = [];
  for (let load = 0; load < 9; load += 1) {
    const source = await page.locator(".hero-visual img").getAttribute("src");
    await expect.poll(() => page.locator(".hero-visual img").evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    seen.push(source ?? "");
    await page.reload();
  }
  expect(new Set(seen).size).toBe(9);
});

test("hero is split in equal halves and the image ends level with the buttons", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const copy = await page.locator(".hero-copy").boundingBox();
  const visual = await page.locator(".hero-visual").boundingBox();
  const actions = await page.locator(".hero-actions").boundingBox();
  expect(Math.abs(copy!.width - visual!.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(visual!.y + visual!.height - (actions!.y + actions!.height))).toBeLessThanOrEqual(1);
});

for (const path of ["/", "/about", "/en", "/en/about"]) test(`${path}: each wheel turn shows one whole block on a laptop screen`, async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 705 });
  await page.goto(path);
  await page.mouse.move(700, 400);
  const blocks = page.locator(".screen");
  const visible = (index: number) => blocks.nth(index).evaluate((block) => {
    const box = block.getBoundingClientRect();
    return box.top >= 80 && box.bottom <= window.innerHeight + 2;
  });
  expect(await blocks.count()).toBe(4);
  await expect.poll(() => visible(0)).toBe(true);
  for (const index of [1, 2, 3]) {
    await page.mouse.wheel(0, 100);
    await expect.poll(() => visible(index), { message: `block ${index}` }).toBe(true);
    await page.waitForTimeout(300);
  }
  await page.mouse.wheel(0, -100);
  await expect.poll(() => visible(2)).toBe(true);
});

test("blocks share the same side margins on every page", async ({ page }) => {
  for (const width of [390, 820, 1440, 1900]) {
    await page.setViewportSize({ width, height: 900 });
    const expected = width <= 800 ? 20 : width <= 1100 ? 24 : Math.max(44, (width - 1420) / 2);
    for (const [path, selectors] of [
      ["/", [".hero-copy", ".collection-intro", ".editorial-image", ".contact-intro", ".footer-main"]],
      ["/about", [".editorial-copy", ".about-pillars", ".service-list"]],
      ["/products", [".catalog-heading h1", ".product-grid", ".catalog-enquiry h2", ".footer-main"]],
      ["/products/manh-ghep", [".detail-breadcrumb a", ".detail-gallery", ".related-section .collection-intro"]],
      ["/news", [".news-heading"]],
    ] as const) {
      await page.goto(path);
      for (const selector of selectors) {
        const left = await page.locator(selector).first().evaluate((element) => element.getBoundingClientRect().left);
        expect(Math.abs(left - expected), `${path} ${selector} at ${width}px`).toBeLessThanOrEqual(1);
      }
    }
  }
});

test("menu items are equal in width and mark the current page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/products");
  const items = page.locator(".main-nav a");
  await expect(page.locator(".main-nav a[aria-current]")).toHaveText("Products");
  const widths = await items.evaluateAll((links) => links.map((link) => Math.round(link.getBoundingClientRect().width)));
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);

  await items.filter({ hasText: "About Us" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.locator(".main-nav a[aria-current]")).toHaveText("About Us");
  await items.filter({ hasText: "Contact" }).click();
  await expect(page.locator(".main-nav a[aria-current]")).toHaveText("Contact");
});

test("company story is on the About page and the home page stays brief", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator("main h1, main h2")).toHaveText(["Chúng tôi là ai?", "Tầm nhìn", "Sứ mệnh", "Điều khác biệt", "Ý nghĩa logo", "Giá trị cốt lõi", "Phong cách thương hiệu"]);
  await page.goto("/");
  await expect(page.locator("main h1")).toContainText("Cho những ngày");
  await expect(page.getByText(/Chúng tôi là ai|Giá trị cốt lõi/)).toHaveCount(0);
});

test("About page: title is level with the image top and the text sits halfway down it", async ({ page }) => {
  for (const [width, height] of [[1440, 900], [1536, 705], [1905, 940]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/about");
    const image = (await page.locator(".about-intro .editorial-image").boundingBox())!;
    const title = (await page.locator(".about-intro h1").boundingBox())!;
    const text = (await page.locator(".about-intro p").boundingBox())!;
    expect(Math.abs(title.y - image.y)).toBeLessThanOrEqual(12);
    expect(Math.abs(text.y + text.height / 2 - (image.y + image.height / 2))).toBeLessThanOrEqual(12);
  }
});

test("text only uses the three brand colours", async ({ page }) => {
  for (const path of ["/", "/about", "/products", "/products/manh-ghep", "/news", "/admin", "/khong-co"]) {
    await page.goto(path);
    const others = await page.evaluate(() => [...document.querySelectorAll("body *")]
      .filter((element) => !element.closest("script, svg, nextjs-portal")
        && [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()))
      .filter((element) => !["rgb(31, 31, 31)", "rgb(198, 40, 40)", "rgb(248, 246, 242)"].includes(getComputedStyle(element).color))
      .map((element) => `${element.textContent} ${getComputedStyle(element).color}`));
    expect(others, path).toEqual([]);
  }
});

test("large text uses one typeface and small text uses the other, never italic", async ({ page }) => {
  for (const path of ["/", "/about", "/products", "/products/manh-ghep", "/products/dong-song", "/news"]) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    const mismatches = await page.evaluate(() => [...document.querySelectorAll("body *")]
      .filter((element) => !element.closest("script, svg, nextjs-portal")
        && [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()))
      .filter((element) => {
        const style = getComputedStyle(element);
        const expected = parseFloat(style.fontSize) >= 24 ? "Cormorant Garamond" : "Be Vietnam Pro";
        return !style.fontFamily.includes(expected) || style.fontStyle !== "normal";
      })
      .map((element) => element.textContent));
    expect(mismatches, path).toEqual([]);
  }
});

test("quotation form sends the request to the email API and confirms success", async ({ page }) => {
  let submittedPayload: Record<string, string> | undefined;
  await page.route("**/api/quotation", async (route) => {
    submittedPayload = route.request().postDataJSON() as Record<string, string>;
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });
  });

  const homePage = new HomePage(page);
  await homePage.open();
  await expect(homePage.heroHeading).toContainText("For the days");
  await expect(page.getByRole("img", { name: "VIET ATELIER" }).first()).toBeVisible();
  await expect(homePage.heroHeading).toContainText("you long to come home");

  await homePage.requestQuotation({ product: "Mảnh ghép" });
  await homePage.expectRequestSentNotice();
  expect(submittedPayload).toEqual({ name: "Demo Visitor", phone: "0900 000 000", product: "Mảnh ghép", delivery: "other", room: "bedroom" });
  await expect(page.locator('input[name="product"]')).toHaveValue("");
  await expect(page.locator('.quotation-form input[type="radio"]:checked')).toHaveCount(0);
});

test("quotation API rejects incomplete details", async ({ page }) => {
  const response = await page.request.post("/api/quotation", { data: {} });
  expect(response.status()).toBe(400);
});

test("contact section provides the tappable phone number", async ({ page }) => {
  await page.goto("/#contact");
  const phoneLink = page.getByRole("link", { name: "0901.462.897" });
  await expect(phoneLink).toHaveAttribute("href", "tel:+84901462897");
  await expect(page.getByRole("link", { name: /Zalo/ })).toHaveAttribute("href", "https://zalo.me/0901462897");
  const links = page.locator(".contact-links a");
  await expect(links).toHaveCount(5);
  expect((await links.evaluateAll((items) => items.map((item) => item.getAttribute("href")!.split(/[:/]+/).slice(0, 2).join(":")))))
    .toEqual(["tel:+84901462897", "https:zalo.me", "mailto:atelierviet@gmail.com", "https:www.facebook.com", "https:www.instagram.com"]);
  for (const width of [320, 390, 820, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(new Set(await links.evaluateAll((items) => items.map((item) => item.getBoundingClientRect().top))).size, `logos on one row at ${width}px`).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await expect(page.getByRole("link", { name: /Instagram/ })).toHaveAttribute("href", "https://www.instagram.com/vietatelier.vn/");
  await expect(page.locator(".contact-address")).toContainText("Huỳnh Tấn Phát, Nhà Bè");
  await expect(page.locator(".contact-address a")).toHaveAttribute("href", /maps\.google\.com\/\?cid=/);
  await expect(page.locator(".site-footer")).not.toContainText("©");
  await page.goto("/en/products/dong-song");
  await expect(page.locator(".spec-list")).toContainText("Anywhere in Vietnam");
});

test("empty or wrong form fields are explained in the language shown on the page", async ({ page }) => {
  let sent = false;
  await page.route("**/api/quotation", (route) => { sent = true; return route.abort(); });
  await page.goto("/#contact");
  const errors = page.locator(".field-error");
  await page.locator(".form-submit").click();
  await expect(errors).toHaveText(["Vui lòng nhập họ và tên.", "Vui lòng nhập số điện thoại.", "Vui lòng cho biết tác phẩm bạn quan tâm.", "Vui lòng chọn nơi nhận hàng.", "Vui lòng chọn phòng."]);
  await expect(page.locator('input[name="name"]')).toBeFocused();

  await page.locator('input[name="name"]').fill("Demo");
  await page.locator('input[name="phone"]').fill("12");
  await page.locator('input[name="product"]').fill("Dòng sông");
  await page.getByRole("radio", { name: "TP.HCM" }).check();
  await page.locator(".form-submit").click();
  await expect(errors).toHaveText(["Số điện thoại chưa đúng.", "Vui lòng chọn phòng."]);

  await page.goto("/en#contact");
  await page.locator(".form-submit").click();
  await expect(errors).toHaveText(["Please enter your name.", "Please enter your phone number.", "Please tell us which piece you like.", "Please choose where to deliver.", "Please choose a room."]);
  expect(sent).toBe(false);
});

test("the server requires the same details as the form", async ({ page }) => {
  const complete = { name: "Demo", phone: "0900 000 000", product: "Tranh mới", delivery: "hcm", room: "living" };
  const post = (changes: object) => page.request.post("/api/quotation", { data: { ...complete, ...changes } });
  for (const changes of [{ name: "" }, { phone: undefined }, { phone: "0900\r\n000000" }, { product: undefined }, { delivery: "moon" }, { room: undefined }, { product: "a".repeat(201) }, { roomNote: "a".repeat(121) }]) {
    expect((await post(changes)).status(), JSON.stringify(changes)).toBe(400);
  }
  // 503 means the details were accepted but no delivery is set up.
  if (!process.env.RESEND_API_KEY && !process.env.ZALO_BOT_TOKEN) expect((await post({})).status()).toBe(503);
});

test("quotation form reports a delivery failure without claiming it was sent", async ({ page }) => {
  await page.route("**/api/quotation", (route) =>
    route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "Email delivery is not configured" }) }),
  );

  const homePage = new HomePage(page);
  await homePage.open();
  await homePage.requestQuotation({ product: "Mảnh ghép" });

  await expect(homePage.quotationForm.getByRole("alert")).toContainText("could not be sent");
  await expect(homePage.quotationForm.locator('button[type="submit"]')).toBeEnabled();
});

test("product listing leads with the river and gives each artwork its own line", async ({ page }) => {
  const productsPage = new ProductsPage(page);
  await productsPage.open();
  await productsPage.expectProductCount(3);
  await expect(page.getByText("Decorative lighting")).toHaveCount(0);

  await expect(page.getByRole("searchbox")).toHaveCount(0);
  await expect(page.locator(".product-card h3")).toHaveText(["Dòng sông", "Mảnh ghép", "Điểm nhấn"]);
  await expect(page.locator(".product-card-line").first()).toContainText("a river of home");
});

for (const { slug, name } of [
  { slug: "manh-ghep", name: "Mảnh ghép" },
  { slug: "diem-nhan", name: "Điểm nhấn" },
  { slug: "dong-song", name: "Dòng sông" },
]) {
  test(`${slug}: every photo, room view and video loads`, async ({ page }) => {
    const productPage = new ProductPage(page);
    await productPage.open(slug);
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

    for (const tab of ["In a room", "Images"] as const) {
      await productPage.chooseTab(tab);
      const count = await productPage.thumbnails.count();
      expect(count).toBeGreaterThan(2);
      for (let index = 0; index < count; index += 1) {
        await productPage.thumbnails.nth(index).click();
        await productPage.expectStageImageLoaded();
        if (await productPage.nightButton.isVisible()) {
          await productPage.nightButton.click();
          await expect(productPage.stageImage).toHaveAttribute("src", /-night/);
          await productPage.expectStageImageLoaded();
          await productPage.dayButton.click();
        }
      }
    }

    await productPage.chooseTab("Video");
    await expect.poll(() => productPage.video.evaluate((video: HTMLVideoElement) => video.readyState)).toBeGreaterThanOrEqual(2);
  });
}

test("gallery opens on room views and the story sits under the name", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await new ProductPage(page).open("manh-ghep", "vi");
  await expect(page.locator(".gallery-tabs button")).toHaveText(["Phối cảnh", "Hình ảnh", "Video"]);
  await expect(page.locator(".gallery-tabs button[aria-pressed=true]")).toHaveText("Phối cảnh");
  await expect(page.locator(".detail-price")).toContainText("2.790.000đ");
  await expect(page.locator(".detail-price + p")).toContainText("Những mảnh ghép gỗ, có mảnh nằm ngang");
  await expect(page.getByText("Những mảnh ghép gỗ, có mảnh nằm ngang")).toHaveCount(1);
  await expect(page.getByText(/Một chút tĩnh lặng/)).toBeHidden();
  await page.getByRole("button", { name: "Đọc tiếp" }).click();
  await expect(page.getByText(/Một chút tĩnh lặng/)).toBeVisible();
});

test("every page has its own title, address, language versions and share picture", async ({ page }) => {
  const titles = new Set<string>();
  const paths = ["/", "/about", "/products", "/products/dong-song", "/products/manh-ghep", "/products/diem-nhan", "/news", "/chinh-sach"];
  const english = (path: string) => path === "/" ? "/en" : path === "/chinh-sach" ? "/en/policies" : `/en${path}`;
  for (const [vietnamese, path] of paths.flatMap((path) => [[path, path], [path, english(path)]])) {
    await page.goto(path);
    titles.add(await page.title());
    const pathOf = async (selector: string) => new URL((await page.locator(selector).getAttribute("href"))!).pathname;
    expect(await pathOf('link[rel="canonical"]')).toBe(path);
    expect(await pathOf('link[hreflang="vi"]')).toBe(vietnamese);
    expect(await pathOf('link[hreflang="en"]')).toBe(english(vietnamese));
    // Searches in other languages land on the Vietnamese page.
    expect(await pathOf('link[hreflang="x-default"]')).toBe(vietnamese);
    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect((await page.request.get(new URL(image!).pathname)).headers()["content-type"], path).toBe("image/jpeg");
  }
  expect(titles.size).toBe(paths.length * 2);
});

test("search engines get a sitemap, robots file, icons and facts about each artwork", async ({ page, request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /admin");
  expect(robots).toContain("/sitemap.xml");

  const sitemap = await (await request.get("/sitemap.xml")).text();
  const addresses = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
  expect(addresses).toContain("/en/products/dong-song");
  for (const address of addresses) expect((await request.get(address)).status(), address).toBe(200);

  await page.goto("/products/dong-song");
  for (const rel of ["icon", "apple-touch-icon"]) {
    const icon = await page.locator(`link[rel="${rel}"]`).first().getAttribute("href");
    expect((await request.get(icon!)).status()).toBe(200);
  }
  const readData = async () => (await page.locator('script[type="application/ld+json"]').allTextContents()).map((text) => JSON.parse(text));
  const product = (await readData()).flatMap((data) => data["@graph"] ?? []).find((item) => item["@type"] === "Product");
  expect(product.name).toBe("Tranh gỗ nổi khối Dòng sông");
  await expect(page.locator("h1")).toHaveText(product.name);
  expect(product.size).toEqual(["900 × 600 × 30 mm"]);
  expect(product.offers).toMatchObject({ "@type": "Offer", price: 1890000, priceCurrency: "VND", availability: "https://schema.org/MadeToOrder" });
  await page.goto("/products/manh-ghep");
  expect((await readData()).flatMap((data) => data["@graph"] ?? []).find((item) => item["@type"] === "Product").offers).toMatchObject({ "@type": "AggregateOffer", lowPrice: 2790000, highPrice: 4490000 });
  await page.goto("/products/dong-song");
  for (const image of product.image) expect((await request.get(new URL(image).pathname)).status()).toBe(200);

  // Search engines may only be told what visitors can read too.
  await page.goto("/products");
  const faq = (await readData()).find((data) => data["@type"] === "FAQPage");
  await expect(page.locator(".faq-section h3")).toHaveText(faq.mainEntity.map((item: { name: string }) => item.name));
  await expect(page.locator(".faq-section p")).toHaveText(faq.mainEntity.map((item: { acceptedAnswer: { text: string } }) => item.acceptedAnswer.text));
});

test("switching language keeps the page and the chosen product", async ({ page }) => {
  await page.goto("/products/dong-song");
  await page.getByRole("link", { name: "EN", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/products\/dong-song$/);
  await page.goto("/en?product=dong-song#contact");
  await page.getByRole("link", { name: "VI", exact: true }).click();
  await expect(page).toHaveURL(/\/\?product=dong-song#contact$/);
  await expect(page.locator('input[name="product"]')).toHaveValue("Dòng sông");
});

test("unknown addresses show a not-found page in the right language", async ({ page }) => {
  for (const [path, text] of [["/khong-co", "Không tìm thấy trang này"], ["/products/khong-co", "Không tìm thấy trang này"], ["/en/unknown", "This page could not be found"]]) {
    expect((await page.goto(path))?.status(), path).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(text);
  }
});

test("choosing a size updates the specifications and quotation link", async ({ page }) => {
  const productPage = new ProductPage(page);
  await productPage.open("manh-ghep");
  await expect(page.getByText("900 × 600 × 35 mm")).toBeVisible();
  await expect(productPage.quotationLink).toHaveAttribute("href", "/en?product=manh-ghep&variant=m-cream-moss#contact");

  await page.getByRole("radio", { name: /1200 × 800 mm/ }).check();
  await expect(page.getByText("1200 × 800 × 35 mm")).toBeVisible();
  await expect(productPage.quotationLink).toHaveAttribute("href", "/en?product=manh-ghep&variant=l-cream-moss#contact");
});

test("an option with a single value is information, not a selector", async ({ page }) => {
  await new ProductPage(page).open("dong-song");
  await expect(page.locator(".option-single")).toHaveCount(1);
  await expect(page.getByRole("radio")).toHaveCount(2);
});

test("a version without its own photos shows an empty frame, never another version's photos", async ({ page }) => {
  await new ProductPage(page).open("dong-song", "vi");
  await expect(page.locator(".gallery-stage img")).toHaveCount(1);
  await page.getByLabel(/Xanh cây cỏ/).check({ force: true });
  await expect(page.locator(".gallery-empty")).toBeVisible();
  await expect(page.locator(".detail-gallery img")).toHaveCount(0);
});

test("the sales policy is linked from the footer, the products and each product page", async ({ page }) => {
  for (const path of ["/products", "/products/manh-ghep"]) {
    await page.goto(path);
    await page.getByRole("link", { name: /Xem chính sách đặt hàng, giao hàng, bảo hành/ }).click();
    await expect(page).toHaveURL(/\/chinh-sach$/);
  }
  await expect(page.locator("h1")).toHaveText("Chính sách bán hàng");
  await expect(page.locator(".news-text h2")).toHaveCount(10);
  await expect(page.locator("footer").getByRole("link", { name: "Chính sách bán hàng" })).toHaveAttribute("href", "/chinh-sach");
  await page.getByRole("link", { name: "EN", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/policies$/);
  await expect(page.locator("h1")).toHaveText("Sales policy");
});

test("image opens full screen, moves with the arrow keys and closes with Escape", async ({ page }) => {
  const productPage = new ProductPage(page);
  await productPage.open("diem-nhan");
  await productPage.chooseTab("Images");
  await page.getByRole("button", { name: "Enlarge image" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Front view");
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toContainText("Angled view, left");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("quotation request carries the selected product and options", async ({ page }) => {
  let submittedPayload: Record<string, string> | undefined;
  await page.route("**/api/quotation", async (route) => {
    submittedPayload = route.request().postDataJSON() as Record<string, string>;
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });
  });
  await page.goto("/en?product=manh-ghep&variant=l-cream-moss#contact");
  await expect(page.locator('input[name="product"]')).toHaveValue("Mảnh ghép 1200 × 800 mm · Cream + moss green");

  const homePage = new HomePage(page);
  await homePage.requestQuotation({ message: "Above the sofa." });
  await homePage.expectRequestSentNotice();
  expect(submittedPayload).toMatchObject({ product: "Mảnh ghép 1200 × 800 mm · Cream + moss green", message: "Above the sofa." });
});

test("another room can be described, and that field is optional", async ({ page }) => {
  let payload: Record<string, string> = {};
  await page.route("**/api/quotation", async (route) => {
    payload = route.request().postDataJSON();
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });
  });
  await page.goto("/#contact");
  const note = page.locator('input[name="roomNote"]');
  await expect(note).toHaveCount(0);
  await page.locator('input[name="name"]').fill("Demo");
  await page.locator('input[name="phone"]').fill("0900 000 000");
  await page.locator('input[name="product"]').fill("Tranh mới");
  await page.getByRole("radio", { name: "TP.HCM" }).check();
  await page.getByRole("radio", { name: "Khác", exact: true }).check();
  await note.fill("Hành lang");
  await page.locator(".form-submit").click();
  await expect(page.getByRole("status")).toBeVisible();
  expect(payload).toMatchObject({ room: "other", roomNote: "Hành lang" });
  await expect(note).toHaveCount(0);

  await page.getByRole("radio", { name: "Khác", exact: true }).check();
  await page.locator(".form-submit").click();
  await expect(page.locator(".field-error")).toHaveCount(4);
  await page.getByRole("radio", { name: "Ngủ" }).check();
  await expect(note).toHaveCount(0);
});

for (const path of ["/", "/about", "/products", "/products/manh-ghep", "/news", "/en", "/en/products", "/en/products/manh-ghep"]) {
  for (const width of [390, 820, 1280, 1440]) {
    test(`${path} at ${width}px: readable text and no sideways scroll`, async ({ page }) => {
          await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const smallText = await page.evaluate(() => [...document.querySelectorAll("body *")]
        .filter((element) => !element.closest("svg, nextjs-portal, script")
          && [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim())
          && parseFloat(getComputedStyle(element).fontSize) < 13)
        .map((element) => element.textContent));
      expect(smallText).toEqual([]);

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
}

test("mobile navigation opens and the product page fits the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const homePage = new HomePage(page);
  await homePage.open();
  await homePage.openMobileMenu();
  await page.getByRole("link", { name: "Products", exact: true }).click();
  await expect(page).toHaveURL(/\/products$/);
  const documentWidth = await page.locator("body").evaluate((body) => body.scrollWidth);
  expect(documentWidth).toBeLessThanOrEqual(390);
});
