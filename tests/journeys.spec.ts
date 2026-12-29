import { test, expect, type Page } from "@playwright/test";
import { visitDates } from "../lib/finance";
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  page.setDefaultTimeout(11000);
  const found: string[] = [];
  errors.set(page, found);
  page.on("pageerror", (e) => found.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") found.push(m.text());
  });
});
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([]);
});
test("2 BHK rental, keyboard search, save, reload and recent history", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".tabs").getByText("Rent", { exact: true }).click();
  await page.locator("[data-field='0']").click();
  await page.getByRole("combobox").fill("new");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.locator("[data-field='3']").click();
  await button(page, "2 BHK").click();
  await button(page, "Search").click();
  await expect(page).toHaveURL(/properties.*New\+Town.*beds=2/);
  await page.reload();
  await expect(page.locator(".property-card")).toHaveCount(1);
  await expect(page.locator(".card-info strong")).toHaveText("₹25,000/month");
  await page.getByText("Maple Court", { exact: true }).click();
  await expect(page).toHaveTitle("Maple Court | Somani Realtors");
  await button(page, "Save Property").click();
  await page.reload();
  await expect(button(page, "Saved")).toBeVisible();
  await page.getByRole("link", { name: "Wishlist, 1 saved" }).click();
  await expect(page.getByText("Maple Court", { exact: true })).toHaveCount(2);
});
test("rent to buy clears budget and property type hides irrelevant filters", async ({
  page,
}) => {
  await page.goto("/properties?mode=Rent&max=30000&beds=2");
  await expect(page.getByLabel("Maximum", { exact: true })).toHaveValue(
    "30000",
  );
  await page.locator(".tabs button").first().click();
  await expect(page.getByLabel("Maximum", { exact: true })).toHaveValue("");
  await expect(page.locator(".card-info strong").first()).not.toContainText(
    "/month",
  );
  await page.getByLabel("Property type").selectOption("Commercial Property");
  await expect(page.getByText("Bedrooms (BHK)")).toHaveCount(0);
  await expect(page).not.toHaveURL(/beds=/);
  await page.getByLabel("Property type").selectOption("Residential Plot");
  await expect(page.getByLabel("Furnishing")).toHaveCount(0);
});
test("filter, sort, list view, back, no matches and reset", async ({
  page,
}) => {
  await page.goto("/properties");
  await button(page, "Load more").click();
  await expect(page.locator(".property-card")).toHaveCount(12);
  await page
    .getByRole("combobox", { name: "Locality" })
    .selectOption("New Town");
  await page.getByLabel("Parking", { exact: true }).check();
  await page.getByLabel("Sort by").selectOption("Price High to Low");
  await button(page, "List view").click();
  await expect(page.locator(".card-info strong").first()).toHaveText(
    "₹2.60 Cr",
  );
  const url = page.url();
  await page.locator(".card-info h3 a").first().click();
  await expect(page).toHaveURL(/property\//);
  await page.goBack();
  await expect(page).toHaveURL(url);
  await expect(page.locator(".as-list article")).toHaveCount(2);
  await page.getByLabel("Minimum carpet area").fill("99999");
  await button(page, "Reset filters").click();
  await expect(page.locator(".property-card")).toHaveCount(6);
});
test("compare up to three with replacement and removal", async ({ page }) => {
  await page.goto("/properties");
  await page.waitForSelector(".property-card");
  const controls = page.locator(".property-card .compare");
  for (const i of [0, 1, 2, 3]) await controls.nth(i).click();
  await expect(page.locator(".toast")).toContainText("Compare up to 3");
  await page.locator(".compare-bar .btn").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator("thead th")).toHaveCount(4);
  await dialog
    .getByRole("button", { name: /Remove / })
    .first()
    .click();
  await page.keyboard.press("Escape");
  await controls.nth(3).click();
  await page.locator(".compare-bar .btn").click();
  await expect(dialog.locator("thead th")).toHaveCount(4);
  await page.setViewportSize({ width: 360, height: 780 });
  await dialog.locator("th").nth(3).scrollIntoViewIfNeeded();
  await dialog.getByText("Clear all").click();
  await expect(page.locator(".compare-bar")).toHaveCount(0);
});
test("lightbox keyboard, share fallback and EMI states", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.goto("/property/the-palm-residences");
  await button(page, "Open photo 1").click();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("dialog")).toContainText("3 / 3");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("dialog")).toContainText("1 / 3");
  await page.keyboard.press("Escape");
  await expect(button(page, "Open photo 1")).toBeFocused();
  await button(page, "Share Property").click();
  await expect(page.getByLabel("Copy this link")).toHaveValue(page.url());
  await page.keyboard.press("Escape");
  const inputs = page.locator(".emi input[type=number]");
  await expect(page.locator(".estimate strong")).toHaveText("₹86,782");
  await inputs.nth(2).fill("0");
  await expect(page.locator(".estimate strong")).toHaveText("₹41,667");
  await inputs.nth(1).fill("12500000");
  await expect(page.locator(".estimate strong")).toHaveText("₹0");
  await inputs.nth(1).fill("12500001");
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "cannot exceed",
  );
  await inputs.nth(1).fill("0");
  await inputs.nth(3).fill("0");
  await expect(page.locator("main").getByRole("alert")).toContainText("tenure");
});
test("forms reject past visits, preview valid input and never submit", async ({
  page,
}) => {
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST") posts.push(r.url());
  });
  await page.goto("/property/maple-court");
  const fill = async () => {
    await page.getByLabel("Full name").fill("Example Visitor");
    await page.getByLabel("Phone").fill("9999999999");
    await page.getByLabel("Email").fill("test@example.com");
  };
  await button(page, "Enquire Now").click();
  await button(page, "Preview enquiry").click();
  await expect(page.getByRole("dialog").getByRole("alert")).toHaveCount(3);
  await expect(page.locator(".selected-property")).toContainText("Maple Court");
  await fill();
  await button(page, "Preview enquiry").click();
  await expect(page.getByRole("status")).toContainText("No enquiry was sent.");
  await page.keyboard.press("Escape");
  await button(page, "Schedule a Visit").click();
  await fill();
  await page.getByLabel("Date of visit").fill("2020-01-01");
  await button(page, "Preview visit request").click();
  await expect(page.getByRole("dialog").getByRole("alert")).toHaveCount(2);
  await page.getByLabel("Date of visit").fill(visitDates().first);
  await button(page, "2:00 PM").click();
  await button(page, "Preview visit request").click();
  await expect(page.getByRole("status")).toContainText("No visit was booked");
  expect(posts).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    "Example Visitor",
  );
});
test("mobile drawer, filter sheet, branding, saved count and metadata", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  await expect(page).toHaveTitle(
    "Somani Realtors | Buy & Rent Property in Kolkata",
  );
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
    "content",
    "Somani Realtors",
  );
  await expect(page.locator("footer")).toContainText(
    "Somani Realtors. All rights reserved.",
  );
  await button(page, "Open navigation").click();
  await page.getByRole("dialog").getByText("Rent", { exact: true }).click();
  await button(page, "Filters").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Locality").selectOption("New Town");
  await dialog.getByRole("button", { name: "2", exact: true }).click();
  await dialog.getByText("Show 1 property").click();
  await expect(page.locator(".property-card")).toHaveCount(1);
  await page.locator(".property-card .heart").click();
  await expect(page.locator(".wishlist")).toContainText("1");
  await page.locator(".card-info h3 a").click();
  await expect(page.locator(".mobile-actions")).toBeVisible();
  await button(page, "Schedule a Visit").click();
  await expect(page.getByRole("dialog")).toBeVisible();
});
test("hero and card navigation, homepage back state, anchors and info pages", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await button(page, "Pause slideshow").click();
  await button(page, "Resume slideshow").click();
  await page.locator(".hero").getByLabel("Next slide").click();
  await expect(page.locator(".hero .show")).toHaveAttribute("src", /66.webp/);
  const first = page.locator(".property-card").first();
  await first.hover();
  await first.getByLabel("Next photo").click();
  await expect(first.locator("img")).toHaveAttribute("src", /1.webp/);
  await page.locator(".tabs").getByText("Rent").click();
  await page.locator('[data-field="0"]').click();
  await page.getByRole("option", { name: "New Town" }).click();
  await button(page, "Search").click();
  await expect(page).toHaveURL(/properties/);
  await page.goBack();
  await expect(page.locator('[data-field="0"]')).toContainText("New Town");
  await expect(page.locator(".tabs [aria-pressed=true]")).toHaveText("Rent");
  await page.locator(".desktop-nav").getByText("About Us").click();
  await expect(page.locator("#about")).toBeInViewport();
  for (const [path, text] of [
    ["privacy", "Privacy Policy"],
    ["terms", "Terms and Conditions"],
    ["disclaimer", "Disclaimer"],
    ["credits", "Image credits"],
  ]) {
    await page.locator('footer a[href="/' + path + '"]').click();
    await expect(page).toHaveTitle(text + " | Somani Realtors");
  }
});
