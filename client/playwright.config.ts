import { defineConfig, devices } from "@playwright/test";

const port = 4173;
const isCI = Boolean(process.env.CI);

/** Tests the real build, the way visitors get it. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    screenshot: "only-on-failure",
    trace: "on-first-retry",
  },
  projects: [
    // WebKit is the engine behind Safari, the only one iPhones have.
    { name: "phone", use: devices["iPhone 15"] },
    { name: "laptop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 760 } } },
  ],
  webServer: {
    command: "npm run build && npm start",
    env: { PORT: String(port) },
    port,
    timeout: 120_000,
  },
});
