import { expect, seeBlockedMap, test } from "./fixtures";

test("tells where a place is, how to find it and how far it is", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");

  await expect(page.getByText("Inside Agno Food Court")).toBeVisible();
  await expect(page.getByText("Agno St, Malate, Manila")).toBeVisible();
  await expect(page.getByRole("definition").filter({ hasText: "Stall 12" })).toBeVisible();
  await expect(page.getByRole("definition").filter({ hasText: "Open until 9 PM" })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "From DLSU" })).toContainText("3 min");
});

test("says so when the map can't load", async ({ page }) => {
  // Every test blocks the outside map service.
  await page.goto("/restaurants/kanto-kusina");
  await seeBlockedMap(page);
});

test("loads the map only when someone scrolls near it", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (request) => {
    if (/maplibre-gl.*\.js|openfreemap/.test(request.url())) asked.push(request.url());
  });
  await page.goto("/restaurants/kanto-kusina", { waitUntil: "networkidle" });
  expect(asked).toEqual([]);

  await seeBlockedMap(page);
  expect(asked).not.toEqual([]);
});

test("leads to a place close by, and back", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  await seeBlockedMap(page);
  const other = page.getByRole("link", { name: /min from here/ }).first();
  const name = await other.locator("span").nth(1).textContent();
  await other.click();

  await expect(page).not.toHaveURL(/kanto-kusina/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name ?? "");
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(/kanto-kusina$/);
});

test("shows the hours of the week", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  const hours = page.getByRole("definition").filter({ hasText: "Open until 9 PM" });
  await expect(hours).toContainText("Mon to Sat7 AM to 9 PM");
  await expect(hours).toContainText("SunClosed");
});

for (const [place, words, times] of [
  ["noodle-nook", "Closed until 5 PM", "5 PM to 1 AM"],
  ["umi-corner", "Closed until Tue 11 AM", "MonClosed"],
] as const) {
  test(`says when ${place} opens again`, async ({ page }) => {
    await page.goto(`/restaurants/${place}`);
    await expect(page.getByRole("definition").filter({ hasText: words })).toContainText(times);
  });
}
