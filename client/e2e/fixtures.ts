import { test as base, expect, type Page } from "@playwright/test";

export { expect } from "@playwright/test";

/** What is open depends on the time, so every test starts at the same one. The clock still runs. Only in the browser: the server keeps the real time. */
function startAtMondayNoon(noon: number) {
  const RealDate = Date;
  const shift = noon - RealDate.now();
  window.Date = new Proxy(RealDate, {
    construct: (target, values: [] | [number]) => (values.length === 0 ? new target(target.now() + shift) : new target(...values)),
    get: (target, key) => (key === "now" ? () => target.now() + shift : (Reflect.get(target, key) as unknown)),
  });
}

/**
 * Every test runs without the outside map service, so its bad days never fail ours. A test also
 * fails when the page has a hidden error or a missing file of ours, even if it looks fine.
 */
export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    // Everyone comes from their own address, or all tests together would sign up too often for one.
    await page.setExtraHTTPHeaders({ "X-Forwarded-For": `test-${crypto.randomUUID()}` });

    const problems: string[] = [];
    page.on("pageerror", (error) => {
      // Playwright checks its own clicks inside the page, and that check sometimes fails in WebKit. Not our code.
      if (!error.stack?.includes("expectHitTarget")) problems.push(`Error: ${error.message}`);
    });
    // A reload stops the map while it still loads, and WebKit calls that an error. Only then it is fine.
    let isLeaving = false;
    page.on("request", (request) => {
      if (request.isNavigationRequest() && request.frame() === page.mainFrame()) isLeaving = true;
    });
    page.on("domcontentloaded", () => {
      isLeaving = false;
    });
    page.on("console", (message) => {
      if (isLeaving && message.text().includes("Worker failed to load")) return;
      // Files that don't load are checked below, where the address is known.
      if (message.type() === "error" && !/Failed to load resource|openfreemap/.test(message.text())) problems.push(`Console: ${message.text()}`);
    });
    page.on("response", (response) => {
      const isOurs = baseURL !== undefined && response.url().startsWith(baseURL);
      const isPage = response.request().resourceType() === "document";
      // 422 is how our server says what to fix in a form.
      if (isOurs && !isPage && response.status() >= 400 && response.status() !== 422) problems.push(`${response.status()}: ${response.url()}`);
    });

    await page.addInitScript(startAtMondayNoon, Date.parse("2026-12-28T12:30:00+08:00"));
    await page.route(/openfreemap\.org/, (route) => route.abort());
    await use(page);

    expect(problems, "Hidden problems on the page").toEqual([]);
  },
});

/** An empty map in place of the outside service, for tests that need pins. */
export async function useEmptyMap(page: Page) {
  const glyphs = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";
  await page.route(/openfreemap\.org\/styles/, (route) => route.fulfill({ json: { version: 8, glyphs, sources: {}, layers: [] } }));
}

/** Scrolls to the map of a place, which only loads then. It is blocked, so it says so, and only once the page's scripts are running. */
export async function seeBlockedMap(page: Page) {
  await page.getByRole("heading", { name: "Getting there" }).scrollIntoViewIfNeeded();
  await expect(page.getByText("The map couldn't load. The directions still work.")).toBeVisible();
}

/** Types in the search box. Phones and tablets have to open it first. */
export async function searchFor(page: Page, words: string) {
  const openButton = page.getByRole("button", { name: /^Search/ });
  if (await openButton.isVisible()) await openButton.click();
  await page.getByRole("searchbox").fill(words);
}

/** The filters of the map. Phones and tablets have to open their panel first. */
export async function openMapFilters(page: Page) {
  const openButton = page.getByRole("button", { name: /^Filters/ });
  if (await openButton.isVisible()) await openButton.click();
  const filters = page.getByRole("group", { name: "Filters" });
  await expect(filters).toBeVisible();
  return filters;
}

/** The address of a place for one test alone, because posts stay and the devices are tested at the same time. */
export function ownPlace(onPhone: string, onLaptop: string) {
  return `/restaurants/${base.info().project.name === "phone" ? onPhone : onLaptop}`;
}

/** A dish that no menu has yet, also when a test runs again. */
export function newDish(name: string) {
  return `${name} ${crypto.randomUUID().slice(0, 4).replace(/\D/g, "")}${Date.now() % 100_000}`;
}

/** Writes a review in the window that is open. */
export async function postReview(page: Page, words: string) {
  const form = page.getByRole("dialog", { name: "Your review" });
  await form.getByLabel("What should other students know?").fill(words);
  await form.getByRole("button", { name: "Post review" }).click();
  await expect(form).toBeHidden();
}

export const password = "sisig-rice-forever";

/** An email nobody has yet, because every test shares one database. */
export function newEmail(domain = "example.com") {
  return `${crypto.randomUUID()}@${domain}`;
}

/** Fills in the sign up page, wherever it leads after. For tests that change an account, which can't share the sample student. */
export async function signUp(page: Page, name: string, email = newEmail()) {
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Password", { exact: true }).press("Enter");
  return email;
}

/** Taps a button that asks to sign in, makes a new account instead, and returns to what they wanted. */
export async function signUpThrough(page: Page, button: string | RegExp, name: string) {
  await askToSignIn(page, button, "Sign up");
  await signUp(page, name);
}

/** Taps a button that asks to sign in, signs in as the sample student, and returns to what they wanted. */
export async function signInThrough(page: Page, button: string | RegExp) {
  await askToSignIn(page, button, "Sign in");
  await page.getByRole("button", { name: "Continue with Google" }).click();
}

export async function askToSignIn(page: Page, button: string | RegExp, way: "Sign in" | "Sign up") {
  const blocker = page.getByRole("dialog", { name: /^Sign in to/ });
  // The button only works once the page's scripts are running, so try until it does.
  await expect(async () => {
    await page.getByRole("button", { name: button }).click();
    await expect(blocker).toBeVisible({ timeout: 1000 });
  }).toPass();
  await blocker.getByRole("link", { name: way }).click();
}
