import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

for (const address of ["/", "/restaurants/kanto-kusina", "/sign-in"]) {
  test(`${address} is accessible and fits the screen`, async ({ page }) => {
    await page.goto(address);

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);

    const sidewaysScroll = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(sidewaysScroll).toBeLessThanOrEqual(0);
  });
}
