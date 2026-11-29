import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "@playwright/test";

const hasBundledBrowsers = Boolean(
  process.env.LOCALAPPDATA &&
    fs.existsSync(path.join(process.env.LOCALAPPDATA, "ms-playwright")),
);
const useSystemChrome =
  !hasBundledBrowsers &&
  fs.existsSync("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe");

export default defineConfig({
  testDir: "./tests/browser",
  timeout: 90000,
  expect: { timeout: 15000 },
  workers: 1,
  reporter: "list",
  outputDir: "./.cache/gold-dashboard-playwright",
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || `http://localhost:${process.env.PORT || "8443"}`,
    ...(useSystemChrome ? { channel: "chrome" } : {}),
    headless: true,
    screenshot: "off",
    trace: "off",
  },
});
