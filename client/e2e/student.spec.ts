import { expect, signInThrough, test } from "./fixtures";

test("a name on a review opens that person's page, without anything private", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  await page.getByRole("article").getByRole("link", { name: "Ana R." }).first().click();

  await expect(page).toHaveURL(/\/students\/[0-9a-f-]{36}$/);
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

test("two people on one device have their own reviews, also with the same name", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  await signInThrough(page, "Give 4 stars");
  const form = page.getByRole("dialog", { name: "Your review" });
  await form.getByLabel("What should other students know?").fill("Ask for extra sauce.");
  await form.getByRole("button", { name: "Post review" }).click();
  await expect(form).toBeHidden();

  await page.getByRole("article").getByRole("link", { name: "Kai M." }).first().click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.getByRole("link", { name: "Kanto Kusina" }).first().click();
  await page.getByRole("button", { name: "Give 2 stars" }).click();
  await page.getByRole("dialog", { name: "Sign in to write a review" }).getByRole("link", { name: "Sign up" }).click();
  await page.getByLabel("Name").fill("Kai M.");
  await page.getByLabel("Email").fill("other@gmail.com");
  await page.getByLabel("Password", { exact: true }).fill("long enough");
  await page.getByRole("main").getByRole("button", { name: "Sign up" }).click();

  // Nothing of the first person is in the form.
  const words = form.getByLabel("What should other students know?");
  await expect(words).toHaveValue("");
  await words.fill("Too salty for me.");
  await form.getByRole("button", { name: "Post review" }).click();
  await expect(form).toBeHidden();
  await expect(page.getByRole("button", { name: "See all 130" })).toBeVisible();
  const reviews = page.getByRole("article");
  await expect(reviews.nth(0)).toContainText("Too salty for me.");
  await expect(reviews.nth(1)).toContainText("Ask for extra sauce.");

  // The same name, but the page of the other one.
  await reviews.nth(1).getByRole("link", { name: "Kai M." }).click();
  await expect(page).toHaveURL(/\/students\/student-1$/);
  await expect(page.getByRole("region", { name: "Kai's reviews" })).toContainText("Ask for extra sauce.");
  await expect(page.getByRole("region", { name: "Kai's reviews" })).not.toContainText("Too salty for me.");
  await expect(page.getByRole("main")).not.toContainText(/@/);
});
