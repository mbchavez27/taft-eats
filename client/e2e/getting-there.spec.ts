import { expect, test } from "./fixtures";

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
  await expect(page.getByText("The map couldn't load. The directions still work.")).toBeVisible();
});

test("leads to a place close by, and back", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  // Shows once the page's scripts are running. The blocked map keeps the network from ever going quiet.
  await expect(page.getByText("The map couldn't load.")).toBeVisible();
  const other = page.getByRole("link", { name: /min from here/ }).first();
  const name = await other.locator("span").nth(1).textContent();
  await other.click();

  await expect(page).not.toHaveURL(/kanto-kusina/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name ?? "");
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(/kanto-kusina$/);
});
