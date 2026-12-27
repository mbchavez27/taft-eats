import { describe, expect, it } from "vitest";
import { addReview, dayInManila, describeLength, maxReviewLength, readNewReview } from "~/features/restaurants/domain/new-review.domain";
import type { Review } from "~/features/restaurants/domain/review.domain";

const old: Review = { id: "old", restaurantId: "a", authorId: "ana", author: "Ana R.", stars: 5, text: "Good.", date: "2026-12-08" };
const yours: Review = { id: "yours", restaurantId: "a", authorId: "kai", author: "Kai M.", stars: 2, text: "Slow.", date: "2026-12-01" };
const saved = { rating: { average: 5, reviewCount: 1, starCounts: [1, 0, 0, 0, 0] }, reviews: [old] } as const;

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

describe("addReview", () => {
  it("puts yours first and counts it", () =>
    expect(addReview(saved, yours)).toEqual({
      rating: { average: 3.5, reviewCount: 2, starCounts: [1, 0, 0, 1, 0] },
      reviews: [yours, old],
    }));

  it("starts the rating of a place without one", () =>
    expect(addReview({ reviews: [] }, yours)).toEqual({
      rating: { average: 2, reviewCount: 1, starCounts: [0, 0, 0, 1, 0] },
      reviews: [yours],
    }));

  it("leaves the saved ones alone, so an edit never counts twice", () => {
    addReview(saved, yours);
    expect(addReview(saved, { ...yours, stars: 5 }).rating).toEqual({ average: 5, reviewCount: 2, starCounts: [2, 0, 0, 0, 0] });
  });
});

describe("dayInManila", () => {
  it("is already the next day there in the late afternoon of London", () =>
    expect(dayInManila(new Date("2026-12-24T17:00:00Z"))).toBe("2026-12-25"));
});
