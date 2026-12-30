import AxeBuilder from "@axe-core/playwright";
import { test as plainTest, type Page } from "@playwright/test";
import { expect, newEmail, password, signUp, test } from "./fixtures";

const lost = "No connection. Check your internet, then try again.";

/** Holds back what our pages ask the server while the page is open. */
async function slowDown(page: Page, ms: number) {
  await page.route(/\.data(\?|$)/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, ms));
    await route.continue();
  });
}

test("a form without a connection keeps the page and the words, and works later", async ({ page, context }) => {
  const email = newEmail();
  await page.goto("/sign-up", { waitUntil: "networkidle" });
  await context.setOffline(true);
  await signUp(page, "Mika", email);

  await expect(page.getByRole("alert").filter({ hasText: lost })).toBeVisible();
  await expect(page.getByLabel("Name")).toHaveValue("Mika");
  await expect(page.getByLabel("Email")).toHaveValue(email);
  await expect(page.getByLabel("Password", { exact: true })).toHaveValue(password);
  await expect(page.getByRole("heading", { level: 1, name: "Sign up" })).toBeVisible();

  await context.setOffline(false);
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("Google sign-in without a connection says so", async ({ page, context }) => {
  await page.goto("/sign-in", { waitUntil: "networkidle" });
  await context.setOffline(true);
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.getByRole("alert").filter({ hasText: lost })).toBeVisible();
});

test("a place opens by itself once the connection is back", async ({ page, context }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await context.setOffline(true);
  await page.getByRole("link", { name: "Wing Theory" }).first().click();

  const news = page.getByRole("status").filter({ hasText: "No connection. The page opens by itself once you're back online." });
  await expect(news).toBeAttached();
  await expect(page.locator("[popover]")).toBeInViewport();
  await expect(page.getByRole("heading", { level: 1, name: "Where to eat" })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await context.setOffline(false);
  await expect(page.getByRole("heading", { level: 1, name: "Wing Theory" })).toBeVisible();
  await expect(page).toHaveURL(/wing-theory$/);
  await expect(news).toHaveCount(0);
});

test("going somewhere else ends the waiting", async ({ page, context }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await context.setOffline(true);
  await page.getByRole("link", { name: "Wing Theory" }).first().click();
  await expect(page.locator("[popover]")).toBeVisible();

  // Needs nothing from the server, and its code is already here.
  await page.evaluate(() => document.querySelector<HTMLAnchorElement>('a[href="/sign-in"]')?.click());
  await expect(page.getByRole("heading", { level: 1, name: "Sign in" })).toBeVisible();
  await expect(page.locator("[popover]")).toHaveCount(0);
  await context.setOffline(false);
  await expect(page.getByRole("heading", { level: 1, name: "Sign in" })).toBeVisible();
});

test("signing out without a connection says they are still signed in", async ({ page, context }) => {
  await page.goto("/sign-up");
  await signUp(page, "Mika");
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/account", { waitUntil: "networkidle" });
  await context.setOffline(true);
  await page.getByRole("main").getByRole("button", { name: "Sign out" }).click();
  await expect(page.locator("[popover]")).toHaveText("No connection. You're still signed in.");
});

test("shows that a slow page is on its way, and nothing for a fast one", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const loading = page.getByRole("status").filter({ hasText: "Loading the page" });
  await page.evaluate(() => {
    new MutationObserver(() => {
      if (document.body.textContent.includes("Loading the page")) document.documentElement.dataset.sawLoading = "yes";
    }).observe(document.body, { childList: true, subtree: true });
  });
  // Needs nothing from the server.
  await page.evaluate(() => document.querySelector<HTMLAnchorElement>('a[href="/sign-in"]')?.click());
  await expect(page.getByRole("heading", { level: 1, name: "Sign in" })).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-saw-loading");
  await page.goBack();

  await slowDown(page, 1500);
  await page.getByRole("link", { name: "Wing Theory" }).first().click();
  await expect(loading).toBeAttached();
  await expect(page.getByRole("heading", { level: 1, name: "Wing Theory" })).toBeVisible();
  await expect(loading).toHaveCount(0);
});

test("a slow form shows that it is busy, keeps its size, and is sent once", async ({ page }) => {
  await page.goto("/sign-in", { waitUntil: "networkidle" });
  await slowDown(page, 1500);
  let sent = 0;
  page.on("request", (request) => {
    if (request.method() === "POST") sent++;
  });
  const button = page.getByRole("main").getByRole("button", { name: "Sign in" });
  const before = await button.boundingBox();
  await page.getByLabel("Email").fill(newEmail());
  await page.getByLabel("Password", { exact: true }).fill(password);
  await button.click();
  await button.click();

  await expect(page.getByRole("status").filter({ hasText: "One moment" })).toBeAttached();
  const during = await button.boundingBox();
  expect([during?.width, during?.height]).toEqual([before?.width, before?.height]);
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("status").filter({ hasText: "One moment" })).toHaveCount(0);
  expect(sent).toBe(1);
});

// The usual one fails on any answer that went wrong, which is the point here.
plainTest("a page that couldn't load can be tried again", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.route(/wing-theory\.data/, (route) => route.fulfill({ status: 500, body: "" }));
  await page.getByRole("link", { name: "Wing Theory" }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "This page couldn't load" })).toBeVisible();
  await expect(page.getByRole("link", { name: "See all restaurants" })).toBeVisible();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Wing Theory" })).toBeVisible();
});
