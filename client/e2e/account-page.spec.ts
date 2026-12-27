import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, signInThrough, test } from "./fixtures";

/** Goes there through the navbar, or the sidebar on phones. A reload would sign them out. */
async function viewAccount(page: Page) {
  const menu = page.getByRole("banner").getByRole("button", { name: "Menu", exact: true });
  if (await menu.isVisible()) await menu.click();
  else await page.getByRole("button", { name: /^Your account/ }).hover();
  await page.getByRole("link", { name: "View account" }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/account$/);
}

async function signInWithGoogle(page: Page) {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Where to eat" })).toBeVisible();
}

const information = (page: Page) => page.getByRole("region", { name: "Account information" });
/** Reviews, their average, dishes and places, at the top. */
const numbers = (page: Page) => page.locator("main header").getByRole("definition");
const dishes = (page: Page) => page.getByRole("region", { name: "Dishes you added" });
const reviews = (page: Page) => page.getByRole("region", { name: "Your reviews" });

test("shows who is signed in, and slides in", async ({ page }) => {
  await signInWithGoogle(page);
  const arrival = page.waitForFunction(
    () => document.getAnimations().some((animation) => animation instanceof CSSAnimation && animation.animationName === "profile-arrives"),
    undefined,
    { timeout: 10_000 },
  );
  await Promise.all([arrival, viewAccount(page)]);

  await expect(page.getByRole("heading", { level: 1, name: "Kai M." })).toBeVisible();
  for (const value of ["kai@dlsu.edu.ph", "DLSU", "Google"]) {
    await expect(information(page).getByRole("definition").filter({ hasText: value }).first()).toBeVisible();
  }
  // The made-up posts everyone gets for now.
  await expect(reviews(page).getByRole("listitem")).toHaveCount(3);
  await expect(dishes(page).getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("region", { name: "Restaurants you added" }).getByRole("article")).toHaveCount(3);
  await expect(numbers(page)).toHaveText(["3", "4.0 stars", "3", "3"]);
});

test("lists what they wrote, and a new name goes on it too", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  await signInThrough(page, "Give 4 stars");
  const form = page.getByRole("dialog", { name: "Your review" });
  await form.getByLabel("What should other students know?").fill("Ask for extra sauce.");
  await form.getByRole("button", { name: "Post review" }).click();
  await expect(form).toBeHidden();
  await viewAccount(page);
  await expect(reviews(page).getByRole("listitem").first()).toContainText("Ask for extra sauce.");
  await expect(numbers(page)).toHaveText(["4", "4.0 stars", "3", "3"]);

  const edit = page.getByRole("button", { name: "Edit profile" });
  const profile = page.getByRole("dialog", { name: "Edit profile" });
  await edit.click();
  await profile.getByLabel("Name").fill(" ");
  await profile.getByRole("button", { name: "Save" }).click();
  await expect(profile.getByText("Enter your name.")).toBeVisible();
  await expect(profile.getByLabel("Name")).toBeFocused();
  await profile.getByLabel("Name").fill("Kai Mendoza");
  await profile.getByLabel("Bio").fill("Always looking for sisig");
  await profile.getByRole("button", { name: "Save" }).click();
  await expect(profile).toBeHidden();
  await expect(edit).toBeFocused();

  await expect(page.getByRole("heading", { level: 1, name: "Kai Mendoza" })).toBeVisible();
  await expect(page.getByText("Always looking for sisig")).toBeVisible();
  await expect(reviews(page)).toContainText("Ask for extra sauce.");
  await reviews(page).getByRole("link", { name: "Kanto Kusina" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Kanto Kusina" })).toBeVisible();
  await expect(page.getByRole("article").first()).toContainText("Kai Mendoza");
});

test("lists the dishes they added, also under a new name", async ({ page }) => {
  await page.goto("/restaurants/aling-berta");
  await signInThrough(page, "Add an item");
  const form = page.getByRole("dialog", { name: "Add an item" });
  await form.getByLabel("Name", { exact: true }).fill("Lugaw with egg");
  await form.getByLabel("Price in pesos").fill("45");
  if (await form.getByLabel("Group", { exact: true }).isVisible()) await form.getByLabel("Group", { exact: true }).selectOption("New group");
  await form.getByLabel("Name of the new group").fill("Merienda");
  await form.getByRole("button", { name: "Add to menu" }).click();
  await expect(form).toBeHidden();
  await viewAccount(page);

  await expect(numbers(page)).toHaveText(["3", "4.0 stars", "4", "3"]);
  await expect(dishes(page).getByRole("listitem").first()).toContainText("₱45");
  await page.getByRole("button", { name: "Edit profile" }).click();
  await page.getByLabel("Name").fill("Kai Mendoza");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(dishes(page)).toContainText("Lugaw with egg");

  expect((await new AxeBuilder({ page }).exclude("dialog").analyze()).violations).toEqual([]);
  await dishes(page).getByRole("link").first().click();
  await expect(page).toHaveURL(/aling-berta$/);
});

test("keeps both buttons side by side on the smallest phones", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/account");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page).toHaveURL(/\/account$/);
  const main = page.getByRole("main");
  const edit = await main.getByRole("button", { name: "Edit profile" }).boundingBox();
  const signOut = await main.getByRole("button", { name: "Sign out" }).boundingBox();
  expect(edit).not.toBeNull();
  expect(signOut?.y).toBe(edit?.y);
});

