import { expect, test } from "./fixtures";

test("offers a way back when the map service is down", async ({ page }) => {
  await page.goto("/?view=map");

  await expect(page.getByRole("alert")).toContainText("couldn't load");
  await page.getByRole("link", { name: "Back to restaurants" }).click();
  await expect(page.getByRole("heading", { name: "All places" })).toBeVisible();
});
