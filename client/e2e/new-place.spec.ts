import AxeBuilder from "@axe-core/playwright";
import { test as plainTest, type BrowserContext, type Page } from "@playwright/test";
import { askToSignIn, expect, newDish, password, postReview, searchFor, signUp, signUpThrough, test } from "./fixtures";

// Everything here adds places, which stay. So these run after the tests that count them, and every place has its own name.

const formOf = (page: Page) => page.getByRole("dialog", { name: "Add a restaurant" });
const addButton = (page: Page) => formOf(page).getByRole("button", { name: "Add restaurant" });
/** Every place gets another number, so this is never the same one. */
const newName = () => newDish("Kuya's Grill");
const addressOf = (name: string) => `/restaurants/${name.toLowerCase().replaceAll("'", "").replaceAll(" ", "-")}`;

/** Someone standing at Agno. */
async function standAtAgno(context: BrowserContext) {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 14.5677, longitude: 120.9911 });
}

async function fillIn(page: Page, name: string) {
  const form = formOf(page);
  await form.getByLabel("Name", { exact: true }).fill(name);
  await form.getByLabel("Kind of food").selectOption("Another kind");
  await form.getByLabel("Kind of food").fill("Barbecue");
  await form.getByLabel(/^Photos/).setInputFiles("public/sample-restaurant-640.webp");
  await form.getByLabel("Pictures of the menu").setInputFiles(["public/sample-menu-paper-640.webp", "public/sample-menu-board-640.webp"]);
  await form.getByLabel("Dish", { exact: true }).fill("Pork sinigang");
  await form.getByLabel("Food type").selectOption("Soup");
  await form.getByLabel("Price", { exact: true }).fill("95");
  await form.getByRole("button", { name: "Use my location" }).click();
  await expect(form.getByText(/^Pinned\. Near/)).toBeVisible();
  await form.getByLabel("Building").selectOption("Agno Food Court");
  await form.getByLabel("Where to look (optional)").fill("Stall 30");
  await form.getByLabel("Cheapest meal").fill("70");
  await form.getByLabel("Priciest meal").fill("150");
  await form.getByLabel("Opens at").fill("10:00");
  await form.getByLabel("Closes at").fill("23:00");
  await expect(form.getByRole("status").filter({ hasText: "are saved" })).toHaveCount(2);
}

/** Tests are as fast as bots, so the form asks them to press again until enough time went by. */
async function pressAdd(page: Page) {
  await expect(async () => {
    await addButton(page).click();
    await expect(formOf(page).getByText("That was very fast.")).toBeHidden({ timeout: 100 });
  }).toPass();
}

test("a new place is there for everyone, and others can add to it", async ({ page, context, browser }) => {
  const name = newName();
  await standAtAgno(context);
  await page.goto("/");
  await signUpThrough(page, "Add a restaurant", "Kai M.");
  await fillIn(page, name);
  await pressAdd(page);
  await expect(formOf(page)).toBeHidden();
  await expect(page.getByRole("button", { name: "Add a restaurant" })).toBeFocused();
  await expect(page.getByText(`Added ${name}.`)).toBeVisible();
  await page.getByRole("link", { name: `See ${name}` }).click();

  await expect(page).toHaveURL(new RegExp(`${addressOf(name)}$`));
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(page).toHaveTitle(`${name} | Taft Eats`);
  await page.reload();
  await expect(page.getByText("Not claimed yet")).toBeVisible();
  await expect(page.getByText("Pork sinigang")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Open menu page/ })).toHaveCount(2);
  await expect(page.getByText("Inside Agno Food Court")).toBeVisible();
  await expect(page.getByText("Stall 30")).toBeVisible();
  await expect.poll(() => page.locator('img[src^="/photos/"]').first().evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

  await expect(async () => {
    await page.getByRole("button", { name: "Add an item" }).click();
    await expect(page.getByRole("dialog", { name: "Add an item" })).toBeVisible({ timeout: 1000 });
  }).toPass();
  const item = page.getByRole("dialog", { name: "Add an item" });
  await item.getByLabel("Name", { exact: true }).fill("Pork barbecue");
  await item.getByLabel("Price in pesos").fill("70");
  await item.getByLabel("Food type", { exact: true }).selectOption("Soup");
  await item.getByRole("button", { name: "Add to menu" }).click();
  await expect(item).toBeHidden();
  await expect(page.getByText("Pork barbecue", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Give 5 stars" }).click();
  await postReview(page, "Smoky and cheap.");
  expect((await new AxeBuilder({ page }).exclude("dialog").analyze()).violations).toEqual([]);

  // Someone else, who isn't signed in.
  const stranger = await browser.newContext();
  const seen = await stranger.request.get(new URL(addressOf(name), page.url()).href);
  expect(await seen.text()).toContain("Smoky and cheap.");
  await stranger.close();

  await page.goto("/account");
  await expect(page.getByRole("region", { name: "Restaurants you added" }).getByRole("article")).toContainText(name);
  await page.goto(addressOf(name));
  await context.clearCookies();
  await page.reload();
  await page.getByRole("article").getByRole("link", { name: "Kai M." }).first().click();
  await expect(page.getByRole("region", { name: "Restaurants Kai added" }).getByRole("article")).toContainText(name);
});

test("offers to add a place when a search finds nothing", async ({ page, context }) => {
  const name = newName();
  await standAtAgno(context);
  await page.goto("/");
  await searchFor(page, name);
  await expect(page.getByText("No places match your search.")).toBeVisible();
  await signUpThrough(page, "Add a restaurant", "Mika");
  await fillIn(page, name);
  await pressAdd(page);
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("article")).toContainText(name);
  await expect(page.getByRole("button", { name: "Add a restaurant" })).toBeFocused();
});

