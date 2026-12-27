import type { Page } from "@playwright/test";
import { expect, searchFor, test } from "./fixtures";

const places = (page: Page) => page.getByRole("region", { name: /All places|Matching places/ });
const cards = (page: Page) => places(page).getByRole("article");

/** Waits for an animation, which leaves no trace once it ends. */
const seeAnimation = (page: Page, name: string) =>
  page.waitForFunction(
    (wanted) => document.getAnimations().some((animation) => animation instanceof CSSAnimation && animation.animationName === wanted),
    name,
    { timeout: 3000 },
  );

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
  await searchFor(page, "kanto");

  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page)).toContainText("Kanto Kusina");
});

test("searches dishes and says which one matched", async ({ page }) => {
  await searchFor(page, "sisig");

  await expect(cards(page).filter({ hasText: "Kanto Kusina" })).toContainText("Sisig rice, ₱95");
});

test("clears the search and stays ready for another", async ({ page }) => {
  await searchFor(page, "kanto");
  await expect(cards(page)).toHaveCount(1);
  await page.getByRole("button", { name: "Clear or close search" }).click();

  await expect(cards(page)).toHaveCount(15);
  await expect(page.getByRole("searchbox")).toBeFocused();
  await expect(page.getByRole("searchbox")).toHaveValue("");
});

test("keeps the search box open only where there is room", async ({ page }) => {
  const box = page.getByRole("searchbox");
  await page.setViewportSize({ width: 1280, height: 760 });
  await expect(box).toBeVisible();

  await page.setViewportSize({ width: 390, height: 760 });
  await expect(box).toBeHidden();
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(box).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(box).toBeHidden();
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

test("pages of places slide in from the side of the arrow", async ({ page }) => {
  await Promise.all([seeAnimation(page, "turn-next"), page.getByRole("button", { name: "Next page of places" }).click()]);
  await Promise.all([seeAnimation(page, "turn-previous"), page.getByRole("button", { name: "Previous page of places" }).click()]);
  await expect(cards(page)).toHaveCount(15);
});

test("pages of landmarks slide in from the side of the arrow", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 760 });
  await Promise.all([seeAnimation(page, "turn-next"), page.getByRole("button", { name: "Next landmarks" }).click()]);
  await Promise.all([seeAnimation(page, "turn-previous"), page.getByRole("button", { name: "Previous landmarks" }).click()]);
});

test("the list and the map slide past each other", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 760 });
  await Promise.all([seeAnimation(page, "right-arrives"), page.getByRole("link", { name: "Map", exact: true }).click()]);
  await expect(page).toHaveURL(/view=map/);
  await Promise.all([seeAnimation(page, "left-arrives"), page.getByRole("link", { name: "Restaurants", exact: true }).click()]);
  await expect(cards(page)).toHaveCount(15);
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
