import { expect, test } from "./fixtures";

const atEgi = { latitude: 14.56023, longitude: 120.99481 };
/** About 3.5 km from campus. */
const inIntramuros = { latitude: 14.5958, longitude: 120.9772 };
const inQuezonCity = { latitude: 14.676, longitude: 121.0437 };
const address = "/restaurants/kanto-kusina";

test("shows the way from the visitor, and never sends where they are", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation(atEgi);
  const sent: string[] = [];
  page.on("request", (request) => sent.push(`${request.url()} ${request.postData() ?? ""}`));
  await page.goto(address);

  await expect(async () => {
    await page.getByRole("button", { name: "Show the way from me" }).click({ timeout: 1000 });
    await expect(page.getByText(/^\d+ min walk from you/)).toBeVisible({ timeout: 2000 });
  }).toPass();
  await expect(page.getByRole("button", { name: "Update" })).toBeVisible();
  expect(sent.filter((request) => /14\.560|120\.994/.test(request))).toEqual([]);
  expect(page.url()).toMatch(/kanto-kusina$/);
});

test("doesn't ask for the location by itself", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = () => document.documentElement.setAttribute("data-asked", "");
  });
  await page.goto(address);
  // Shows once the page's scripts are running.
  await expect(page.getByText("The map couldn't load.")).toBeVisible();

  await expect(page.locator("html")).not.toHaveAttribute("data-asked");
  await page.getByRole("button", { name: "Show the way from me" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-asked");
  await expect(page.getByRole("button", { name: "Finding you…" })).toBeVisible();
});

test("says so when it can't get the location", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (_found, failed) => failed?.({} as GeolocationPositionError);
  });
  await page.goto(address);
  await expect(page.getByText("The map couldn't load.")).toBeVisible();
  await page.getByRole("button", { name: "Show the way from me" }).press("Enter");

  await expect(page.getByText("We couldn't get your location.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Try again" })).toBeFocused();
});

test("points to Google Maps when the visitor is far away", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation(inQuezonCity);
  await page.goto(address);
  await expect(page.getByText("The map couldn't load.")).toBeVisible();
  await page.getByRole("button", { name: "Show the way from me" }).click();

  await expect(page.getByText("You're too far to walk.")).toBeVisible();
  // No way to travel is filled in, so they can pick a commute.
  await expect(page.getByRole("link", { name: "Get directions on Google Maps" })).toHaveAttribute("href", /destination=14\.5667%2C120\.9924$/);
  await expect(page.getByRole("link", { name: "Directions on OpenStreetMap" })).toBeHidden();
});

test("loads more streets only for someone farther away", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation(inIntramuros);
  const streets: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("streets-")) streets.push(request.url());
  });
  await page.goto(address);
  await expect(page.getByText("The map couldn't load.")).toBeVisible();
  expect(streets).toEqual([]);
  await page.getByRole("button", { name: "Show the way from me" }).click();

  await expect(page.getByText(/^\d+ (min|hr).* walk from you/)).toBeVisible();
  expect(streets).toEqual([expect.stringContaining("streets-far")]);
});

test("shows the way right away to someone who shared their location at home", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation(atEgi);
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Nearest to you" })).toBeVisible();
  await page.locator('main a[href^="/restaurants/"]').first().click();

  await expect(page.getByText(/^\d+ min walk from you/)).toBeVisible();
});
