import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

for (const address of ["/", "/restaurants/kanto-kusina", "/restaurants/aling-berta", "/sign-in"]) {
  test(`${address} is accessible and fits the screen`, async ({ page }) => {
    await page.goto(address);

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);

    const sidewaysScroll = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(sidewaysScroll).toBeLessThanOrEqual(0);
  });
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
