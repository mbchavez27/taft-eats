import { describe, expect, it } from "vitest";
import { buildFeedSections, pickSection } from "~/features/restaurants/domain/feed-sections.domain";
import type { Restaurant } from "~/features/restaurants/domain/restaurant.domain";

function place(id: string, changes: Partial<Restaurant> = {}): Restaurant {
  return {
    id,
    name: id,
    cuisine: "Filipino",
    price: { min: 200, max: 300 },
    walkMinutes: 10,
    location: { latitude: 14.565, longitude: 120.993 },
    isOpen: true,
    closesAt: "21:00",
    tags: [],
    ...changes,
  };
}

function idsIn(title: string, restaurants: readonly Restaurant[]): readonly string[] | undefined {
  return buildFeedSections(restaurants)
    .find((section) => section.title === title)
    ?.restaurants.map(({ id }) => id);
}

describe("buildFeedSections", () => {
  it("lists places with something for ₱100 or less, cheapest first", () => {
    const places = [
      place("exactly-100", { price: { min: 100, max: 150 } }),
      place("pricey", { price: { min: 101, max: 150 } }),
      place("cheap", { price: { min: 60, max: 90 } }),
    ];
    expect(idsIn("₱100 and under", places)).toEqual(["cheap", "exactly-100"]);
  });

  it("lists places within a 5 minute walk, nearest first", () => {
    const places = [
      place("five", { walkMinutes: 5 }),
      place("six", { walkMinutes: 6 }),
      place("two", { walkMinutes: 2 }),
    ];
    expect(idsIn("Quick walk", places)).toEqual(["two", "five"]);
  });

  it("ranks by rating and ignores places with too few reviews", () => {
    const places = [
      place("good", { rating: { average: 4.2, reviewCount: 10 } }),
      place("one-lucky-review", { rating: { average: 5, reviewCount: 1 } }),
      place("best", { rating: { average: 4.8, reviewCount: 50 } }),
      place("unrated"),
    ];
    expect(idsIn("Top rated", places)).toEqual(["best", "good"]);
  });

  it("puts the place with more reviews first when ratings tie", () => {
    const places = [
      place("few", { rating: { average: 4.5, reviewCount: 12 } }),
      place("many", { rating: { average: 4.5, reviewCount: 90 } }),
    ];
    expect(idsIn("Top rated", places)).toEqual(["many", "few"]);
  });

  it("leaves out closed places", () => {
    const places = [place("closed", { walkMinutes: 1, isOpen: false }), place("open", { walkMinutes: 2 })];
    expect(idsIn("Quick walk", places)).toEqual(["open"]);
  });

  it("shows at most 8 places in a section", () => {
    const places = Array.from({ length: 9 }, (_, index) => place(String(index), { walkMinutes: 1 }));
    expect(idsIn("Quick walk", places)).toHaveLength(8);
  });

  it("drops sections with no places", () => {
    expect(buildFeedSections([place("far-and-pricey")])).toEqual([]);
  });
});

describe("pickSection", () => {
  const sections = buildFeedSections([place("near-and-cheap", { walkMinutes: 1, price: { min: 50, max: 90 } })]);

  it("finds the chosen section", () => {
    expect(pickSection(sections, "walk")?.title).toBe("Quick walk");
  });

  it("falls back to the first section when the choice is missing, unknown or empty", () => {
    expect(pickSection(sections, null)?.id).toBe("budget");
    expect(pickSection(sections, "magic")?.id).toBe("budget");
    expect(pickSection(sections, "rating")?.id).toBe("budget");
  });

  it("finds nothing when there are no sections", () => {
    expect(pickSection([], "walk")).toBeUndefined();
  });
});
