import { expect, test } from "./fixtures";

test("opens from a card and returns to the same spot with the filters kept", async ({ page }) => {
  const address = /\/\?budget=150&sort=price$/;
  await page.goto("/?budget=150&sort=price", { waitUntil: "networkidle" });
  const card = page.getByRole("link", { name: "Wing Theory" });
  await card.scrollIntoViewIfNeeded();
  await card.click();

  await expect(page).toHaveURL(/\/restaurants\/wing-theory$/);
  await expect(page.getByRole("heading", { level: 1, name: "Wing Theory" })).toBeInViewport();

  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(address);
  await expect(card).toBeInViewport();
});

test("shows the whole menu, reviews and location from a shared link", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");

  await expect(page).toHaveTitle("Kanto Kusina | Taft Eats");
  const parts = ["Pictures", "Dishes and prices", "Ratings", "Latest reviews"];
  await expect(page.getByRole("heading", { level: 3 })).toHaveText(parts);
  for (const group of ["Rice meals", "Ulam only", "Snacks", "Drinks"]) {
    await expect(page.getByRole("heading", { name: group })).toBeVisible();
  }
  await expect(page.getByRole("listitem").filter({ hasText: "Tapsilog" })).toContainText("₱85");
  await expect(page.getByText("6 items", { exact: true })).toBeVisible();
  await expect(page.getByText("128 reviews")).toBeVisible();
  await expect(page.getByRole("link", { name: "Directions on Google Maps" })).toHaveAttribute("href", /google\.com\/maps/);
  await expect(page.getByRole("link", { name: "Directions on OpenStreetMap" })).toHaveAttribute("href", /openstreetmap\.org/);
});

test("keeps the dishes of a group in one column, in order", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  const dishes = ["Tapsilog", "Longsilog", "Tocilog", "Pork adobo with rice", "Chicken inasal with rice", "Sisig rice"];
  const rows = page.getByRole("listitem").filter({ hasText: "₱" });
  await expect(rows.first()).toContainText("Tapsilog");

  const places = await rows.evaluateAll((all, count) => {
    return all.slice(0, count).map((row) => ({ text: row.textContent, left: row.getBoundingClientRect().left, top: row.getBoundingClientRect().top }));
  }, dishes.length);

  expect(places.map(({ text }) => text)).toEqual(dishes.map((dish) => expect.stringContaining(dish)));
  expect(new Set(places.map(({ left }) => Math.round(left))).size).toBe(1);
  const tops = places.map(({ top }) => top);
  expect(tops).toEqual([...tops].sort((a, b) => a - b));
});

test("jumps to the reviews", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  const reviews = page.getByRole("heading", { name: "Reviews", exact: true });
  await expect(reviews).not.toBeInViewport();

  // The button only works once the page's scripts are running, so try until it does.
  await expect(async () => {
    await page.getByRole("button", { name: "Reviews" }).click();
    await expect(reviews).toBeInViewport({ timeout: 1000 });
  }).toPass();
});

test("goes through the photos with the arrows and by swiping", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  const photo = (number: number) => page.getByRole("img", { name: `Photo ${number} of 3` });
  const next = page.getByRole("button", { name: "Next photo" });

  await expect(photo(1)).toBeInViewport();
  await expect(photo(2)).not.toBeInViewport();
  // The arrow only works once the page's scripts are running, so try until it does.
  await expect(async () => {
    await next.click();
    await expect(photo(2)).toBeInViewport({ ratio: 0.9, timeout: 1000 });
  }).toPass();

  await page.getByRole("group", { name: "Photos of Kanto Kusina" }).evaluate((strip) => strip.scrollTo({ left: strip.scrollWidth }));
  await expect(photo(3)).toBeInViewport({ ratio: 0.9 });
  await expect(next).toHaveAttribute("aria-disabled", "true");
  await page.getByRole("button", { name: "Previous photo" }).click();
  await expect(photo(2)).toBeInViewport({ ratio: 0.9 });
  await expect(next).toHaveAttribute("aria-disabled", "false");
});

test("has no arrows for a place with one photo", async ({ page }) => {
  await page.goto("/restaurants/seoul-bowl");

  await expect(page.getByRole("heading", { name: "Seoul Bowl" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Next photo" })).toBeHidden();
});

test("opens a menu picture full screen, zooms in and returns to the last one", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  const viewer = page.getByRole("dialog", { name: "Menu pictures" });
  // The button only works once the page's scripts are running, so try until it does.
  await expect(async () => {
    await page.getByRole("button", { name: "Open menu page 2 of 3" }).click({ timeout: 1000 });
    await expect(viewer).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(viewer.getByRole("button", { name: "Zoom in on page 2" })).toBeInViewport({ ratio: 0.9 });

  await viewer.getByRole("button", { name: "Zoom in on page 2" }).click();
  await viewer.getByRole("button", { name: "Zoom out of page 2" }).click();
  await expect(viewer.getByRole("button", { name: "Zoom in on page 2" })).toBeVisible();

  await viewer.getByRole("button", { name: "Next menu page" }).click();
  await expect(viewer.getByRole("button", { name: "Zoom in on page 3" })).toBeInViewport({ ratio: 0.9 });
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(page.getByRole("button", { name: "Open menu page 3 of 3" })).toBeFocused();
});

test("shows which section is being read", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  const current = page.getByRole("navigation", { name: "On this page" }).locator("[aria-current]");
  const scrollTo = (section: string) =>
    page.getByRole("heading", { name: section, exact: true }).evaluate((title) => title.scrollIntoView());

  await expect(current).toHaveText("Menu");
  await scrollTo("Reviews");
  await expect(current).toHaveText("Reviews");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(current).toHaveText("Location");
  await scrollTo("Menu");
  await expect(current).toHaveText("Menu");
});

test("a tapped section turns on without lighting up the ones it passes", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  const links = page.getByRole("navigation", { name: "On this page" });
  // Following the scroll shows that the page's scripts are running.
  await page.getByRole("heading", { name: "Reviews", exact: true }).evaluate((title) => title.scrollIntoView());
  await expect(links.locator("[aria-current]")).toHaveText("Reviews");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(links.locator("[aria-current]")).toHaveText("Menu");
  await links.evaluate((nav) => {
    new MutationObserver(() => {
      const now = nav.querySelector("[aria-current]")?.textContent ?? "";
      nav.setAttribute("data-seen", `${nav.getAttribute("data-seen") ?? ""} ${now}`);
    }).observe(nav, { subtree: true, attributeFilter: ["aria-current"] });
  });

  await links.getByRole("button", { name: "Location" }).click();
  await expect(page.getByRole("heading", { name: "Location" })).toBeInViewport();
  await expect(links.locator("[aria-current]")).toHaveText("Location");
  await expect(links).toHaveAttribute("data-seen", " Location");
});

test("says so when a restaurant doesn't exist", async ({ page }) => {
  const response = await page.goto("/restaurants/nope");

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "We couldn't find this place" })).toBeVisible();
  await page.getByRole("link", { name: "See all restaurants" }).click();
  await expect(page.getByRole("heading", { name: "Where to eat" })).toBeVisible();
});
