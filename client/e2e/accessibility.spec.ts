import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

const addresses = [
  "/",
  "/?view=map",
  "/?search=nothing-like-this",
  "/restaurants/kanto-kusina",
  "/restaurants/aling-berta",
  "/restaurants/not-a-place",
  "/sign-in",
  "/sign-up",
];

/** The device's own size, then the smallest phone and a tablet. */
const widths = [undefined, 320, 768];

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
  await expect(async () => {
    await page.getByRole("button", { name: "Add an item" }).click();
    await expect(form).toBeVisible({ timeout: 1000 });
  }).toPass();
  await form.getByRole("button", { name: "Add to menu" }).click();
  await expect(form.getByText("Enter the name of the item.")).toBeVisible();

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});

test("the panel with all reviews is accessible", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  const panel = page.getByRole("dialog", { name: "All reviews" });
  await expect(async () => {
    await page.getByRole("button", { name: "See all 128" }).click();
    await expect(panel).toBeVisible({ timeout: 1000 });
  }).toPass();
  // Colors only count once everything has faded in.
  await panel.evaluate((window) => Promise.all(window.getAnimations({ subtree: true }).map(({ finished }) => finished)));

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});
