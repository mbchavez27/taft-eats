import AxeBuilder from "@axe-core/playwright";
import type { BrowserContext, Page } from "@playwright/test";
import { expect, searchFor, signInThrough, signUpThrough, test, useEmptyMap } from "./fixtures";

const photo = "public/sample-restaurant-640.webp";

/** Someone standing at Agno. */
async function standAtAgno(context: BrowserContext) {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 14.5677, longitude: 120.9911 });
}

const formOf = (page: Page) => page.getByRole("dialog", { name: "Add a restaurant" });

async function addKuyas(page: Page) {
  const form = formOf(page);
  await form.getByLabel("Name", { exact: true }).fill("Kuya's Grill");
  await form.getByLabel("Kind of food").selectOption("Another kind");
  await form.getByLabel("Kind of food").fill("Barbecue");
  await form.getByLabel(/^Photos/).setInputFiles(photo);
  await form.getByLabel("Pictures of the menu").setInputFiles(["public/sample-menu-paper-640.webp", "public/sample-menu-board-640.webp"]);
  await form.getByLabel("Dish", { exact: true }).fill("Pork sinigang");
  await form.getByLabel("Food type").selectOption("Soup");
  await form.getByLabel("Price", { exact: true }).fill("95");
  await form.getByRole("button", { name: "Use my location" }).click();
  await expect(form.getByText(/^Pinned\. Near/)).toBeVisible();
  await form.getByLabel("Building").selectOption("Agno Food Court");
  await form.getByLabel("Where to look (optional)").fill("Stall 30");
  await form.getByLabel("Cheapest meal").fill("70");
  await form.getByLabel("Priciest meal").fill("150");
  await form.getByLabel("Opens at").fill("10:00");
  await form.getByLabel("Closes at").fill("23:00");
  await expect(form.getByRole("status").filter({ hasText: "are saved" })).toHaveCount(2);
  // Tests are as fast as bots, so the form asks them to press again.
  await expect(async () => {
    await form.getByRole("button", { name: "Add restaurant" }).click({ timeout: 500 });
    await expect(form).toBeHidden({ timeout: 700 });
  }).toPass();
}

test("adds a place that people can open", async ({ page, context }) => {
  await standAtAgno(context);
  await page.goto("/");
  await signUpThrough(page, "Add a restaurant", "Kai M.");
  await addKuyas(page);
  await expect(page.getByRole("button", { name: "Add a restaurant" })).toBeFocused();
  await expect(page.getByText("Added Kuya's Grill.")).toBeVisible();
  await page.getByRole("link", { name: "See Kuya's Grill" }).click();

  await expect(page).toHaveURL(/\/restaurants\/kuyas-grill$/);
  await expect(page.getByRole("heading", { level: 1, name: "Kuya's Grill" })).toBeVisible();
  await expect(page).toHaveTitle("Kuya's Grill | Taft Eats");
  await expect(page.getByText("Not claimed yet")).toBeVisible();
  await expect(page.getByText("Pork sinigang")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Open menu page/ })).toHaveCount(2);
  await expect(page.getByText("Inside Agno Food Court")).toBeVisible();
  await expect.poll(() => page.locator('img[src^="/photos/"]').first().evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByText("Stall 30")).toBeVisible();

  // The server doesn't have it yet, so whoever adds to it hears that.
  await page.getByRole("button", { name: "Add an item" }).click();
  const item = page.getByRole("dialog", { name: "Add an item" });
  await item.getByLabel("Name", { exact: true }).fill("Pork barbecue");
  await item.getByLabel("Price in pesos").fill("70");
  await item.getByLabel("Food type", { exact: true }).selectOption("Soup");
  await item.getByRole("button", { name: "Add to menu" }).click();
  const notYet = "This place is only on your screen for now, so nothing can be added to it yet.";
  await expect(item.getByRole("alert").filter({ hasText: notYet })).toBeVisible();
  await item.getByRole("button", { name: "Cancel" }).click();

  await page.getByRole("button", { name: "Give 5 stars" }).click();
  const review = page.getByRole("dialog", { name: "Your review" });
  await review.getByLabel("What should other students know?").fill("Smoky and cheap.");
  await review.getByRole("button", { name: "Post review" }).click();
  await expect(review.getByRole("alert").filter({ hasText: notYet })).toBeVisible();
  await review.getByRole("button", { name: "Cancel" }).click();
  expect((await new AxeBuilder({ page }).exclude("dialog").analyze()).violations).toEqual([]);

  await page.getByRole("link", { name: "Taft Eats" }).click();
  if (await page.getByRole("banner").getByRole("button", { name: "Menu", exact: true }).isVisible()) await page.getByRole("banner").getByRole("button", { name: "Menu", exact: true }).click();
  else await page.getByRole("button", { name: /^Your account/ }).hover();
  await page.getByRole("link", { name: "View account" }).filter({ visible: true }).click();
  await expect(page.getByRole("region", { name: "Restaurants you added" }).getByRole("article").first()).toContainText("Kuya's Grill");
});

