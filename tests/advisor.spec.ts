import { test, expect } from "@playwright/test";
const root = process.env.TEST_PATH || "";
for (const width of [390, 1440])
  test("AI features at " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.setViewportSize({ width, height: 900 });
    await page.goto(root + "/");
    const click = (name: string) =>
      page.getByRole("button", { name, exact: true }).click();
    const modal = page.getByRole("dialog");
    await click("AI Smart Search");
    await modal
      .getByRole("textbox")
      .fill("Rent a two bedroom flat in New Town below 30k");
    await modal.getByText("View results (1)").click();
    await expect(page.locator(".property-card")).toHaveCount(1);
    await expect(page.locator(".property-card")).toContainText("Maple Court");
    await page.reload();
    await expect(page.locator(".property-card")).toHaveCount(1);
    await click("Ask Somani");
    await click("Rent a 2 BHK in New Town under ₹30,000");
    await expect(modal).toContainText("Maple Court");
    await modal.getByRole("textbox").fill("with gym");
    await click("Send question");
    await expect(modal.locator(".mini")).toHaveCount(2);
    await modal.locator(".mini").last().getByText("Visit").click();
    await expect(modal).toContainText("Schedule a Visit");
    await page.keyboard.press("Escape");
    await page.goto(root + "/");
    await click("AI Property Match");
    await modal.getByText("Rent", { exact: true }).click();
    await modal.getByLabel("Preferred locality").selectOption("New Town");
    await modal.getByRole("spinbutton").fill("30000");
    await click("2");
    await click("Gym");
    await click("Find my matches");
    await expect(modal.locator(".rank").first()).toContainText("100% match");
    await expect(modal.locator(".rank").first()).toContainText("Maple Court");
    await page.keyboard.press("Escape");
    const cards = page.locator(".property-card .compare");
    await cards.first().click();
    await cards.nth(2).click();
    await page.locator(".compare-bar .btn").click();
    await modal.locator("summary").click();
    await expect(modal.locator(".insights")).toContainText(
      "The Palm Residences",
    );
    await click("Space");
    await expect(modal.locator(".insights")).toContainText(
      "Villa Amara has the most space",
    );
    await expect(page.locator("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBe(0);
    expect(errors).toEqual([]);
  });
