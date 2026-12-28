import type { Page } from "@playwright/test";
import { expect, signInThrough, test } from "./fixtures";

async function startReview(page: Page) {
  await page.goto("/restaurants/kanto-kusina");
  await signInThrough(page, "Give 4 stars");
  const form = page.getByRole("dialog", { name: "Your review" });
  await expect(form).toBeVisible();
  return form;
}

test("someone signed out can close the question and stays where they were", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  const star = page.getByRole("button", { name: "Give 2 stars" });
  const blocker = page.getByRole("dialog", { name: "Sign in to write a review" });

  await expect(async () => {
    await star.click();
    await expect(blocker).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(blocker).toContainText("Your 2 stars will be waiting.");
  await page.keyboard.press("Escape");
  await expect(blocker).toBeHidden();
  await expect(star).toBeFocused();
});

test("signing in goes back to the review with the same stars, and posts it", async ({ page }) => {
  const form = await startReview(page);
  await expect(page).toHaveURL(/kanto-kusina$/);
  await expect(form.getByRole("radio", { name: "4 stars, Good" })).toBeChecked();

  await form.getByRole("button", { name: "Post review" }).click();
  await expect(form.getByText("Write a few words about this place.")).toBeVisible();
  const words = form.getByLabel("What should other students know?");
  await expect(words).toBeFocused();
  await words.fill("Ask for extra sauce.");
  await form.getByRole("button", { name: "Post review" }).click();

  await expect(form).toBeHidden();
  await expect(page.getByRole("status").filter({ hasText: "Thanks! Your review is in." })).toBeVisible();
  const edit = page.getByRole("button", { name: "Edit your review" });
  await expect(edit).toBeFocused();
  await expect(page.getByRole("article").first()).toContainText("Ask for extra sauce.");
  await expect(page.getByRole("article").first()).toContainText("Kai M.");
  await expect(page.getByRole("button", { name: "See all 129" })).toBeVisible();
  await expect(page.getByRole("button", { name: "4 stars: 15 reviews" })).toBeVisible();

  await edit.click();
  await expect(words).toHaveValue("Ask for extra sauce.");
  await form.getByRole("radio", { name: "4 stars, Good" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(form.getByRole("radio", { name: "5 stars, Loved it" })).toBeChecked();
  await form.getByRole("button", { name: "Post review" }).click();
  await expect(page.getByRole("button", { name: "See all 129" })).toBeVisible();
  await expect(page.getByRole("button", { name: "5 stars: 101 reviews" })).toBeVisible();
});

test("starting with the words asks for the stars later", async ({ page }) => {
  await page.goto("/restaurants/kanto-kusina");
  await signInThrough(page, /How was the food/);
  const form = page.getByRole("dialog", { name: "Your review" });
  await form.getByLabel("What should other students know?").fill("Good rice.");
  await form.getByRole("button", { name: "Post review" }).click();
  await expect(form.getByText("Choose how many stars to give.")).toBeVisible();
  await expect(form.getByRole("radio", { name: "1 star, Bad" })).toBeFocused();

  await form.getByText("5 stars, Loved it").locator("..").click();
  await expect(form.getByText("Choose how many stars to give.")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /How was the food/ })).toBeFocused();
});

test("closing by accident keeps the words, and the question doesn't come back later", async ({ page }) => {
  const form = await startReview(page);
  await form.getByLabel("What should other students know?").fill("Half a thought");
  await page.keyboard.press("Escape");
  await expect(form).toBeHidden();

  await page.getByRole("button", { name: "Give 3 stars" }).click();
  await expect(form.getByLabel("What should other students know?")).toHaveValue("Half a thought");
  await expect(form.getByRole("radio", { name: "3 stars, Okay" })).toBeChecked();
  await form.getByRole("button", { name: "Cancel" }).click();

  await page.getByRole("link", { name: "Taft Eats" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Where to eat" })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: "Kanto Kusina" })).toBeVisible();
  await expect(form).toBeHidden();
});

test("signing up instead also leads back", async ({ page }) => {
  await page.goto("/restaurants/aling-berta");
  const blocker = page.getByRole("dialog", { name: "Sign in to add an item" });
  await expect(async () => {
    await page.getByRole("button", { name: "Add an item" }).click();
    await expect(blocker).toBeVisible({ timeout: 1000 });
  }).toPass();
  await blocker.getByRole("link", { name: "Sign in" }).click();
  await page.getByRole("main").getByRole("link", { name: "Sign up" }).click();
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page).toHaveURL(/aling-berta$/);
  await expect(page.getByRole("dialog", { name: "Add an item" })).toBeVisible();
});

test("tapping both links in a hurry still leads back", async ({ page }) => {
  await page.goto("/restaurants/aling-berta");
  const blocker = page.getByRole("dialog", { name: "Sign in to add an item" });
  await expect(async () => {
    await page.getByRole("button", { name: "Add an item" }).click();
    await expect(blocker).toBeVisible({ timeout: 1000 });
  }).toPass();
  // The second tap comes when the address has changed, but the window is still there.
  await blocker.evaluate((blockerWindow) => {
    const [signIn, signUp] = blockerWindow.querySelectorAll("a");
    const push = history.pushState.bind(history);
    history.pushState = (...change) => {
      push(...change);
      history.pushState = push;
      setTimeout(() => {
        if (signUp?.isConnected && !signUp.closest("[inert]")) signUp.click();
      });
    };
    signIn?.click();
  });
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page).toHaveURL(/aling-berta$/);
  await expect(page.getByRole("dialog", { name: "Add an item" })).toBeVisible();
});

test("the first review gives a place its rating", async ({ page }) => {
  await page.goto("/restaurants/dimsum-dash");
  await expect(page.getByText("Be the first to say how the food is at Dimsum Dash.")).toBeVisible();
  await signInThrough(page, "Give 5 stars");
  const form = page.getByRole("dialog", { name: "Your review" });
  await form.getByLabel("What should other students know?").fill("Great siomai.");
  await form.getByRole("button", { name: "Post review" }).click();

  await expect(page.getByRole("heading", { name: "Ratings" })).toBeVisible();
  await expect(page.getByText("100% gave 4 or 5 stars")).toBeVisible();
  await expect(page.getByRole("button", { name: "Edit your review" })).toBeFocused();
});

test("shows who is signed in, and signs out", async ({ page }) => {
  await startReview(page);
  await page.keyboard.press("Escape");

  const menu = page.getByRole("button", { name: "Menu", exact: true }).and(page.locator("[aria-haspopup]"));
  const isPhone = await menu.isVisible();
  if (isPhone) await menu.click();
  else await page.getByRole("button", { name: "Your account: Kai M." }).hover();
  const signOut = page.getByRole("button", { name: "Sign out" }).filter({ visible: true });
  await expect(page.getByText("Kai M.").filter({ visible: true }).first()).toBeVisible();
  await signOut.click();
  await expect(signOut).toHaveCount(0);
  if (isPhone) await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Give 1 star" }).click();
  await expect(page.getByRole("dialog", { name: "Sign in to write a review" })).toContainText("Your star will be waiting.");
});
