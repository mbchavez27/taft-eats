import type { Page } from "@playwright/test";
import { expect, test, useEmptyMap } from "./fixtures";

const atEgi = { latitude: 14.56023, longitude: 120.99481 };
const inQuezonCity = { latitude: 14.676, longitude: 121.0437 };

const list = (page: Page) => page.getByRole("region", { name: "Places" });
const locateButton = (page: Page) => page.getByRole("button", { name: "Show my location" });
const youDot = (page: Page) => page.getByText("You", { exact: true });

async function pick(page: Page, name: RegExp) {
  await list(page).getByRole("button", { name }).click();
}

test.beforeEach(async ({ page }) => {
  await useEmptyMap(page);
});

test("shows the way to every place once the location is known, and never sends it", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation(atEgi);
  const sent: string[] = [];
  page.on("request", (request) => sent.push(`${request.url()} ${request.postData() ?? ""}`));
  await page.goto("/?view=map&landmark=agno");
  await locateButton(page).click();
  await expect(youDot(page)).toBeVisible();

  await pick(page, /^Kanto Kusina/);
  const walk = page.getByText(/^\d+ min walk from you/);
  await expect(walk).toBeVisible();
  const first = await walk.textContent();
  await pick(page, /^Aling Berta/);
  await expect(page.getByRole("heading", { name: /^Aling Berta/ })).toBeVisible();
  await expect(walk).toBeVisible();
  await expect(walk).not.toHaveText(first ?? "");

  expect(sent.filter((request) => /14\.560|120\.994/.test(request))).toEqual([]);
  expect(page.url()).not.toContain("14.56");
});

test("the card and the location button cover neither the visitor nor the place", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation(atEgi);
  await page.goto("/?view=map&landmark=agno");
  await locateButton(page).click();
  await expect(youDot(page)).toBeVisible();
  await pick(page, /^Kanto Kusina/);
  await expect(page.getByText(/^\d+ min walk from you/)).toBeVisible();

  const map = page.getByRole("region", { name: "Map" });
  const card = page.locator("[aria-live]").filter({ has: page.getByRole("link", { name: "See details" }) });
  const pin = page.getByRole("button", { name: /^Kanto Kusina, from/ });
  // The map is still moving at first.
  await expect(async () => {
    const [inside, cover, locate, ...spots] = await Promise.all([map, card, locateButton(page), pin, youDot(page)].map((part) => part.boundingBox()));
    for (const spot of spots) {
      if (!inside || !cover || !locate || !spot) throw new Error("Something isn't on the page");
      expect(spot.x >= cover.x + cover.width || spot.y + spot.height <= cover.y).toBe(true);
      expect(spot.x >= locate.x + locate.width || spot.y >= locate.y + locate.height).toBe(true);
      expect(spot.x).toBeGreaterThanOrEqual(inside.x);
      expect(spot.y).toBeGreaterThanOrEqual(inside.y);
      expect(spot.x + spot.width).toBeLessThanOrEqual(inside.x + inside.width);
    }
  }).toPass({ timeout: 5000 });
});

test("offers the way to someone who said no at first, and closes with the card", async ({ page }) => {
  await page.addInitScript((coords) => {
    let hasAsked = false;
    navigator.geolocation.getCurrentPosition = (found, failed) => {
      if (hasAsked) found({ coords } as GeolocationPosition);
      else failed?.({} as GeolocationPositionError);
      hasAsked = true;
    };
  }, atEgi);
  await page.goto("/?view=map&landmark=agno");
  await pick(page, /^Kanto Kusina/);
  const showTheWay = page.getByRole("button", { name: "Show the way from me" });
  await expect(showTheWay).toBeVisible();
  await expect(youDot(page)).toBeHidden();

  await showTheWay.press("Enter");
  await expect(page.getByText(/^\d+ min walk from you/)).toBeVisible();
  // Still there, so nobody using a keyboard loses their place.
  await expect(page.getByRole("button", { name: "Update" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByText(/^\d+ min walk from you/)).toBeHidden();
});

test("links to walking directions, with only the place filled in", async ({ page }) => {
  await page.goto("/?view=map&landmark=agno");
  await pick(page, /^Kanto Kusina/);
  await expect(page.getByRole("link", { name: /^Directions on Google Maps/ })).toHaveAttribute("href", /destination=14\.5667%2C120\.9924&travelmode=walking$/);
  await expect(page.getByRole("link", { name: /^Directions on OpenStreetMap/ })).toHaveAttribute("href", /route=%3B14\.5667%2C120\.9924$/);
});

test("says so when the visitor is far away, and stays in Taft", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation(inQuezonCity);
  await page.goto("/?view=map&landmark=agno");
  await locateButton(page).click();
  await expect(page.getByText("You're far from Taft right now.")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Kanto Kusina, from/ })).toBeInViewport();

  await pick(page, /^Kanto Kusina/);
  await expect(page.getByText("You're too far to walk.")).toBeVisible();
  await expect(page.getByRole("link", { name: /^Get directions on Google Maps/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Directions on/ })).toHaveCount(0);
});

test("the locate button says so when it fails", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (_found, failed) => failed?.({} as GeolocationPositionError);
  });
  await page.goto("/?view=map");
  await locateButton(page).press("Enter");
  await expect(page.getByText("We couldn't get your location.")).toBeVisible();
  await expect(locateButton(page)).toBeFocused();
});
