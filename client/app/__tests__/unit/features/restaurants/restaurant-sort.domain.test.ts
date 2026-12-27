import { describe, expect, it } from "vitest";
import { parseSort, sortRestaurants } from "~/features/restaurants/domain/restaurant-sort.domain";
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
    hours: [],
    hoursText: "",
    isClaimed: false,
    tags: [],
    menuPhotos: [{ small: "s.webp", medium: "m.webp", large: "l.webp" }],
    ...changes,
  };
}

const ids = (restaurants: readonly Restaurant[]) => restaurants.map(({ id }) => id);

describe("parseSort", () => {
  it("reads a known sort from the address", () => {
    expect(parseSort(new URLSearchParams("sort=walk"))).toBe("walk");
  });

  it("ignores a missing or unknown sort", () => {
    expect(parseSort(new URLSearchParams())).toBeUndefined();
    expect(parseSort(new URLSearchParams("sort=magic"))).toBeUndefined();
  });
});

describe("sortRestaurants", () => {
  it("only moves closed places to the end when no sort is chosen", () => {
    const places = [place("closed", { isOpen: false }), place("a"), place("b")];
    expect(ids(sortRestaurants(places, undefined))).toEqual(["a", "b", "closed"]);
  });

  it("puts the cheapest first", () => {
    const places = [place("pricey"), place("cheap", { price: { min: 50, max: 90 } })];
    expect(ids(sortRestaurants(places, "price"))).toEqual(["cheap", "pricey"]);
  });

  it("puts the nearest first", () => {
    const places = [place("far"), place("near", { walkMinutes: 1 })];
    expect(ids(sortRestaurants(places, "walk"))).toEqual(["near", "far"]);
  });

  it("puts the best rated first, then places with too few reviews", () => {
    const places = [
      place("unrated"),
      place("one-lucky-review", { rating: { average: 5, reviewCount: 1, starCounts: [1, 0, 0, 0, 0] } }),
      place("good", { rating: { average: 4.2, reviewCount: 10, starCounts: [4, 4, 2, 0, 0] } }),
      place("best", { rating: { average: 4.8, reviewCount: 50, starCounts: [40, 10, 0, 0, 0] } }),
    ];
    expect(ids(sortRestaurants(places, "rating"))).toEqual(["best", "good", "unrated", "one-lucky-review"]);
  });

  it("keeps closed places after open ones in every order", () => {
    const places = [place("closed", { isOpen: false, walkMinutes: 1 }), place("open")];
    expect(ids(sortRestaurants(places, "walk"))).toEqual(["open", "closed"]);
  });

  it("does not change the list it was given", () => {
    const places = [place("far"), place("near", { walkMinutes: 1 })];
    sortRestaurants(places, "walk");
    expect(ids(places)).toEqual(["far", "near"]);
  });
});
