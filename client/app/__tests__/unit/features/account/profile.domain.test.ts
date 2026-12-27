import { describe, expect, it } from "vitest";
import { maxBioLength, readProfile } from "~/features/account/domain/profile.domain";

describe("readProfile", () => {
  it("tidies the name and bio", () => {
    expect(readProfile({ name: "  Ana   Cruz ", bio: " Always looking\nfor sisig " })).toEqual({
      ok: true,
      name: "Ana Cruz",
      bio: "Always looking for sisig",
    });
  });

  it("leaves an empty bio out", () => expect(readProfile({ name: "Ana", bio: "  " })).toEqual({ ok: true, name: "Ana" }));

  it("names every mistake at once", () => {
    expect(readProfile({ name: " ", bio: "a".repeat(maxBioLength + 1) })).toEqual({
      ok: false,
      mistakes: { name: "Enter your name.", bio: "Use 150 characters at most." },
    });
  });

  it("takes a bio of exactly the longest length", () => expect(readProfile({ name: "Ana", bio: "a".repeat(maxBioLength) }).ok).toBe(true));
});
