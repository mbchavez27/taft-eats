import { test as base, expect } from "@playwright/test";

export { expect } from "@playwright/test";

/**
 * Every test runs without the outside map service, so its bad days never fail ours. A test also
 * fails when the page has a hidden error or a missing file of ours, even if it looks fine.
 */
export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(`Error: ${error.message}`));
    page.on("console", (message) => {
      // Files that don't load are checked below, where the address is known.
      if (message.type() === "error" && !/Failed to load resource|openfreemap/.test(message.text())) problems.push(`Console: ${message.text()}`);
    });
    page.on("response", (response) => {
      const isOurs = baseURL !== undefined && response.url().startsWith(baseURL);
      const isPage = response.request().resourceType() === "document";
      if (isOurs && !isPage && response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
    });

    await page.route(/openfreemap\.org/, (route) => route.abort());
    await use(page);

    expect(problems, "Hidden problems on the page").toEqual([]);
  },
});
