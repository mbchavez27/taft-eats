import { describe, expect, it } from "vitest";
import { formatReviewDate, reviewsOf, starShares, type Review } from "~/features/restaurants/domain/review.domain";
import { sampleRestaurants } from "~/features/restaurants/mocks/restaurants";
import { sampleReviews } from "~/features/restaurants/mocks/reviews";

function review(id: string, restaurantId: string, date: string): Review {
  return { id, restaurantId, author: "Ana R.", stars: 5, text: "Good.", date };
}

describe("reviewsOf", () => {
  it("lists only that place, newest first", () => {
    const reviews = [review("a", "x", "2026-10-01"), review("b", "y", "2026-12-01"), review("c", "x", "2026-11-01")];
    expect(reviewsOf("x", reviews).map(({ id }) => id)).toEqual(["c", "a"]);
    expect(reviews.map(({ id }) => id)).toEqual(["a", "b", "c"]);
  });
});

describe("starShares", () => {
  it("goes from 5 stars to 1 with each part of the total", () => {
    expect(starShares([6, 2, 0, 0, 2])).toEqual([
      { stars: 5, count: 6, percent: 60 },
      { stars: 4, count: 2, percent: 20 },
      { stars: 3, count: 0, percent: 0 },
      { stars: 2, count: 0, percent: 0 },
      { stars: 1, count: 2, percent: 20 },
    ]);
  });

  it("is all zero without reviews", () => {
    expect(starShares([0, 0, 0, 0, 0]).every(({ percent }) => percent === 0)).toBe(true);
  });
});

describe("formatReviewDate", () => {
  it("reads as a short date", () => {
    expect(formatReviewDate("2026-11-05")).toBe("Nov 5, 2026");
  });
});

describe("sample data", () => {
  it("has star counts that match each rating", () => {
    for (const { name, rating } of sampleRestaurants) {
      if (!rating) continue;
      const total = rating.starCounts.reduce((sum, count) => sum + count, 0);
      const points = rating.starCounts.reduce((sum, count, index) => sum + count * (5 - index), 0);
      expect(total, name).toBe(rating.reviewCount);
      expect((points / total).toFixed(1), name).toBe(rating.average.toFixed(1));
    }
  });

  it("has reviews exactly where there is a rating, and a menu everywhere", () => {
    for (const { id, rating, menu } of sampleRestaurants) {
      expect(reviewsOf(id, sampleReviews).length > 0, id).toBe(rating !== undefined);
      expect(menu?.flatMap((group) => group.items).length, id).toBeGreaterThanOrEqual(8);
    }
  });
});
