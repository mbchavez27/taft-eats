import { test as base } from "@playwright/test";

export { expect } from "@playwright/test";

/** Every test runs without the outside map service, so its bad days never fail ours. */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route(/openfreemap\.org/, (route) => route.abort());
    await use(page);
  },
});
