import { defineConfig, devices } from "@playwright/test";

const port = 4173;
// The one of docker-compose.test.yml, never the usual 8080, so tests can't reach the data of whoever runs them.
const apiUrl = "http://127.0.0.1:8081";
const isCI = Boolean(process.env.CI);

const phone = devices["iPhone 15"];
const laptop = { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 760 } };
const addsPlaces = "new-place.spec.ts";

/** Tests the real build, the way visitors get it, with the real server and a database full of samples. */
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
    { name: "phone", use: phone, testIgnore: addsPlaces },
    { name: "laptop", use: laptop, testIgnore: addsPlaces },
    // After the others, because a new place changes what those count.
    { name: "phone, adding", use: phone, testMatch: addsPlaces, dependencies: ["phone", "laptop"] },
    { name: "laptop, adding", use: laptop, testMatch: addsPlaces, dependencies: ["phone", "laptop"] },
  ],
  webServer: [
    {
      command: "./e2e/start-server.sh",
      // Only answers once the samples are in.
      url: `${apiUrl}/restaurants/kanto-kusina`,
      timeout: 300_000,
      // Time to remove the database.
      gracefulShutdown: { signal: "SIGTERM", timeout: 30_000 },
    },
    {
      command: "npm run build && npm start",
      env: { PORT: String(port), API_URL: apiUrl },
      port,
      timeout: 120_000,
    },
  ],
});
