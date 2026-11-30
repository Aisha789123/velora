import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const windowsChrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const executablePath = process.env.PLAYWRIGHT_CHROME || (existsSync(windowsChrome) ? windowsChrome : undefined);
const launchOptions = { executablePath, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] };

export default defineConfig({
  testDir: "./tests",
  timeout: 120000,
  workers: 1,
  use: { baseURL: "http://127.0.0.1:3210", trace: "retain-on-failure" },
  webServer: {
    command: "node scripts/preview.mjs",
    env: { PORT: "3210" },
    url: "http://127.0.0.1:3210",
    reuseExistingServer: false,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, launchOptions } },
    { name: "mobile-fallback", use: {
      ...devices["Pixel 7"],
      reducedMotion: "reduce",
      launchOptions: { executablePath, args: ["--disable-webgl"] },
    } },
  ],
});
