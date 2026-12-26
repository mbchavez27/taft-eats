import { describe, expect, it } from "vitest";
import type { Restaurant } from "~/features/restaurants/domain/restaurant.domain";
import {
  countActiveFilters,
  filterRestaurants,
  findMatchingDish,
  hasActiveFilters,
  listCommonCuisines,
  listCuisines,
  parseFilters,
  withoutFilters,
} from "~/features/restaurants/domain/restaurant-filters.domain";

function restaurant(id: string, cuisine: string, minPrice: number, walkMinutes: number): Restaurant {
  return {
    id,
    name: `${id} House`,
    cuisine,
    price: { min: minPrice, max: minPrice + 100 },
    walkMinutes,
    location: { latitude: 14.565, longitude: 120.993 },
    isOpen: true,
    closesAt: "21:00",
    isClaimed: false,
    tags: [],
    menuPhotos: [{ small: "s.webp", medium: "m.webp", large: "l.webp" }],
  };
}

const silog = restaurant("Silog", "Filipino", 60, 7);
const pares = restaurant("Pares", "Filipino", 100, 3);
const ramen = restaurant("Ramen", "Japanese", 180, 5);
const places = [silog, pares, ramen];

const tapsilog = { name: "Tapsilog", price: 85 };
const sisig = { name: "Sisig rice", price: 95 };
const ramenBowl = { name: "Ramen", price: 180 };
const withMenu: Restaurant = {
  ...ramen,
  menu: [
    { name: "Noodles", items: [ramenBowl] },
    { name: "Rice meals", items: [tapsilog, sisig] },
  ],
};

describe("filterRestaurants", () => {
  it("returns every place when nothing is set", () =>
    expect(filterRestaurants(places, { search: "" })).toEqual(places));

  it("searches names, ignoring capitals and extra spaces", () =>
    expect(filterRestaurants(places, { search: "  rAMEN   house " })).toEqual([ramen]));

  it("searches cuisines", () =>
    expect(filterRestaurants(places, { search: "filip" })).toEqual([silog, pares]));

  it("keeps places whose lowest price is exactly the budget", () =>
    expect(filterRestaurants(places, { search: "", maxPrice: 100 })).toEqual([silog, pares]));

  it("keeps places exactly at the walking limit", () =>
    expect(filterRestaurants(places, { search: "", maxWalkMinutes: 5 })).toEqual([pares, ramen]));

  it("filters by cuisine", () =>
    expect(filterRestaurants(places, { search: "", cuisine: "Japanese" })).toEqual([ramen]));

  it("combines filters", () =>
    expect(
      filterRestaurants(places, {
        search: "house",
        maxPrice: 100,
        maxWalkMinutes: 3,
        cuisine: "Filipino",
      }),
    ).toEqual([pares]));

  it("returns nothing when no place matches", () =>
    expect(filterRestaurants(places, { search: "pizza" })).toEqual([]));

  it("finds the words in any order", () =>
    expect(filterRestaurants(places, { search: "house ramen" })).toEqual([ramen]));

  it("needs every word", () =>
    expect(filterRestaurants(places, { search: "ramen pizza" })).toEqual([]));

  it("ignores accents and apostrophes on both sides", () => {
    const cafe = { ...ramen, name: "Aling Berta's Café" };
    expect(filterRestaurants([cafe], { search: "bertas cafe" })).toEqual([cafe]);
    expect(filterRestaurants([cafe], { search: "berta’s CAFÉ" })).toEqual([cafe]);
  });

  it("keeps only open places", () =>
    expect(filterRestaurants([{ ...silog, isOpen: false }, pares], { search: "", isOpenOnly: true })).toEqual([pares]));

  it("searches dishes", () =>
    expect(filterRestaurants([silog, withMenu], { search: "sisig" })).toEqual([withMenu]));
});

describe("findMatchingDish", () => {
  it("finds the first dish with the words, even inside a longer word", () =>
    expect(findMatchingDish(withMenu, "silog")).toEqual(tapsilog));

  it("lets the place and the dish share the words", () =>
    expect(findMatchingDish(withMenu, "japanese sisig")).toEqual(sisig));

  it("does not mix words of two dishes", () =>
    expect(findMatchingDish(withMenu, "tapsilog sisig")).toBeUndefined());

  it("finds nothing when the place itself already matches", () =>
    expect(findMatchingDish(withMenu, "ramen")).toBeUndefined());

  it("finds nothing without a search or a menu", () => {
    expect(findMatchingDish(withMenu, " ")).toBeUndefined();
    expect(findMatchingDish(silog, "sisig")).toBeUndefined();
  });
});

describe("listCuisines", () => {
  it("lists each cuisine once, in alphabetical order", () =>
    expect(listCuisines([ramen, silog, pares])).toEqual(["Filipino", "Japanese"]));
});

describe("listCommonCuisines", () => {
  it("starts with what most places serve, then goes by name", () => {
    const thai = restaurant("Basil", "Thai", 90, 4);
    const chinese = restaurant("Dimsum", "Chinese", 90, 4);
    expect(listCommonCuisines([thai, ramen, silog, chinese, pares])).toEqual(["Filipino", "Chinese", "Japanese", "Thai"]);
  });
});

describe("parseFilters", () => {
  const cuisines = ["Filipino", "Japanese"];

  it("reads every filter from the address", () =>
    expect(
      parseFilters(new URLSearchParams("search=ramen&budget=200&walk=5&cuisine=Japanese"), cuisines),
    ).toEqual({ search: "ramen", maxPrice: 200, maxWalkMinutes: 5, cuisine: "Japanese", isOpenOnly: false }));

  it("ignores values that are not offered", () =>
    expect(
      parseFilters(new URLSearchParams("budget=7&walk=abc&cuisine=Martian"), cuisines),
    ).toEqual({ search: "", isOpenOnly: false }));
});

describe("open now", () => {
  it("counts on the map", () =>
    expect(parseFilters(new URLSearchParams("view=map&open=1"), []).isOpenOnly).toBe(true));
  it("is ignored in the list, which has no control for it", () =>
    expect(parseFilters(new URLSearchParams("open=1"), []).isOpenOnly).toBe(false));
  it("is ignored with another value", () =>
    expect(parseFilters(new URLSearchParams("view=map&open=maybe"), []).isOpenOnly).toBe(false));
});

describe("countActiveFilters", () => {
  it("counts filters but not the search, which has its own box", () => {
    expect(countActiveFilters({ search: "a" })).toBe(0);
    expect(countActiveFilters({ search: "a", maxPrice: 100, isOpenOnly: true })).toBe(2);
    expect(countActiveFilters({ search: "", maxPrice: 100, maxWalkMinutes: 5, cuisine: "Thai", isOpenOnly: true })).toBe(4);
  });
});

describe("hasActiveFilters", () => {
  it("is false when nothing is set", () => expect(hasActiveFilters({ search: "" })).toBe(false));
  it("is true when one filter is set", () =>
    expect(hasActiveFilters({ search: "", maxPrice: 100 })).toBe(true));
});

describe("withoutFilters", () => {
  it("removes search and filters but keeps the view, sort and chosen row", () => {
    const params = new URLSearchParams("search=a&budget=100&walk=5&cuisine=Thai&open=1&view=map&sort=price&landmark=mall&page=2");
    expect(withoutFilters(params).toString()).toBe("view=map&sort=price&landmark=mall");
  });
});