test("asks people who aren't signed in to do that first, then shows their account", async ({ page }) => {
  await page.goto("/account");
  await expect(page).toHaveURL(/\/sign-in\?to=account$/);
  await expect(page.getByText("Sign in to see your account.")).toBeVisible();

  // Signing up instead also leads there.
  await page.getByRole("main").getByRole("link", { name: "Sign up" }).click();
  await expect(page).toHaveURL(/\/sign-up\?to=account$/);
  await page.getByLabel("Name").fill("Ana Cruz");
  await page.getByLabel("Email").fill("ana@example.com");
  await page.getByLabel("Password", { exact: true }).fill("sisig-rice-forever");
  await page.getByLabel("Password", { exact: true }).press("Enter");
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole("heading", { level: 1, name: "Ana Cruz" })).toBeVisible();
});

test("never leads to another site after signing in", async ({ page }) => {
  await page.goto("/sign-in?to=https://example.com");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Where to eat" })).toBeVisible();
});

for (const place of ["the page", "the navbar"]) {
  test(`signing out from ${place} goes home, and going back doesn't show the account`, async ({ page }) => {
    await signInWithGoogle(page);
    await viewAccount(page);
    if (place === "the page") await page.getByRole("main").getByRole("button", { name: "Sign out" }).click();
    else {
      const menu = page.getByRole("banner").getByRole("button", { name: "Menu", exact: true });
      if (await menu.isVisible()) await menu.click();
      else await page.getByRole("button", { name: /^Your account/ }).hover();
      await page.getByRole("banner").getByRole("button", { name: "Sign out" }).filter({ visible: true }).click();
    }
    await expect(page.getByRole("heading", { level: 1, name: "Where to eat" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Your account/ })).toHaveCount(0);

    // As a link someone kept, inside the same tab.
    await page.evaluate(() => {
      window.history.pushState(null, "", "/account");
      window.history.pushState(null, "", "/");
    });
    await page.goBack();
    await expect(page).toHaveURL(/\/sign-in\?to=account$/);
  });
}

for (const width of [undefined, 320]) {
  test(`is accessible when signed in and fits ${width ? `a ${width}px wide screen` : "the screen"}`, async ({ page }) => {
    if (width) await page.setViewportSize({ width, height: 800 });
    await signInWithGoogle(page);
    await viewAccount(page);
    const fadedIn = () => page.evaluate(() => Promise.allSettled(document.getAnimations().map(({ finished }) => finished)).then(() => undefined));
    await expect(page.getByRole("heading", { level: 1, name: "Kai M." })).toBeVisible();
    await fadedIn();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

    await page.getByRole("button", { name: "Edit profile" }).click();
    await expect(page.getByRole("dialog", { name: "Edit profile" })).toBeVisible();
    await fadedIn();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}
