import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

const address = "/restaurants/seoul-bowl";

/** Every step a window goes through until it is closed. */
async function followClosing(page: Page) {
  await page.getByRole("dialog").evaluate((dialog: HTMLDialogElement) => {
    const steps: string[] = [];
    const isFade = ({ target, propertyName }: TransitionEvent) => target === dialog && propertyName === "opacity";
    dialog.addEventListener("transitionrun", (event) => {
      if (isFade(event)) steps.push(dialog.inert ? "ignores taps" : "takes taps");
    });
    dialog.addEventListener("transitionend", (event) => {
      if (isFade(event)) steps.push(`faded to ${getComputedStyle(dialog).opacity}`);
    });
    dialog.addEventListener("close", () => {
      document.documentElement.dataset.steps = [...steps, "closed"].join(", ");
    });
  });
}

async function openReviews(page: Page) {
  await page.goto(address);
  // The button only works once the page's scripts are running, so try until it does.
  await expect(async () => {
    await page.getByRole("button", { name: /^See all \d/ }).click();
    await expect(page.getByRole("dialog")).toBeVisible({ timeout: 1000 });
  }).toPass();
  // Fully there, so closing starts from the beginning.
  await expect(page.getByRole("dialog")).toHaveCSS("opacity", "1");
}

for (const [way, close] of [
  ["its button", (page: Page) => page.getByRole("button", { name: "Close" }).click()],
  ["Escape", (page: Page) => page.keyboard.press("Escape")],
] as const) {
  test(`a window fades out before it closes with ${way}`, async ({ page }) => {
    await openReviews(page);
    await followClosing(page);
    await close(page);

    await expect(page.locator("html")).toHaveAttribute("data-steps", "ignores taps, faded to 0, closed");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^See all \d/ })).toBeFocused();
  });
}

test("a window closes right away for people who prefer less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openReviews(page);
  await followClosing(page);
  await page.keyboard.press("Escape");

  await expect(page.locator("html")).toHaveAttribute("data-steps", "closed");
});
