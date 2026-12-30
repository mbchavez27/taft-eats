import AxeBuilder from "@axe-core/playwright";
import { test as plainTest, type Page } from "@playwright/test";
import { askToSignIn, expect, password, signUp, signUpThrough, test } from "./fixtures";

const photo = "public/sample-restaurant-640.webp";
const formOf = (page: Page) => page.getByRole("dialog", { name: "Add a restaurant" });

/** A photo as phones save them: on its side, with a note on how to turn it, and one on where it was taken. Red is at the top once it is upright. */
async function phonePhoto(page: Page): Promise<Buffer> {
  const picture = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 600;
    const pen = canvas.getContext("2d");
    if (!pen) throw new Error("No canvas");
    pen.fillStyle = "red";
    pen.fillRect(0, 0, 450, 600);
    pen.fillStyle = "blue";
    pen.fillRect(450, 0, 450, 600);
    return canvas.toDataURL("image/jpeg").split(",")[1] ?? "";
  });
  const file = Buffer.from(picture, "base64");
  const notes = Buffer.concat([Buffer.from("Exif\0\0MM\0*\0\0\0\x08\0\x01\x01\x12\0\x03\0\0\0\x01\0\x06\0\0\0\0\0\0", "latin1"), Buffer.from("SECRET PLACE")]);
  const start = Buffer.from([0xff, 0xe1, 0, notes.length + 2]);
  return Buffer.concat([file.subarray(0, 2), start, notes, file.subarray(2)]);
}

test("a photo is saved upright, without where it was taken, and survives a reload", async ({ page }) => {
  await page.goto("/");
  await signUpThrough(page, "Add a restaurant", "Mika");
  const form = formOf(page);
  const answer = page.waitForResponse((response) => response.url().endsWith("/photos"));
  await form.getByLabel(/^Photos/).setInputFiles({ name: "sisig.jpg", mimeType: "image/jpeg", buffer: await phonePhoto(page) });
  await form.getByLabel("Pictures of the menu").setInputFiles(["public/sample-menu-paper-640.webp", "public/sample-menu-board-640.webp"]);
  expect((await answer).status()).toBe(201);
  await expect(form.getByRole("status").filter({ hasText: "Your photos are saved" })).toBeAttached();
  await expect(form.getByRole("status").filter({ hasText: "Your menu pictures are saved" })).toBeAttached();

  await page.reload();
  await expect(async () => {
    await page.getByRole("button", { name: "Add a restaurant" }).click();
    await expect(form).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(form.getByRole("list", { name: "Chosen menu pictures" }).getByRole("listitem")).toHaveCount(2);
  const saved = form.getByRole("list", { name: "Chosen photos" }).getByRole("img");
  await expect(saved).toHaveAttribute("src", /^\/photos\/[0-9a-f-]{36}\/small$/);
  await expect.poll(() => saved.evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight])).toEqual([600, 900]);
  const [red, , blue] = await saved.evaluate((image: HTMLImageElement) => {
    const pen = Object.assign(document.createElement("canvas"), { width: 600, height: 900 }).getContext("2d");
    pen?.drawImage(image, 0, 0);
    return [...(pen?.getImageData(300, 50, 1, 1).data ?? [])];
  });
  expect(red).toBeGreaterThan(200);
  expect(blue).toBeLessThan(60);

  const address = (await saved.getAttribute("src")) ?? "";
  for (const size of ["small", "medium", "large"]) {
    const file = await page.request.get(address.replace("small", size));
    expect(file.headers()["content-type"]).toBe("image/jpeg");
    expect(file.headers()["cache-control"]).toContain("immutable");
    expect((await file.body()).includes("SECRET PLACE")).toBe(false);
  }

  await form.getByRole("button", { name: "Remove photo 1" }).click();
  await form.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Add a restaurant" }).click();
  await expect(form.getByRole("list", { name: "Chosen photos" })).toHaveCount(0);
});

test("a photo without a connection can be tried again", async ({ page, context }) => {
  await page.goto("/");
  await signUpThrough(page, "Add a restaurant", "Mika");
  const form = formOf(page);
  // The map gave up on the outside service. Any earlier, and losing the connection stops its worker halfway, a hidden error.
  await expect(form.getByText("The map couldn't load.")).toBeVisible();
  await context.setOffline(true);
  await form.getByLabel(/^Photos/).setInputFiles(photo);
  await expect(form.getByText("No connection. Check your internet, then try again.")).toBeVisible();
  const again = form.getByRole("button", { name: "Try photo 1 again" });
  await expect(again).toBeVisible();
  await expect(form).toHaveCSS("opacity", "1");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await context.setOffline(false);
  await again.click();
  await expect(form.getByRole("status").filter({ hasText: "Your photos are saved" })).toBeAttached();
  await expect(form.getByText("No connection.")).toHaveCount(0);
});

test("adding a place waits for its photos", async ({ page }) => {
  let letGo = () => {};
  const held = new Promise<void>((resolve) => (letGo = resolve));
  await page.route("**/photos", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/");
  await signUpThrough(page, "Add a restaurant", "Mika");
  const form = formOf(page);
  await form.getByLabel(/^Photos/).setInputFiles(photo);
  await expect(form.getByRole("status").filter({ hasText: "Saving your photos" })).toBeAttached();
  await form.getByRole("button", { name: "Add restaurant" }).click();
  const wait = form.getByText("Your photos are still being saved. Wait a moment, then try again.");
  await expect(wait).toBeVisible();
  letGo();
  await expect(wait).toHaveCount(0);
  await expect(form.getByRole("status").filter({ hasText: "Your photos are saved" })).toBeAttached();
});

// The usual one fails on any answer that went wrong, and here the server has to refuse.
plainTest("someone whose session ended signs in again and keeps their photo", async ({ page }) => {
  await page.goto("/");
  await askToSignIn(page, "Add a restaurant", "Sign up");
  const email = await signUp(page, "Mika");
  const form = formOf(page);
  await expect(form).toBeVisible();
  await page.context().clearCookies();
  await form.getByLabel(/^Photos/).setInputFiles(photo);
  await page.getByRole("dialog", { name: "Sign in to add a restaurant" }).getByRole("link", { name: "Sign in" }).click();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Password", { exact: true }).press("Enter");
  await form.getByRole("button", { name: "Try photo 1 again" }).click();
  await expect(form.getByRole("status").filter({ hasText: "Your photos are saved" })).toBeAttached();
});

plainTest("our server only takes real photos, from people who are signed in", async ({ page, request }) => {
  const headers = { "Sec-Fetch-Site": "same-origin", "Content-Type": "image/jpeg" };
  expect((await request.post("/photos", { data: "a", headers })).status()).toBe(401);
  await page.goto("/");
  await askToSignIn(page, "Add a restaurant", "Sign up");
  await signUp(page, "Mika");
  await expect(formOf(page)).toBeVisible();
  const fake = await page.request.post("/photos", { data: "not a photo", headers });
  expect(fake.status()).toBe(422);
  expect(await fake.json()).toEqual({ mistakes: { photo: "Only JPEG, PNG and WebP photos work." } });
  expect((await page.request.post("/photos", { data: Buffer.alloc(10 * 1024 * 1024 + 1), headers })).status()).toBe(422);
  expect((await page.request.post("/photos", { data: "a", headers: { ...headers, "Sec-Fetch-Site": "cross-site" } })).status()).toBe(403);
  for (const address of ["/photos/one/small", "/photos/00000000-0000-0000-0000-000000000000/small"]) expect((await request.get(address)).status()).toBe(404);
});
