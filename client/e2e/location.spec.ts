import { expect, test } from "./fixtures";

const atEgi = { latitude: 14.5602, longitude: 120.9948 };
const inQuezonCity = { latitude: 14.676, longitude: 121.0437 };

test("doesn't ask for the location on opening", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = () => document.documentElement.setAttribute("data-asked", "");
  });
  await page.goto("/", { waitUntil: "networkidle" });

  await expect(page.getByRole("heading", { name: "Closest to campus" })).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-asked");
  await page.getByRole("button", { name: /Use my location|Near me/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-asked");
});

test("shows the nearest places to someone who allows it", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation(atEgi);
  await page.goto("/", { waitUntil: "networkidle" });

  await expect(page.getByRole("heading", { name: "Nearest to you" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Use my location|Near me/ })).toBeHidden();
  expect(page.url()).not.toContain("14.56");
});

test("stays on campus for someone far away", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation(inQuezonCity);
  await page.goto("/", { waitUntil: "networkidle" });

  await expect(page.getByText("You're far from Taft right now.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Closest to campus" })).toBeVisible();
});

test("says so when the location doesn't come", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (_found, failed) => failed?.({} as GeolocationPositionError);
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Use my location|Near me/ }).click();

  await expect(page.getByText("We couldn't get your location.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Closest to campus" })).toBeVisible();
});
