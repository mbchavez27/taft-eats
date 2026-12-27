import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

const password = "sisig-rice-forever";

/** The name of who is signed in. Phones and tablets have it in the sidebar. */
async function openAccount(page: Page) {
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  if (await menu.isVisible()) await menu.click();
  else await page.getByRole("button", { name: /^Your account/ }).click();
}

test("signs up with a name, email and password, and never sends the password", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (request) => sent.push(`${request.url()} ${request.postData() ?? ""}`));
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Ana Cruz");
  await page.getByLabel("Email").fill("ana@example.com");
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Password", { exact: true }).press("Enter");

  await expect(page.getByRole("heading", { level: 1, name: "Where to eat" })).toBeVisible();
  await openAccount(page);
  // The name alone, without a badge, because this isn't a school email.
  await expect(page.getByText("Ana Cruz", { exact: true }).filter({ visible: true }).last()).toBeVisible();
  await expect(page.getByText(/^Ana Cruz(DLSU|Benilde|Student)$/)).toHaveCount(0);
  expect(sent.filter((request) => request.includes(password))).toEqual([]);
});

test("says what to fix when signing up, and goes to the first mistake", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Ana Cruz");
  await page.getByLabel("Email").fill("ana@");
  await page.getByLabel("Password", { exact: true }).fill("short");
  await page.getByRole("button", { name: "Sign up" }).click();

  await expect(page.getByText("Enter a full email, such as ana@gmail.com.")).toBeVisible();
  await expect(page.getByText("Use at least 8 characters.")).toBeVisible();
  await expect(page.getByLabel("Email")).toBeFocused();
  await expect(page).toHaveURL(/\/sign-up$/);
});

test("signs in with an email and password", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Enter your email.")).toBeVisible();
  await expect(page.getByText("Enter your password.")).toBeVisible();

  await page.getByLabel("Email").fill("ana@example.com");
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Where to eat" })).toBeVisible();
});

test("a typed school email gets a badge", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Ana Cruz");
  await page.getByLabel("Email").fill("ana@benilde.edu.ph");
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Password", { exact: true }).press("Enter");

  await expect(page.getByRole("heading", { level: 1, name: "Where to eat" })).toBeVisible();
  await openAccount(page);
  await expect(page.getByText("Ana CruzBenilde", { exact: true }).filter({ visible: true })).toBeVisible();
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
