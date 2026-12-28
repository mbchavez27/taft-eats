import { expect, newDish, signUpThrough, test } from "./fixtures";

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
  const parts = ["Pictures", "Dishes and prices", "Ratings", "Been here?", "Latest reviews", "Getting there", "Also close by"];
  await expect(page.getByRole("heading", { level: 3 })).toHaveText(parts);
  for (const group of ["Rice meals", "Ulam only", "Snacks", "Drinks"]) {
    await expect(page.getByRole("heading", { name: group })).toBeVisible();
  }
  await expect(page.getByRole("listitem").filter({ hasText: "Tapsilog" })).toContainText("₱85");
  await expect(page.getByText("6 items", { exact: true })).toBeVisible();
  await expect(page.getByText("128 reviews", { exact: true })).toBeVisible();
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
    await page.getByRole("button", { name: "Reviews", exact: true }).click();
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

test("a place claimed by its owner says so, and only the owner adds to its menu", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");

  await expect(page.getByText("Claimed by owner")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add an item" })).toHaveCount(0);
});

test("anyone signed in can add an item to the menu of a place not claimed yet", async ({ page }) => {
  await page.goto("/restaurants/aling-berta");
  await expect(page.getByText("Not claimed yet")).toBeVisible();
  const open = page.getByRole("button", { name: "Add an item" });
  const form = page.getByRole("dialog", { name: "Add an item" });
  const turon = newDish("Turon");
  const sweets = newDish("Sweets");

  await signUpThrough(page, "Add an item", "Mika Santos");
  await expect(page).toHaveURL(/aling-berta$/);
  await expect(form).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(form).toBeHidden();
  await expect(open).toBeFocused();

  await open.click();
  await form.getByLabel("Name", { exact: true }).fill(turon);
  await form.getByLabel("Food type", { exact: true }).selectOption("New type");
  await form.getByLabel("Food type", { exact: true }).fill(sweets);
  await form.getByRole("button", { name: "Add to menu" }).click();
  await expect(form.getByText("Whole pesos, 5 to 10,000.")).toBeVisible();
  await expect(form.getByLabel("Price")).toBeFocused();

  await form.getByLabel("Price").fill("25");
  await form.getByRole("button", { name: "Add to menu" }).click();
  await expect(form).toBeHidden();
  await expect(page.getByRole("status").filter({ hasText: `Added ${turon} to ${sweets}.` })).toBeVisible();
  await expect(page.getByRole("heading", { name: sweets })).toBeVisible();
  const onMenu = page.getByRole("listitem").filter({ hasText: turon });
  await expect(onMenu).toContainText("₱25");
  await page.reload();
  await expect(onMenu).toContainText("₱25");
});

test("shows all reviews, by stars, sorted, and ten at a time", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  const seeAll = page.getByRole("button", { name: "See all 128" });
  const panel = page.getByRole("dialog", { name: "All reviews" });
  const reviews = panel.getByRole("article");
  const status = panel.getByRole("status");

  // The button only works once the page's scripts are running, so try until it does.
  await expect(async () => {
    await seeAll.click();
    await expect(panel).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(status).toHaveText("Showing 10 of 128");
  await expect(reviews.first()).toContainText("Ana R.");

  await panel.getByRole("button", { name: "Show 10 more" }).click();
  await expect(reviews).toHaveCount(20);
  await expect(panel.getByRole("listitem").nth(10)).toBeFocused();

  await panel.getByLabel("Sort by").selectOption("Lowest");
  await expect(status).toHaveText("Showing 10 of 128");
  await expect(reviews.first()).toContainText("1 out of 5 stars");

  await panel.getByLabel("Stars").selectOption("4 stars");
  await expect(status).toHaveText("Showing 10 of 14 with 4 stars");
  await panel.getByRole("button", { name: "Show 4 more" }).click();
  await expect(reviews).toHaveCount(14);
  await expect(panel.getByRole("button", { name: /Show/ })).toHaveCount(0);

  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(seeAll).toBeFocused();
});

test("a bar opens only the reviews with that many stars", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  const panel = page.getByRole("dialog", { name: "All reviews" });
  const bar = page.getByRole("button", { name: "3 stars: 8 reviews" });

  await expect(async () => {
    await bar.click();
    await expect(panel).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(panel.getByRole("status")).toHaveText("Showing 8 of 8 with 3 stars");

  await panel.getByRole("button", { name: "Close" }).click();
  await expect(panel).toBeHidden();
  await expect(bar).toBeFocused();
});

test("all reviews open in the middle, or fill a phone, and stay the same size", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  const reviews = page.getByRole("dialog", { name: "All reviews" });
  const screen = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const width = screen.width < 768 ? screen.width : Math.min(screen.width - 96, 1024);
  const height = screen.width < 768 ? screen.height : screen.height - Math.min(96, screen.height * 0.1);

  async function expectInTheMiddle() {
    // It moves a little while it opens.
    await expect(async () => {
      const box = await reviews.boundingBox();
      expect(box?.width).toBeCloseTo(width, 0);
      expect(box?.height).toBeCloseTo(height, 0);
      expect(box?.x).toBeCloseTo((screen.width - width) / 2, 0);
      expect(box?.y).toBeCloseTo((screen.height - height) / 2, 0);
    }).toPass();
  }

  await expect(async () => {
    await page.getByRole("button", { name: "See all 128" }).click();
    await expect(reviews).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expectInTheMiddle();

  await reviews.getByLabel("Stars").selectOption("1 star");
  await expect(reviews.getByRole("article")).toHaveCount(3);
  await expectInTheMiddle();
});
