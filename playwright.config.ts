import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  use: {
    baseURL: "http://127.0.0.1:3210",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: { command: "pnpm start -p 3210", url: "http://127.0.0.1:3210" },
});
