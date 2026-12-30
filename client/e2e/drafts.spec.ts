import { expect, newDish, ownPlace, signUpThrough, test } from "./fixtures";

const photo = "public/sample-restaurant-640.webp";

test("a half-filled restaurant is still there after closing it and after a reload", async ({ page }) => {
  await page.goto("/");
  await signUpThrough(page, "Add a restaurant", "Mika");
  const form = page.getByRole("dialog", { name: "Add a restaurant" });
  const name = form.getByLabel("Name", { exact: true });
  await name.fill("Kuya's Grill");
  await form.getByLabel("Kind of food").selectOption("Another kind");
  await form.getByLabel("Kind of food").fill("Barbecue");
  await form.getByLabel(/^Photos/).setInputFiles(photo);
  await expect(form.getByAltText("Chosen 1")).toBeVisible();
  await form.getByLabel("Dish", { exact: true }).fill("Pork sinigang");
  await form.getByLabel("Food type").selectOption("Soup");
  await form.getByRole("button", { name: "Add another dish" }).click();
  await form.getByLabel("Dish 2", { exact: true }).fill("Isaw");
  await form.getByLabel("Food type 2", { exact: true }).selectOption("Other type");
  await form.getByLabel("Food type 2", { exact: true }).fill("Street food");
  await form.getByLabel("Price 2", { exact: true }).fill("15");
  await form.getByLabel("Cheapest meal").fill("70");
  await form.getByLabel("Opens at").fill("10:00");
  await form.getByText("Sun", { exact: true }).click();
  await form.getByLabel("Building").selectOption("Agno Food Court");
  await form.getByLabel("Where to look (optional)").fill("Stall 30");

  async function expectEverything() {
    await expect(name).toHaveValue("Kuya's Grill");
    await expect(form.getByLabel("Kind of food")).toHaveValue("Barbecue");
    await expect(form.getByLabel("Dish 1", { exact: true })).toHaveValue("Pork sinigang");
    await expect(form.getByLabel("Food type 1", { exact: true })).toHaveValue("Soup");
    await expect(form.getByLabel("Dish 2", { exact: true })).toHaveValue("Isaw");
    await expect(form.getByLabel("Food type 2", { exact: true })).toHaveValue("Street food");
    await expect(form.getByLabel("Price 2", { exact: true })).toHaveValue("15");
    await expect(form.getByLabel("Cheapest meal")).toHaveValue("70");
    await expect(form.getByLabel("Opens at")).toHaveValue("10:00");
    await expect(form.getByLabel("Sunday")).not.toBeChecked();
    await expect(form.getByLabel("Building").locator("option:checked")).toHaveText("Agno Food Court");
    await expect(form.getByLabel("Where to look (optional)")).toHaveValue("Stall 30");
    await expect(form.getByText(/^Pinned\./)).toBeVisible();
    // Still a real picture, not a broken one.
    await expect.poll(() => form.getByAltText("Chosen 1").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }

  await expect(form.getByRole("status").filter({ hasText: "Your photos are saved" })).toBeAttached();

  await page.keyboard.press("Escape");
  await expect(form).toBeHidden();
  await page.getByRole("button", { name: "Add a restaurant" }).click();
  await expectEverything();

  // Without closing it first.
  await page.reload();
  await expect(async () => {
    await page.getByRole("button", { name: "Add a restaurant" }).click();
    await expect(form).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expectEverything();

  // Removing a dish and adding one starts empty.
  await form.getByRole("button", { name: "Remove dish 2" }).click();
  await form.getByRole("button", { name: "Add another dish" }).click();
  await expect(form.getByLabel("Dish 2", { exact: true })).toHaveValue("");
});

test("a half-written review survives a reload, posting clears it, and nobody else gets it", async ({ page }) => {
  await page.goto(ownPlace("noodle-nook", "basil-republic"));
  await signUpThrough(page, "Give 4 stars", "Mika");
  const form = page.getByRole("dialog", { name: "Your review" });
  const words = form.getByLabel("What should other students know?");
  await words.fill("Half a thought");
  await page.reload();
  const box = page.getByRole("button", { name: /How was the food/ });
  await expect(async () => {
    await box.click();
    await expect(form).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(words).toHaveValue("Half a thought");
  await expect(form.getByRole("radio", { name: "4 stars, Good" })).toBeChecked();

  // Someone else on the same tab.
  await page.context().clearCookies();
  await page.reload();
  await signUpThrough(page, /How was the food/, "Ben");
  await expect(words).toHaveValue("");
  await words.fill("Great rice.");
  await form.getByText("5 stars, Loved it").locator("..").click();
  await form.getByRole("button", { name: "Post review" }).click();
  await expect(form).toBeHidden();
  const kept = await page.evaluate(() => JSON.stringify({ ...sessionStorage }));
  expect(kept).not.toContain("Great rice.");
  expect(kept).toContain("Half a thought");
});

test("a half-filled dish is still there after a reload, and gone once added", async ({ page }) => {
  await page.goto("/restaurants/aling-berta");
  await signUpThrough(page, "Add an item", "Mika");
  const form = page.getByRole("dialog", { name: "Add an item" });
  const halo = newDish("Halo-halo");
  await form.getByLabel("Name", { exact: true }).fill(halo);
  await form.getByLabel("Food type", { exact: true }).selectOption("New type");
  await form.getByLabel("Food type", { exact: true }).fill("Cold desserts");
  await page.reload();
  await expect(async () => {
    await page.getByRole("button", { name: "Add an item" }).click();
    await expect(form).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(form.getByLabel("Name", { exact: true })).toHaveValue(halo);
  await expect(form.getByLabel("Food type", { exact: true })).toHaveValue("Cold desserts");

  await form.getByLabel("Price in pesos").fill("85");
  await form.getByRole("button", { name: "Add to menu" }).click();
  await expect(form).toBeHidden();
  await page.getByRole("button", { name: "Add an item" }).click();
  await expect(form.getByLabel("Name", { exact: true })).toHaveValue("");
});
