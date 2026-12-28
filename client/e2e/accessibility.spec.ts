import AxeBuilder from "@axe-core/playwright";
import type { Locator } from "@playwright/test";
import { expect, openMapFilters, signInThrough, test, useEmptyMap } from "./fixtures";

const addresses = [
  "/",
  "/?view=map",
  "/?search=nothing-like-this",
  "/restaurants/kanto-kusina",
  "/restaurants/aling-berta",
  "/restaurants/not-a-place",
  // Ana R. and Aira P. of the samples, who always get these ids.
  "/students/e31870aa-f0c1-5437-8e71-1bfba13bd556",
  "/students/1449fad7-850d-5b44-b6b3-3ecae2112255",
  "/students/nobody",
  "/sign-in?to=account",
  "/sign-in",
  "/sign-up",
];

/** The device's own size, then the smallest phone and a tablet. */
const widths = [undefined, 320, 768];

/** Colors only count once everything has faded in. */
async function fadedIn(window: Locator) {
  await window.evaluate((element) => Promise.allSettled(element.getAnimations({ subtree: true }).map(({ finished }) => finished)));
}

for (const address of addresses) {
  for (const width of widths) {
    test(`${address} is accessible and fits ${width ? `a ${width}px wide screen` : "the screen"}`, async ({ page }) => {
      if (width) await page.setViewportSize({ width, height: 800 });
      await page.goto(address);

      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations).toEqual([]);

      const sidewaysScroll = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(sidewaysScroll).toBeLessThanOrEqual(0);
    });
  }
}

test("the form to add an item is accessible, also with mistakes", async ({ page }) => {
  await page.goto("/restaurants/aling-berta");
  const form = page.getByRole("dialog", { name: "Add an item" });
  await signInThrough(page, "Add an item");
  await expect(form).toBeVisible();
  await form.getByRole("button", { name: "Add to menu" }).click();
  await expect(form.getByText("Enter the name of the item.")).toBeVisible();
  await fadedIn(form);

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});

for (const name of ["Sign in", "Sign up"]) {
  test(`${name} is accessible, also with mistakes`, async ({ page }) => {
    await page.goto(name === "Sign in" ? "/sign-in" : "/sign-up");
    await page.getByRole("main").getByRole("button", { name }).click();
    await expect(page.getByText("Enter your email.")).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

test("the filters of the map are accessible", async ({ page }) => {
  await page.goto("/?view=map&budget=100&open=1");
  await expect(page.getByRole("alert")).toBeVisible();
  await openMapFilters(page);
  const panel = page.getByRole("dialog", { name: "Filters" });
  if (await panel.isVisible()) await fadedIn(panel);

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});

for (const width of [undefined, 320, 768]) {
  test(`the card of a place on the map is accessible and fits ${width ? `a ${width}px wide screen` : "the screen"}`, async ({ page }) => {
    if (width) await page.setViewportSize({ width, height: 800 });
    await useEmptyMap(page);
    await page.goto("/?view=map&search=sisig");
    await page.getByRole("region", { name: "Places" }).getByRole("button", { name: /^Kanto Kusina/ }).click();
    const seeDetails = page.getByRole("link", { name: "See details" });
    await expect(seeDetails).toBeVisible();
    await fadedIn(page.locator("main"));

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
    const sidewaysScroll = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(sidewaysScroll).toBeLessThanOrEqual(0);
  });
}

test("the panel with all reviews is accessible", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  const panel = page.getByRole("dialog", { name: "All reviews" });
  await expect(async () => {
    await page.getByRole("button", { name: "See all 128" }).click();
    await expect(panel).toBeVisible({ timeout: 1000 });
  }).toPass();
  await fadedIn(panel);

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});

test("asking to sign in and writing a review are accessible, also with a mistake", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  const blocker = page.getByRole("dialog", { name: "Sign in to write a review" });
  await expect(async () => {
    await page.getByRole("button", { name: "Give 4 stars" }).click();
    await expect(blocker).toBeVisible({ timeout: 1000 });
  }).toPass();
  await fadedIn(blocker);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.keyboard.press("Escape");
  await signInThrough(page, "Give 4 stars");
  const form = page.getByRole("dialog", { name: "Your review" });
  await form.getByRole("button", { name: "Post review" }).click();
  await expect(form.getByText("Write a few words about this place.")).toBeVisible();
  await fadedIn(form);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
