import { test as base, expect, type Page } from "@playwright/test";

export { expect } from "@playwright/test";

/** What is open depends on the time, so every test starts at the same one. The clock still runs. Only in the browser: the server keeps the real time. */
function startAtMondayNoon(noon: number) {
  const RealDate = Date;
  const shift = noon - RealDate.now();
  window.Date = new Proxy(RealDate, {
    construct: (target, values: [] | [number]) => (values.length === 0 ? new target(target.now() + shift) : new target(...values)),
    get: (target, key) => (key === "now" ? () => target.now() + shift : (Reflect.get(target, key) as unknown)),
  });
}

/**
 * Every test runs without the outside map service, so its bad days never fail ours. A test also
 * fails when the page has a hidden error or a missing file of ours, even if it looks fine.
 */
export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => {
      // Playwright checks its own clicks inside the page, and that check sometimes fails in WebKit. Not our code.
      if (!error.stack?.includes("expectHitTarget")) problems.push(`Error: ${error.message}`);
    });
    page.on("console", (message) => {
      // Files that don't load are checked below, where the address is known.
      if (message.type() === "error" && !/Failed to load resource|openfreemap/.test(message.text())) problems.push(`Console: ${message.text()}`);
    });
    page.on("response", (response) => {
      const isOurs = baseURL !== undefined && response.url().startsWith(baseURL);
      const isPage = response.request().resourceType() === "document";
      if (isOurs && !isPage && response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
    });

    await page.addInitScript(startAtMondayNoon, Date.parse("2026-12-28T12:30:00+08:00"));
    await page.route(/openfreemap\.org/, (route) => route.abort());
    await use(page);

    expect(problems, "Hidden problems on the page").toEqual([]);
  },
});

/** An empty map in place of the outside service, for tests that need pins. */
export async function useEmptyMap(page: Page) {
  const glyphs = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";
  await page.route(/openfreemap\.org\/styles/, (route) => route.fulfill({ json: { version: 8, glyphs, sources: {}, layers: [] } }));
}

/** Types in the search box. Phones and tablets have to open it first. */
export async function searchFor(page: Page, words: string) {
  const openButton = page.getByRole("button", { name: /^Search/ });
  if (await openButton.isVisible()) await openButton.click();
  await page.getByRole("searchbox").fill(words);
}

/** The filters of the map. Phones and tablets have to open their panel first. */
export async function openMapFilters(page: Page) {
  const openButton = page.getByRole("button", { name: /^Filters/ });
  if (await openButton.isVisible()) await openButton.click();
  const filters = page.getByRole("group", { name: "Filters" });
  await expect(filters).toBeVisible();
  return filters;
}

/** Taps a button that asks to sign in, signs in as the sample student, and returns to what they wanted. */
export async function signInThrough(page: Page, button: string | RegExp) {
  const blocker = page.getByRole("dialog", { name: /^Sign in to/ });
  // The button only works once the page's scripts are running, so try until it does.
  await expect(async () => {
    await page.getByRole("button", { name: button }).click();
    await expect(blocker).toBeVisible({ timeout: 1000 });
  }).toPass();
  await blocker.getByRole("link", { name: "Sign in" }).click();
  await page.getByRole("button", { name: "Continue with Google" }).click();
}
