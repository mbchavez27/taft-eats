import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

/** Counts page animations, which leave no trace once they end. */
async function openRestaurant(page: Page) {
  await page.addInitScript(() => {
    // eslint-disable-next-line @typescript-eslint/unbound-method -- Called with the right document below.
    const start = Document.prototype.startViewTransition;
    Document.prototype.startViewTransition = function (update) {
      document.documentElement.dataset.animations = String(Number(document.documentElement.dataset.animations ?? 0) + 1);
      return start.call(this, update);
    };
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("link", { name: "Wing Theory" }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Wing Theory" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-animations", "1");
}

async function openMenuOnPhones(page: Page) {
  const menu = page.getByRole("button", { name: "Menu", exact: true }).and(page.locator("[aria-haspopup]"));
  if (await menu.isVisible()) await menu.click();
}

const waysOut: { name: string; leave: (page: Page) => Promise<void>; address: RegExp }[] = [
  { name: "Back", leave: (page) => page.getByRole("link", { name: "Back", exact: true }).click(), address: /\/$/ },
  { name: "the browser's back", leave: async (page) => void (await page.goBack()), address: /\/$/ },
  { name: "the logo", leave: (page) => page.getByRole("link", { name: "Taft Eats" }).click(), address: /\/$/ },
  {
    name: "the list",
    leave: async (page) => {
      await openMenuOnPhones(page);
      await page.getByRole("link", { name: "Restaurants", exact: true }).click();
    },
    address: /\/$/,
  },
  {
    name: "the map",
    leave: async (page) => {
      await openMenuOnPhones(page);
      await page.getByRole("link", { name: "Map", exact: true }).click();
    },
    address: /view=map/,
  },
  {
    name: "sign in",
    leave: async (page) => {
      await openMenuOnPhones(page);
      await page.getByRole("link", { name: "Sign in" }).filter({ visible: true }).first().click();
    },
    address: /\/sign-in$/,
  },
  {
    name: "search",
    leave: async (page) => {
      await page.getByRole("button", { name: "Search" }).click();
      await page.getByRole("searchbox").fill("silog");
      await page.keyboard.press("Enter");
    },
    address: /search=silog/,
  },
];

for (const { name, leave, address } of waysOut) {
  test(`animates when leaving a restaurant through ${name}`, async ({ page }) => {
    await openRestaurant(page);
    await leave(page);
    await expect(page).toHaveURL(address);
    await expect(page.locator("html")).toHaveAttribute("data-animations", "2");
  });
}
