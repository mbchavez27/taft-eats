import type { Page } from "@playwright/test";
import { expect, openMapFilters, test } from "./fixtures";

test("offers a way back when the map service is down", async ({ page }) => {
  await page.goto("/?view=map");

  await expect(page.getByRole("alert")).toContainText("couldn't load");
  await page.getByRole("link", { name: "Back to restaurants" }).click();
  await expect(page.getByRole("heading", { name: "All places" })).toBeVisible();
});

/** An empty map in place of the outside service, for tests that need pins. */
async function useEmptyMap(page: Page) {
  const glyphs = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";
  await page.route(/openfreemap\.org\/styles/, (route) => route.fulfill({ json: { version: 8, glyphs, sources: {}, layers: [] } }));
}

/** The map is blocked in tests, but the filters around it still work. */
async function openMap(page: Page) {
  await page.goto("/?view=map");
  // Shows once the page's scripts are running.
  await expect(page.getByRole("alert")).toBeVisible();
  return openMapFilters(page);
}

test("filters the map and clears again", async ({ page }) => {
  const filters = await openMap(page);
  await expect(filters.getByRole("status")).toHaveText("20 places");

  // Clicks instead of `check()`, because the choice shows once the address has changed, not at once.
  await filters.getByRole("switch", { name: "Open now" }).click();
  await expect(filters.getByRole("switch", { name: "Open now" })).toBeChecked();
  await expect(filters.getByRole("status")).toHaveText("18 places");
  await filters.getByRole("group", { name: "Cuisine" }).getByRole("radio", { name: "Filipino" }).click();
  await expect(page).toHaveURL(/open=1&cuisine=Filipino/);

  await filters.getByRole("button", { name: "Clear filters" }).click();
  await expect(filters.getByRole("status")).toHaveText("20 places");
  await expect(filters).toBeFocused();
});

test("a choice keeps its size when chosen, so the others stay in place", async ({ page }) => {
  const filters = await openMap(page);
  const cuisines = filters.getByRole("group", { name: "Cuisine" });
  const filipino = cuisines.getByRole("radio", { name: "Filipino" });
  const last = cuisines.getByRole("radio").last();
  // Clicking would scroll there, which also moves everything.
  await last.scrollIntoViewIfNeeded();
  const before = [await filipino.boundingBox(), await last.boundingBox()];

  await filipino.click();
  await expect(filipino).toBeChecked();
  expect([await filipino.boundingBox(), await last.boundingBox()]).toEqual(before);
});

test("shows a few cuisines first, and always the chosen one", async ({ page }) => {
  const filters = await openMap(page);
  const cuisines = filters.getByRole("group", { name: "Cuisine" });
  const thai = cuisines.getByRole("radio", { name: "Thai" });
  // Any and the first five.
  await expect(cuisines.getByRole("radio")).toHaveCount(6);
  await expect(thai).toBeHidden();

  await cuisines.getByRole("button", { name: "View more" }).click();
  await thai.click();
  await expect(thai).toBeChecked();
  await cuisines.getByRole("button", { name: "View less" }).click();
  await expect(cuisines.getByRole("radio")).toHaveCount(7);
  await expect(thai).toBeChecked();
});

test("picking a place in the list opens its pin", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 760 });
  await useEmptyMap(page);
  await page.goto("/?view=map&search=sisig");
  const list = page.getByRole("region", { name: "Places" });
  await expect(list.getByRole("listitem")).toHaveCount(2);

  const row = list.getByRole("button", { name: /^Kanto Kusina/ });
  await expect(row).toContainText("Sisig rice, ₱95");
  await row.click();
  await expect(row).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("button", { name: /^Kanto Kusina, from/ })).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("link", { name: "See details" })).toBeVisible();

  await page.getByRole("button", { name: "Close", exact: true }).click();
  await expect(row).toBeFocused();
  await expect(row).not.toHaveAttribute("aria-current");
});

test("the list of places starts short, and can be closed", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 760 });
  await useEmptyMap(page);
  await page.goto("/?view=map");
  const list = page.getByRole("region", { name: "Places" });
  await expect(list.getByRole("listitem")).toHaveCount(5);
  await list.getByRole("button", { name: "View more" }).click();
  await expect(list.getByRole("listitem")).toHaveCount(20);

  await list.getByRole("button", { name: "Places", exact: true }).click();
  await expect(list.getByRole("listitem")).toHaveCount(0);
  await expect(list.getByRole("button", { name: "View less" })).toBeHidden();
});

