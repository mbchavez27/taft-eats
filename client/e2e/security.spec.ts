import { test as plainTest } from "@playwright/test";
import { expect, test } from "./fixtures";

test("every page comes with the security headers", async ({ request }) => {
  for (const address of ["/", "/restaurants/kanto-kusina", "/students/nobody"]) {
    const headers = (await request.get(address)).headers();
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("geolocation=(self)");
  }
});

test("each page has a new nonce", async ({ request }) => {
  const nonceOf = async () => /'nonce-([^']+)'/.exec((await request.get("/")).headers()["content-security-policy"] ?? "")?.[1];
  const first = await nonceOf();
  expect(first).toBeTruthy();
  expect(await nonceOf()).not.toBe(first);
});

// Without our fixtures, because the refusal itself is an error in the console.
plainTest("the browser refuses a script that someone sneaks in", async ({ page }) => {
  await page.goto("/");
  const blocked = await page.evaluate(
    () =>
      new Promise<string>((resolve) => {
        document.addEventListener("securitypolicyviolation", (event) => resolve(event.effectiveDirective), { once: true });
        const script = document.createElement("script");
        script.src = "data:text/javascript,window.sneaked=1";
        document.head.append(script);
      }),
  );
  expect(blocked).toContain("script-src");
  expect(await page.evaluate(() => "sneaked" in window)).toBe(false);
});
