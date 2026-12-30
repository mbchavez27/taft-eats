import { describe, expect, it } from "vitest";
import { describeLength, maxReviewLength, readNewReview } from "~/features/restaurants/domain/new-review.domain";

describe("readNewReview", () => {
  const noWords = "Write a few words about this place.";
  const noStars = "Choose how many stars to give.";

  it("tidies spaces but keeps paragraphs", () =>
    expect(readNewReview({ stars: 4, text: "  Good   rice. \n\n\n\n Long line. " })).toEqual({
      ok: true,
      stars: 4,
      text: "Good rice.\n\nLong line.",
    }));

  it.each(["", "   ", "\n\n"])("asks for words when it gets %j", (text) =>
    expect(readNewReview({ stars: 4, text })).toEqual({ ok: false, mistakes: { text: noWords } }));

  it("asks for stars, or for both at once", () => {
    expect(readNewReview({ text: "Good." })).toEqual({ ok: false, mistakes: { stars: noStars } });
    expect(readNewReview({ text: "" })).toEqual({ ok: false, mistakes: { stars: noStars, text: noWords } });
  });

  it("accepts the longest review and refuses one character more", () => {
    const read = (length: number) => readNewReview({ stars: 4, text: "a".repeat(length) });
    expect(read(maxReviewLength)).toMatchObject({ ok: true });
    expect(read(maxReviewLength + 1)).toEqual({ ok: false, mistakes: { text: "Make it 1 character shorter." } });
    expect(read(maxReviewLength + 12)).toEqual({ ok: false, mistakes: { text: "Make it 12 characters shorter." } });
  });
});

describe("describeLength", () => {
  it("only counts near the end", () => {
    expect(describeLength("a".repeat(maxReviewLength - 101))).toBeUndefined();
    expect(describeLength("a".repeat(maxReviewLength - 100))).toBe("100 characters left");
    expect(describeLength("a".repeat(maxReviewLength - 1))).toBe("1 character left");
    expect(describeLength("a".repeat(maxReviewLength))).toBe("0 characters left");
    expect(describeLength("a".repeat(maxReviewLength + 2))).toBe("2 characters too long");
  });
});
