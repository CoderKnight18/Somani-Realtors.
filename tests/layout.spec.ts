import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";

test("seven responsive widths, working local images and no browser errors", async ({
  page,
}) => {
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url() + " " + r.status());
  });
  mkdirSync("screenshots", { recursive: true });
  for (const [url, name] of [
    ["/", "home"],
    ["/properties", "results"],
    ["/property/the-palm-residences", "details"],
    ["/saved", "wishlist"],
  ]) {
    await page.goto(url);
    await page.waitForSelector("h1");
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        Array.from(document.images, async (img) => {
          img.loading = "eager";
          await img.decode();
        }),
      );
    });
    for (const width of [1536, 390, 360, 768, 1024, 1440, 1920]) {
      const height = width === 1536 ? 1024 : width < 500 ? 884 : 960;
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(120);
      const state = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        bad: Array.from(document.images)
          .filter(
            (i) =>
              i.getBoundingClientRect().width &&
              (!i.complete || !i.naturalWidth),
          )
          .map((i) => i.src),
      }));
      expect.soft(state, name + " " + width).toEqual({ overflow: 0, bad: [] });
      if (width === 1536 || width === 390) {
        const suffix = width === 1536 ? "desktop" : "mobile";
        await page.screenshot({
          path: "screenshots/" + name + "-" + suffix + ".png",
          fullPage: true,
          animations: "disabled",
        });
        if (name === "home") {
          await page.screenshot({
            path: "screenshots/first-screen-" + suffix + ".png",
            animations: "disabled",
          });
          if (width === 1536)
            console.log(
              "First screen at 1536px",
              await page.evaluate(() =>
                [".header", ".search-panel", ".card-photo"].map((s) => [
                  s,
                  document.querySelector(s)?.getBoundingClientRect().y,
                ]),
              ),
            );
        }
      }
    }
  }
  expect(errors).toEqual([]);
});
