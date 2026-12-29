import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 90000,
  expect: { timeout: 12000 },
  reporter: "list",
  use: {
    channel: process.env.PW_BROWSER_CHANNEL || "msedge",
    baseURL: process.env.TEST_URL || "http://127.0.0.1:3000",
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
  },
});
