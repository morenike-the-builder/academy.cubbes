import { defineConfig } from "@playwright/test";
const launchOptions = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] } : {};
export default defineConfig({
  testDir: process.env.LIVE ? "tests/live" : "tests/e2e", timeout: 120_000, fullyParallel: true,
  use: { baseURL: "http://localhost:3100", launchOptions, actionTimeout: 8000, contextOptions: { reducedMotion: "reduce" } },
  projects: [{ name: "phone", use: { viewport: { width: 390, height: 844 }, hasTouch: true } }, { name: "computer", use: { viewport: { width: 1280, height: 820 } } }],
  webServer: [
    { command: "node tests/mock/supabase.mjs", url: "http://localhost:3199", reuseExistingServer: true },
    { command: "npx next start -p 3100", url: "http://localhost:3100", reuseExistingServer: true },
  ],
});
