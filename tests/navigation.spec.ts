import { expect, test } from "@playwright/test";
import { properties, brand } from "../lib/data";

test("all 24 detail pages and internal destinations return successful documents", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const paths = await page
    .locator('a[href^="/"]')
    .evaluateAll((nodes) =>
      nodes.map((n) => n.getAttribute("href")!.split("#")[0]),
    );
  for (const path of new Set([
    ...paths,
    ...properties.map((p) => "/property/" + p.slug),
  ])) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const text = await response.text();
    expect(text).toContain(brand.name);
    if (path.startsWith("/property/")) {
      const listing = properties.find((p) => path.endsWith("/" + p.slug))!;
      expect(text).toContain(
        "<title>" + listing.name + " | " + brand.name + "</title>",
      );
    }
  }
});
test("native sharing uses branded text and a property URL without opening the system sheet", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", {
      value: (d: ShareData) => {
        document.body.dataset.testShare = JSON.stringify(d);
        return Promise.resolve();
      },
    });
  });
  await page.goto("/property/the-palm-residences");
  await page.getByRole("button", { name: "Share Property" }).click();
  const shared = JSON.parse(
    (await page.locator("body").getAttribute("data-test-share"))!,
  );
  expect(shared.text).toContain(brand.name);
  expect(shared.url).toBe(page.url());
});
test("home budget and BHK reset, collection navigation and locality links", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".tabs button").nth(1).click();
  await page.locator("[data-field='2']").click();
  await page.getByRole("spinbutton", { name: "Maximum" }).fill("28000");
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page.locator("[data-field='2']")).toContainText("₹28,000/mo");
  await page.locator(".tabs button").first().click();
  await expect(page.locator("[data-field='2']")).toContainText("Any budget");
  await page.locator("[data-field='3']").click();
  await page.getByText("2 BHK", { exact: true }).first().click();
  await page.locator("[data-field='1']").click();
  await page.locator(".search-drop").getByText("Commercial Property").click();
  await expect(page.locator("[data-field='3']")).toHaveCount(0);
  await page.locator(".neighbourhoods h3 a").first().click();
  await expect(page).toHaveURL(/location=New\+Town/);
  await page.goto("/");
  await page.locator(".filmstrip button").last().click();
  await page.getByText("Explore Collection").click();
  await expect(page.locator("h1")).toContainText("Luxury collection");
  await expect(page.locator(".property-card")).toHaveCount(6);
});
