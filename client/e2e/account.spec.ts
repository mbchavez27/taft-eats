import type { Page } from "@playwright/test";
import { expect, newEmail, password, signUp, test } from "./fixtures";

/** The name of who is signed in. Phones and tablets have it in the sidebar. */
async function openAccount(page: Page) {
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  if (await menu.isVisible()) await menu.click();
  else await page.getByRole("button", { name: /^Your account/ }).click();
}

test("signs up with a name, email and password, and only sends the password to our own form", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (request) => {
    if (`${decodeURIComponent(request.url())} ${request.postData() ?? ""}`.includes(password)) sent.push(`${request.method()} ${new URL(request.url()).pathname}`);
  });
  await page.goto("/sign-up");
  await signUp(page, "Ana Cruz");

  await expect(page.getByRole("heading", { level: 1, name: "Where to eat" })).toBeVisible();
  await openAccount(page);
  // The name alone, without a badge, because this isn't a school email.
  await expect(page.getByText("Ana Cruz", { exact: true }).filter({ visible: true }).last()).toBeVisible();
  await expect(page.getByText(/^Ana Cruz(DLSU|Benilde|Student)$/)).toHaveCount(0);
  expect(sent).toEqual(["POST /sign-up.data"]);
});

test("says what to fix when signing up, and goes to the first mistake", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Ana Cruz");
  await page.getByLabel("Email").fill("ana@");
  await page.getByLabel("Password", { exact: true }).fill("short");
  await page.getByRole("button", { name: "Sign up" }).click();

  await expect(page.getByText("Enter a full email, such as ana@gmail.com.")).toBeVisible();
  await expect(page.getByText("Use at least 10 characters.")).toBeVisible();
  await expect(page.getByLabel("Email")).toBeFocused();
  await expect(page).toHaveURL(/\/sign-up$/);
});

test("signs in with an email and password, and stays signed in after a reload", async ({ page, context }) => {
  await page.goto("/sign-up");
  const email = await signUp(page, "Ana Cruz");
  await expect(page.getByRole("heading", { level: 1, name: "Where to eat" })).toBeVisible();
  // As on another device.
  // Leaving earlier would cut off what the page still loads.
  await page.waitForLoadState("networkidle");
  await context.clearCookies();
  await page.goto("/sign-in");
  await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Enter your email.")).toBeVisible();
  await expect(page.getByText("Enter your password.")).toBeVisible();

  const box = page.getByLabel("Password", { exact: true });
  await page.getByLabel("Email").fill(email.toUpperCase());
  await box.fill("not my password");
  await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("The email or password is wrong.")).toBeVisible();
  await expect(box).toBeFocused();
  await expect(box).toHaveValue("not my password");

  await box.fill(password);
  await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Where to eat" })).toBeVisible();
  await page.reload();
  await openAccount(page);
  await expect(page.getByText("Ana Cruz", { exact: true }).filter({ visible: true }).last()).toBeVisible();

  // No script can read the session, so a sneaked in one can't steal it.
  const session = (await context.cookies()).find(({ name }) => name === "session");
  expect(session).toMatchObject({ httpOnly: true, sameSite: "Lax" });
});

test("says when an email already has an account", async ({ page, context }) => {
  await page.goto("/sign-up");
  const email = await signUp(page, "Ana Cruz");
  await expect(page.getByRole("heading", { level: 1, name: "Where to eat" })).toBeVisible();
  // Leaving earlier would cut off what the page still loads.
  await page.waitForLoadState("networkidle");
  await context.clearCookies();
  await page.goto("/sign-up");
  await signUp(page, "Someone else", email);
  await expect(page.getByText("This email already has an account. Sign in instead.")).toBeVisible();
  await expect(page.getByLabel("Email")).toBeFocused();
});

for (const easy of ["1234567890", "AnaCruz2026"]) {
  test(`refuses ${easy}, which is easy to guess`, async ({ page }) => {
    await page.goto("/sign-up");
    await page.getByLabel("Name").fill("Ana Cruz");
    await page.getByLabel("Email").fill(newEmail());
    const box = page.getByLabel("Password", { exact: true });
    await box.fill(easy);
    const answer = page.waitForResponse(/sign-up\.data/);
    await box.press("Enter");
    expect((await answer).status()).toBe(422);
    await expect(page.getByText("This is easy to guess. Try a few words that don't belong together.")).toBeVisible();
    await expect(box).toBeFocused();

    await box.fill(password);
    await box.press("Enter");
    await expect(page.getByRole("heading", { level: 1, name: "Where to eat" })).toBeVisible();
  });
}

test("another site can't sign anyone in", async ({ request }) => {
  const form = { email: newEmail(), password };
  const answer = await request.post("/sign-in", { form, headers: { "Sec-Fetch-Site": "cross-site" } });
  expect(answer.status()).toBe(403);
});

test("a typed school email gets no badge before it is confirmed", async ({ page }) => {
  await page.goto("/sign-up");
  await signUp(page, "Ana Cruz", newEmail("benilde.edu.ph"));

  await expect(page.getByRole("heading", { level: 1, name: "Where to eat" })).toBeVisible();
  await openAccount(page);
  await expect(page.getByText("Ana Cruz", { exact: true }).filter({ visible: true }).last()).toBeVisible();
  await expect(page.getByText("Ana CruzBenilde", { exact: true })).toHaveCount(0);
});

test("Google shows that someone is from DLSU", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Where to eat" })).toBeVisible();
  await openAccount(page);
  await expect(page.getByText("Kai M.DLSU", { exact: true }).filter({ visible: true })).toBeVisible();
});

test("the card in the navbar says why to sign in, then who is signed in", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 760 });
  await page.goto("/", { waitUntil: "networkidle" });
  const navbar = page.getByRole("navigation", { name: "Main" });
  await navbar.getByRole("link", { name: "Sign in" }).first().hover();
  await expect(navbar.getByText("Hungry around Taft?")).toBeVisible();
  await expect(navbar.getByText("Sign in to review places and add dishes.")).toBeVisible();
  await expect(navbar.getByRole("link", { name: "Sign in" })).toHaveCount(2);
  await navbar.getByRole("link", { name: "Sign up" }).click();
  await expect(page).toHaveURL(/\/sign-up$/);

  await page.getByRole("button", { name: "Continue with Google" }).click();
  await navbar.getByRole("button", { name: "Your account: Kai M." }).hover();
  await expect(navbar.getByText("Kai M.DLSU", { exact: true })).toBeVisible();
  await expect(navbar.getByRole("link", { name: "View account" })).toHaveAttribute("href", "/account");
  await expect(navbar.getByRole("button", { name: "Sign out" })).toBeVisible();
});

test("shows and hides the password", async ({ page }) => {
  await page.goto("/sign-in");
  const box = page.getByLabel("Password", { exact: true });
  await box.fill(password);
  await expect(box).toHaveAttribute("type", "password");
  await expect(async () => {
    await page.getByRole("button", { name: "Show password" }).click({ timeout: 1000 });
    await expect(box).toHaveAttribute("type", "text", { timeout: 1000 });
  }).toPass();
  await page.getByRole("button", { name: "Hide password" }).click();
  await expect(box).toHaveAttribute("type", "password");
  await expect(box).toHaveValue(password);
});
