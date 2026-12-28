import { describe, expect, it } from "vitest";
import { findProfileMistakes, maxBioLength } from "~/features/account/domain/profile.domain";

describe("findProfileMistakes", () => {
  it("lets people leave the bio out", () => expect(findProfileMistakes({ name: "Ana", bio: "  " })).toEqual({}));

  it("names every mistake at once", () => {
    expect(findProfileMistakes({ name: " ", bio: "a".repeat(maxBioLength + 1) })).toEqual({
      name: "Enter your name.",
      bio: "Use 150 characters at most.",
    });
  });

  it("takes a bio of exactly the longest length, without counting extra spaces", () => {
    expect(findProfileMistakes({ name: "Ana", bio: ` ${"a".repeat(maxBioLength)} ` })).toEqual({});
  });
});
