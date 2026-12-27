import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, styleGuardScript } from "~/lib/security-headers";

const scriptRule = contentSecurityPolicy("abc").split("; ").find((rule) => rule.startsWith("script-src"));

describe("contentSecurityPolicy", () => {
  it("allows the script of the root layout by its exact content", () =>
    expect(scriptRule).toContain(`'sha256-${createHash("sha256").update(styleGuardScript).digest("base64")}'`));

  it("allows other scripts only from us or with the nonce of the page", () => {
    expect(scriptRule).toContain("'nonce-abc'");
    expect(scriptRule).not.toMatch(/unsafe|https:|\*/);
  });
});
