import { describe, expect, it } from "vitest";
import { readDestination, signInForAccount } from "~/features/account/domain/destination.domain";

describe("readDestination", () => {
  it("leads back to the account page", () => {
    expect(readDestination(new URL(signInForAccount, "https://example.com").search)?.address).toBe("/account");
  });

  it.each(["", "?to=", "?to=/account", "?to=https://example.com", "?to=//example.com", "?to=constructor"])("ignores %j", (search) =>
    expect(readDestination(search)).toBeUndefined(),
  );
});