test("offers to add a place when a search finds nothing", async ({ page, context }) => {
  await standAtAgno(context);
  await page.goto("/");
  await searchFor(page, "Kuya's Grill");
  await expect(page.getByText("No places match your search.")).toBeVisible();
  await signInThrough(page, "Add a restaurant");
  await addKuyas(page);
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("article")).toContainText("Kuya's Grill");
  await expect(page.getByRole("button", { name: "Add a restaurant" })).toBeFocused();
});

test("says what to fix, starting at the first wrong box", async ({ page }) => {
  await page.goto("/");
  await signInThrough(page, "Add a restaurant");
  const form = formOf(page);
  const add = form.getByRole("button", { name: "Add restaurant" });
  await expect(form.getByRole("heading", { name: "Add a restaurant" })).toBeFocused();
  await add.click();
  await expect(form.getByLabel("Name", { exact: true })).toBeFocused();
  await expect(form.getByText("Enter when it closes.")).toBeVisible();
  await expect(form).toHaveCSS("opacity", "1");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  for (const words of ["Add at least one photo.", "Add at least one picture of the menu.", "Add at least one dish.", "Choose a food type.", "Choose a building, or that it isn't in one.", "Use your location, or move the map until the pin is on the door."]) {
    await expect(form.getByText(words)).toBeVisible();
  }
  await form.getByLabel(/^Photos/).setInputFiles("package.json");
  await expect(form.getByText("Only JPEG, PNG and WebP photos work.")).toBeVisible();
  await form.getByLabel(/^Photos/).setInputFiles({ name: "fake.png", mimeType: "image/png", buffer: Buffer.from("not a photo") });
  await expect(form.getByText("Use a real photo, at least 300 pixels on each side.")).toBeVisible();
  await form.getByLabel("Name", { exact: true }).fill("asdfghjkl");
  await add.click();
  await expect(form.getByText("This doesn't look real. Check it and try again.")).toBeVisible();

  await form.getByLabel("Name", { exact: true }).fill("Kanto Kusina");
  await form.getByLabel("Building").selectOption("Agno Food Court");
  await add.click();
  await expect(form.getByText("Kanto Kusina is already here.")).toBeVisible();
  await form.getByLabel("Name", { exact: true }).fill("Kuya's Grill");
  await form.getByLabel("Kind of food").selectOption("Another kind");
  await add.click();
  // The dropdown became a box to type in, and can go back.
  const kind = form.getByLabel("Kind of food");
  await expect(kind).toBeFocused();
  await kind.fill("hahaha");
  await add.click();
  await expect(form.getByText("This doesn't look real. Check it and try again.")).toBeVisible();
  await form.getByRole("button", { name: "Back to the list" }).click();
  await expect(kind).toBeFocused();
  await kind.selectOption("Filipino");
  await form.getByRole("button", { name: "Close" }).click();
  await expect(form).toBeHidden();
});

