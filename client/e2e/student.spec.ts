import { expect, signInThrough, test } from "./fixtures";

test("a name on a review opens that person's page, without anything private", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  await page.getByRole("article").getByRole("link", { name: "Ana R." }).first().click();

  await expect(page).toHaveURL(/\/students\/ana-r$/);
  await expect(page.getByRole("heading", { level: 1, name: "Ana R." })).toBeVisible();
  const main = page.getByRole("main");
  await expect(main.getByRole("region", { name: "About Ana" })).toContainText("Reviewing since");
  await expect(main.getByRole("region", { name: "Ana's reviews" })).toContainText("Kanto Kusina");
  await expect(main.getByRole("region", { name: "Restaurants Ana added" })).toBeVisible();
  await expect(main.getByRole("button", { name: /Edit profile|Sign out/ })).toHaveCount(0);
  await expect(main).not.toContainText(/@|Signs in with/);
});

test("the window with all reviews leads there too, and long lists open further", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  const window = page.getByRole("dialog", { name: "All reviews" });
  await expect(async () => {
    await page.getByRole("button", { name: /^See all \d/ }).click();
    await expect(window).toBeVisible({ timeout: 1000 });
  }).toPass();
  await window.getByRole("button", { name: /^Show \d+ more/ }).click();
  await window.getByRole("link", { name: "Aira P." }).first().click();

  const reviews = page.getByRole("region", { name: "Aira's reviews" });
  await expect(reviews.getByRole("listitem")).toHaveCount(5);
  await reviews.getByRole("button", { name: "View more" }).click();
  expect(await reviews.getByRole("listitem").count()).toBeGreaterThan(5);
});

test("your own name opens your account", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  await signInThrough(page, "Give 4 stars");
  const form = page.getByRole("dialog", { name: "Your review" });
  await form.getByLabel("What should other students know?").fill("Ask for extra sauce.");
  await form.getByRole("button", { name: "Post review" }).click();
  await expect(form).toBeHidden();
  await page.getByRole("article").getByRole("link", { name: "Kai M." }).first().click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole("button", { name: "Edit profile" })).toBeVisible();
});

test("says so when nobody has that name", async ({ page }) => {
  const response = await page.goto("/students/nobody");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "We couldn't find this person" })).toBeVisible();
});
