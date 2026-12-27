import { describe, expect, it } from "vitest";
import type { Review } from "~/features/restaurants/domain/review.domain";
import { addressOfStudent, favoriteFood, findStudent, firstNameOf, reviewingSince } from "~/features/restaurants/domain/student.domain";
import { sampleReviews } from "~/features/restaurants/mocks/reviews";

function review(id: string, restaurantId: string, date: string, authorId = "ana-r", author = "Ana R."): Review {
  return { id, restaurantId, authorId, author, stars: 5, text: "Good.", date };
}

const reviews = [review("a", "x", "2026-10-01"), review("b", "y", "2026-12-01"), review("c", "x", "2026-11-01"), review("d", "x", "2026-12-02", "student-1")];

it("gives every sample student their own id", () => {
  const idsOf = new Map(sampleReviews.map(({ author, authorId }) => [author, authorId]));
  expect(new Set(idsOf.values()).size).toBe(idsOf.size);
});

it("puts other letters safely in an address", () => expect(addressOfStudent("李")).toBe("/students/%E6%9D%8E"));

it("finds the first name", () => expect(firstNameOf("Ana R.")).toBe("Ana"));

describe("findStudent", () => {
  it("has the newest review of each place, newest first, without the ones of someone with the same name", () => {
    const student = findStudent("ana-r", reviews);
    expect(student?.name).toBe("Ana R.");
    expect(student?.reviews.map(({ id }) => id)).toEqual(["b", "c"]);
  });

  it("finds nobody for an unknown address", () => expect(findStudent("nobody", reviews)).toBeUndefined());
});

describe("favoriteFood", () => {
  const places = [
    { id: "x", cuisine: "Thai" },
    { id: "y", cuisine: "Pizza" },
    { id: "z", cuisine: "Pizza" },
  ];
  it("is the kind reviewed most", () => expect(favoriteFood([review("a", "x", ""), review("b", "y", ""), review("c", "z", "")], places)).toBe("Pizza"));
  it("is nothing without reviews", () => expect(favoriteFood([], places)).toBeUndefined());
});

describe("reviewingSince", () => {
  it("is the month of the first review", () => expect(reviewingSince(reviews)).toBe("Oct 2026"));
  it("is nothing without reviews", () => expect(reviewingSince([])).toBeUndefined());
});