test("puts the pin where someone moves the map, and removes photos and dishes", async ({ page }) => {
  await useEmptyMap(page);
  await page.goto("/");
  await signInThrough(page, "Add a restaurant");
  const form = formOf(page);
  await form.getByLabel(/^Photos/).setInputFiles(photo);
  await expect(form.getByRole("button", { name: "Remove photo 1" })).toBeVisible();
  await form.getByLabel(/^Photos/).setInputFiles(photo);
  await expect(form.getByText("You already added that one.")).toBeVisible();
  await form.getByLabel(/^Photos/).setInputFiles("public/sample-restaurant-dumplings-640.webp");
  await form.getByRole("button", { name: "Remove photo 2" }).click();
  await expect(form.getByRole("list", { name: "Chosen photos" }).getByRole("listitem")).toHaveCount(1);
  await expect(form.getByLabel(/^Photos/)).toBeFocused();

  await form.getByRole("button", { name: "Add another dish" }).click();
  await expect(form.getByLabel("Dish 2", { exact: true })).toBeFocused();
  await form.getByLabel("Food type 2").selectOption("Other type");
  await expect(form.getByLabel("Food type 2")).toBeFocused();
  await form.getByLabel("Food type 2").fill("Sizzling plates");
  await form.getByRole("button", { name: "Remove dish 2" }).click();
  await expect(form.getByLabel("Dish", { exact: true })).toBeFocused();

  const map = form.getByRole("region", { name: "Map" });
  await expect(form.getByText("Move the map until the pin is on the door.")).toBeVisible();
  await map.focus();
  await expect(async () => {
    await map.press("ArrowUp");
    await expect(form.getByText(/^Pinned\. Near/)).toBeVisible({ timeout: 1000 });
  }).toPass();
});

test("moves the pin to the building someone chooses, also after using their location", async ({ page, context }) => {
  await standAtAgno(context);
  await useEmptyMap(page);
  await page.goto("/");
  await signInThrough(page, "Add a restaurant");
  const form = formOf(page);
  await form.getByRole("button", { name: "Add restaurant" }).click();
  await expect(form.getByText("Use your location, or move the map until the pin is on the door.")).toBeVisible();
  await form.getByRole("button", { name: "Use my location" }).click();
  await expect(form.getByText(/^Pinned\. Near Agno Food Court/)).toBeVisible();
  await form.getByLabel("Building").selectOption("EGI Taft Tower");
  await expect(form.getByText("Choose a building, or that it isn't in one.")).toHaveCount(0);
  await expect(form.getByText(/^Pinned\. Near EGI Taft Tower/)).toBeVisible();
  await form.getByLabel("Building").selectOption("UMall, University Mall");
  await expect(form.getByText(/^Pinned\. Near UMall/)).toBeVisible();
  // Outside of the known buildings, the pin stays.
  await form.getByLabel("Building").selectOption("Not in one of these");
  await expect(form.getByText(/^Pinned\. Near UMall/)).toBeVisible();
  await form.getByRole("button", { name: "Use my location" }).click();
  await expect(form.getByText(/^Pinned\. Near Agno Food Court/)).toBeVisible();
});

test("keeps the button and the sort on one line", async ({ page }) => {
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto("/");
    const button = await page.getByRole("button", { name: "Add a restaurant" }).boundingBox();
    const sort = await page.getByLabel("Sort by").boundingBox();
    if (!button || !sort) throw new Error("Both should show");
    expect(Math.abs(button.y + button.height / 2 - (sort.y + sort.height / 2))).toBeLessThan(6);
    expect(button.x + button.width).toBeLessThanOrEqual(sort.x);
  }
});

test("takes other hours for some days, and shows them on the page", async ({ page, context }) => {
  await standAtAgno(context);
  await page.goto("/");
  await signInThrough(page, "Add a restaurant");
  const form = formOf(page);
  await form.getByLabel("Opens at").fill("10:00");
  await form.getByLabel("Closes at").fill("23:00");
  await form.getByText("Sun", { exact: true }).click();
  await expect(form.getByRole("checkbox", { name: "Sunday" })).not.toBeChecked();
  await form.getByLabel("Some days have different hours").check();
  await expect(form.getByRole("group", { name: "Sunday" })).toHaveCount(0);
  const saturday = form.getByRole("group", { name: "Saturday" });
  await expect(saturday.getByLabel("Opens at")).toHaveValue("10:00");
  await saturday.getByLabel("Closes at").fill("");
  await form.getByRole("button", { name: "Add restaurant" }).click();
  await expect(saturday.getByText("Enter when it closes.")).toBeVisible();
  await expect(form).toHaveCSS("opacity", "1");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await saturday.getByLabel("Closes at").fill("15:00");
  await form.getByLabel("Some days have different hours").uncheck();
  await form.getByLabel("Some days have different hours").check();
  await expect(saturday.getByLabel("Closes at")).toHaveValue("15:00");
});
