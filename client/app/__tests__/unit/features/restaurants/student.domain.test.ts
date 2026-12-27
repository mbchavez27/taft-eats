import { describe, expect, it } from "vitest";
import type { Review } from "~/features/restaurants/domain/review.domain";
import { addressOfStudent, favoriteFood, findStudent, firstNameOf, reviewingSince, studentIdOf } from "~/features/restaurants/domain/student.domain";
import { sampleReviews } from "~/features/restaurants/mocks/reviews";

function review(id: string, restaurantId: string, date: string, author = "Ana R."): Review {
  return { id, restaurantId, author, stars: 5, text: "Good.", date };
}

const reviews = [review("a", "x", "2026-10-01"), review("b", "y", "2026-12-01"), review("c", "x", "2026-11-01"), review("d", "x", "2026-12-02", "Kai M.")];

describe("studentIdOf", () => {
  it.each([
    ["Ana R.", "ana-r"],
    ["  Niño  Peña ", "nino-pena"],
    ["Villanueva-Santos", "villanueva-santos"],
    ["李 明", "李-明"],
  ])("turns %j into %j", (name, id) => expect(studentIdOf(name)).toBe(id));

  it("is different for every sample student", () => {
    const names = new Set(sampleReviews.map(({ author }) => author));
    expect(new Set([...names].map(studentIdOf)).size).toBe(names.size);
  });
});

it("puts other letters safely in an address", () => expect(addressOfStudent("李")).toBe("/students/%E6%9D%8E"));

it("finds the first name", () => expect(firstNameOf("Ana R.")).toBe("Ana"));

describe("findStudent", () => {
  it("has the newest review of each place, newest first", () => {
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
