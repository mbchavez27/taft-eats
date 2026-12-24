import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

const places = (page: Page) => page.getByRole("region", { name: /All places|Matching places/ });
const cards = (page: Page) => places(page).getByRole("article");

test.beforeEach(async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
});

test("filters by cuisine and clears again", async ({ page }) => {
  await page.getByLabel("Cuisine", { exact: true }).selectOption("Filipino");
  await expect(cards(page)).toHaveCount(3);
  await expect(page).toHaveURL(/cuisine=Filipino/);

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(cards(page)).toHaveCount(15);
});

test("searches by name", async ({ page }) => {
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page.getByRole("searchbox").fill("kanto");

  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page)).toContainText("Kanto Kusina");
});

test("sorts by price", async ({ page }) => {
  await page.getByLabel("Sort by").selectOption("price");

  await expect(cards(page).first()).toContainText("Siopao Stop");
});

test("shows the rest on the next page and goes back up", async ({ page }) => {
  await page.getByRole("button", { name: "Next page of places" }).click();

  await expect(cards(page)).toHaveCount(5);
  await expect(page.getByRole("heading", { name: "All places" })).toBeInViewport();
});

test("shows the food at a landmark", async ({ page }) => {
  const landmark = page.getByRole("button", { name: "Agno Food Court" });
  await expect(page.getByRole("region", { name: "Closest to campus" })).toBeVisible();
  await landmark.click();

  const row = page.getByRole("region", { name: "Inside Agno" });
  await expect(row).toContainText("Kanto Kusina");
  await expect(row).not.toContainText("Dimsum Dash");

  await landmark.click();
  await expect(page.getByRole("region", { name: "Closest to campus" })).toBeVisible();
});

for (const width of [344, 360]) {
  test(`keeps the filters on one line on a ${width}px wide phone`, async ({ page }) => {
    await page.setViewportSize({ width, height: 780 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);

    const budget = await page.getByRole("combobox", { name: "Budget" }).boundingBox();
    const cuisine = await page.getByRole("combobox", { name: "Cuisine" }).boundingBox();
    expect(cuisine?.y).toBe(budget?.y);
  });
}

test("cards say whether the owner claimed the place, with their details", async ({ page }) => {
  await page.goto("/?search=kanto", { waitUntil: "networkidle" });
  const card = page.getByRole("article").filter({ hasText: "Kanto Kusina" });
  const badge = card.getByText("Claimed by owner");
  await expect(badge).toHaveCSS("opacity", "0");
  // Phones have no hover, but the keyboard shows the details on both.
  await card.getByRole("link").focus();
  await expect(badge).toHaveCSS("opacity", "1");

  await page.goto("/?search=wing", { waitUntil: "networkidle" });
  await expect(page.getByRole("article").filter({ hasText: "Wing Theory" })).toContainText("Not claimed yet");
});