test("laptops keep the filters closed until asked, and say how many are on", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 760 });
  await page.goto("/?view=map&budget=100&open=1");
  await expect(page.getByRole("alert")).toBeVisible();
  const filters = page.getByRole("group", { name: "Filters" });
  // Open now is in sight, so it doesn't count.
  const toggle = filters.getByRole("button", { name: "Filters · 1", exact: true });
  await expect(filters.getByRole("switch", { name: "Open now" })).toBeChecked();
  await expect(filters.getByRole("radio")).toHaveCount(0);

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(filters.getByRole("radio", { name: "₱100" })).toBeChecked();
  await toggle.click();
  await expect(filters.getByRole("radio")).toHaveCount(0);
});

test("a landmark keeps only its places, together with the other filters", async ({ page }) => {
  const filters = await openMap(page);
  const count = filters.getByRole("status");
  await filters.getByLabel("Landmark").selectOption("Inside Agno");
  await expect(page).toHaveURL(/landmark=agno/);
  await expect(count).toHaveText("3 places");

  await filters.getByRole("group", { name: "Max budget" }).getByRole("radio", { name: "₱100" }).click();
  await expect(page).toHaveURL(/budget=100/);
  await filters.getByRole("group", { name: "Min rating" }).getByRole("radio", { name: "4.5 and up" }).click();
  await expect(count).toHaveText("2 places");

  await filters.getByRole("button", { name: "Clear filters" }).click();
  await expect(count).toHaveText("20 places");
  await expect(filters.getByLabel("Landmark")).toHaveValue("");
});

test("needs every tag that is picked", async ({ page }) => {
  const filters = await openMap(page);
  const tags = filters.getByRole("group", { name: "Good to know" });
  await tags.getByRole("checkbox", { name: "Aircon" }).click();
  await expect(tags.getByRole("checkbox", { name: "Aircon" })).toBeChecked();
  await tags.getByRole("checkbox", { name: "Good for groups" }).click();
  await expect(filters.getByRole("status")).toHaveText("3 places");
});

test("a landmark chosen in the list carries over to the map", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 760 });
  await useEmptyMap(page);
  await page.goto("/?landmark=agno");
  await expect(page.getByRole("region", { name: "Inside Agno" })).toBeVisible();
  await page.getByRole("link", { name: "Map", exact: true }).click();

  await expect(page.getByRole("region", { name: "Places" }).getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("button", { name: /^Kanto Kusina, from/ })).toBeVisible();
});

test("small screens list the places below the map, and picking one goes up to its pin", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await useEmptyMap(page);
  await page.goto("/?view=map");
  const list = page.getByRole("region", { name: "Places" });
  await expect(list.getByRole("listitem")).toHaveCount(5);
  // The title peeks out under the map, so people know there is more.
  await expect(list.getByRole("heading")).toBeInViewport({ ratio: 1 });

  const last = list.getByRole("listitem").last().getByRole("button");
  await last.click();
  await expect(last).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("link", { name: "See details" })).toBeInViewport({ ratio: 1 });
});

test("says so when nothing matches", async ({ page }) => {
  await page.goto("/?view=map&search=nothing-like-this");
  await expect(page.getByRole("status").filter({ visible: true })).toHaveText("No places match");
});

test("filters sit beside the map on laptops, and in a panel on small screens", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 760 });
  await page.goto("/?view=map&budget=100");
  await expect(page.getByRole("alert")).toBeVisible();
  const filters = page.getByRole("group", { name: "Filters" });
  await expect(filters).toBeVisible();

  await page.setViewportSize({ width: 390, height: 760 });
  await expect(filters).toBeHidden();
  await page.getByRole("button", { name: "Filters · 1" }).click();
  await expect(filters.getByRole("group", { name: "Max budget" }).getByRole("radio", { name: "₱100" })).toBeChecked();
  await page.getByRole("button", { name: /^Show \d+ places?$/ }).click();
  await expect(filters).toBeHidden();
});

test("the list keeps its own filters and never hides closed places", async ({ page }) => {
  await page.goto("/?open=1");
  await expect(page.getByRole("heading", { name: "All places" })).toBeVisible();
  await expect(page.getByLabel("Cuisine", { exact: true })).toBeVisible();
});

test("the map has no filters above it", async ({ page }) => {
  await page.goto("/?view=map");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Cuisine" })).toHaveCount(0);
});
