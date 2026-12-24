import { describe, expect, it } from "vitest";
import { formatReviewDate, happyPercent, numberFromName, reviewsOf, starShares, viewReviews, type Review } from "~/features/restaurants/domain/review.domain";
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

describe("happyPercent", () => {
  it("is the part that gave 4 or 5 stars, rounded", () => expect(happyPercent([100, 14, 8, 3, 3])).toBe(89));

  it("is zero without reviews", () => expect(happyPercent([0, 0, 0, 0, 0])).toBe(0));
});

describe("viewReviews", () => {
  // Newest first, as `reviewsOf` gives them.
  const reviews = [
    { ...review("newest", "x", "2026-12-03"), stars: 3 },
    { ...review("middle", "x", "2026-12-02"), stars: 5 },
    { ...review("older", "x", "2026-12-01"), stars: 3 },
    { ...review("oldest", "x", "2026-11-01"), stars: 4 },
  ];
  const ids = (view: Parameters<typeof viewReviews>[1]) => viewReviews(reviews, view).map(({ id }) => id);

  it("keeps the newest first by default", () => expect(ids({})).toEqual(["newest", "middle", "older", "oldest"]));

  it("keeps only one number of stars", () => expect(ids({ stars: 3 })).toEqual(["newest", "older"]));

  it("sorts by stars, with the newest first in a tie", () => {
    expect(ids({ sort: "highest" })).toEqual(["middle", "oldest", "newest", "older"]);
    expect(ids({ sort: "lowest" })).toEqual(["newest", "older", "oldest", "middle"]);
  });

  it("leaves the original order alone", () => {
    viewReviews(reviews, { sort: "highest" });
    expect(reviews[0]?.id).toBe("newest");
  });
});

describe("numberFromName", () => {
  it("is always the same for the same name", () => expect(numberFromName("Ana R.")).toBe(numberFromName("Ana R.")));

  it("is a whole number, also for an empty name or other letters", () => {
    for (const name of ["", "Ñino", "李"]) expect(Number.isSafeInteger(numberFromName(name)) && numberFromName(name) >= 0, name).toBe(true);
  });

  it("spreads the sample names over the 12 foods and both colors", () => {
    const names = [...new Set(sampleReviews.map(({ author }) => author))];
    const uses = Array.from({ length: 12 }, (_, food) => names.filter((name) => numberFromName(name) % 12 === food).length);
    const greens = names.filter((name) => Math.floor(numberFromName(name) / 12) % 2 === 0).length;

    expect(Math.min(...uses)).toBeGreaterThan(0);
    expect(Math.max(...uses)).toBeLessThan(names.length / 4);
    expect(greens / names.length).toBeGreaterThan(0.3);
    expect(greens / names.length).toBeLessThan(0.7);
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

  it("has as many reviews of each number of stars as its rating says", () => {
    for (const { id, rating } of sampleRestaurants) {
      const reviews = reviewsOf(id, sampleReviews);
      const counts = [5, 4, 3, 2, 1].map((stars) => reviews.filter((review) => review.stars === stars).length);
      expect(counts, id).toEqual(rating?.starCounts ?? [0, 0, 0, 0, 0]);
    }
  });

  it("gives every review its own id", () => {
    expect(new Set(sampleReviews.map(({ id }) => id)).size).toBe(sampleReviews.length);
  });

  it("has reviews exactly where there is a rating, and a menu everywhere", () => {
    for (const { id, rating, menu } of sampleRestaurants) {
      expect(reviewsOf(id, sampleReviews).length > 0, id).toBe(rating !== undefined);
      expect(menu?.flatMap((group) => group.items).length, id).toBeGreaterThanOrEqual(8);
    }
  });
});