test("without a connection the form stays, and works later", async ({ page, context }) => {
  const name = newName();
  await standAtAgno(context);
  await page.goto("/");
  await signUpThrough(page, "Add a restaurant", "Mika");
  await fillIn(page, name);
  await context.setOffline(true);
  await pressAdd(page);
  await expect(formOf(page).getByRole("alert").filter({ hasText: "No connection. Check your internet, then try again." })).toBeVisible();
  await expect(formOf(page).getByLabel("Name", { exact: true })).toHaveValue(name);
  await context.setOffline(false);
  await addButton(page).click();
  await expect(page.getByText(`Added ${name}.`)).toBeVisible();

  // It starts empty for the next place.
  await page.getByRole("button", { name: "Add a restaurant" }).click();
  await expect(formOf(page).getByLabel("Name", { exact: true })).toHaveValue("");
  await expect(formOf(page).getByRole("list", { name: "Chosen photos" })).toHaveCount(0);
});

test("a place someone else added a moment ago is refused, and a second tap sends nothing", async ({ page, context }) => {
  const name = newName();
  await standAtAgno(context);
  await page.goto("/");
  await signUpThrough(page, "Add a restaurant", "Mika");
  await expect(formOf(page)).toBeVisible();
  // This one doesn't know about the place that the first adds after.
  const late = await context.newPage();
  await late.route(/openfreemap\.org/, (route) => route.abort());
  await late.goto("/", { waitUntil: "networkidle" });
  await late.getByRole("button", { name: "Add a restaurant" }).click();

  let sent = 0;
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().includes("/restaurants")) sent++;
  });
  await page.route(/\/restaurants\.data/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    await route.continue();
  });
  await fillIn(page, name);
  await pressAdd(page);
  await addButton(page).click();
  await expect(formOf(page).getByRole("status").filter({ hasText: "One moment" })).toBeAttached();
  await expect(page.getByText(`Added ${name}.`)).toBeVisible();
  expect(sent).toBe(1);

  await late.bringToFront();
  await fillIn(late, name.toUpperCase());
  await pressAdd(late);
  await expect(formOf(late).getByText(`${name} is already here.`)).toBeVisible();
  await expect(formOf(late).getByLabel("Name", { exact: true })).toBeFocused();
});

// The usual one fails on any answer that went wrong, and here the server has to refuse.
plainTest("someone whose session ended signs in again and adds the same place", async ({ page, context }) => {
  const name = newName();
  await page.route(/openfreemap\.org/, (route) => route.abort());
  await standAtAgno(context);
  await page.goto("/");
  await askToSignIn(page, "Add a restaurant", "Sign up");
  const email = await signUp(page, "Mika");
  await fillIn(page, name);
  await context.clearCookies();
  await pressAdd(page);
  await page.getByRole("dialog", { name: "Sign in to add a restaurant" }).getByRole("link", { name: "Sign in" }).click();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Password", { exact: true }).press("Enter");
  await expect(formOf(page).getByLabel("Name", { exact: true })).toHaveValue(name);
  await pressAdd(page);
  await expect(page.getByText(`Added ${name}.`)).toBeVisible();
});

plainTest("our server only takes a place from someone who is signed in, and checks it again", async ({ page, request }) => {
  const options = { data: { name: "asdf" }, headers: { "Sec-Fetch-Site": "same-origin" } };
  expect((await request.post("/restaurants", options)).status()).toBe(401);
  await page.goto("/sign-up");
  await signUp(page, "Mika");
  await expect(page).toHaveURL(/\/$/);
  const answer = await page.request.post("/restaurants", options);
  expect(answer.status()).toBe(422);
  expect(await answer.text()).toContain("Add at least one dish.");
});
