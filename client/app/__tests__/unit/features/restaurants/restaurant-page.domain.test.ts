import { describe, expect, it } from "vitest";
import {
  addressOfRestaurant,
  currentSection,
  directionsTo,
  findRestaurant,
} from "~/features/restaurants/domain/restaurant-page.domain";
import { sampleRestaurants } from "~/features/restaurants/mocks/restaurants";

describe("findRestaurant", () => {
  it("finds every restaurant by its id", () => {
    for (const restaurant of sampleRestaurants) {
      expect(findRestaurant(sampleRestaurants, restaurant.id)).toBe(restaurant);
    }
  });

  it("finds nothing for an unknown id", () => {
    expect(findRestaurant(sampleRestaurants, "nope")).toBeUndefined();
  });
});

describe("addressOfRestaurant", () => {
  it("is a readable address", () => {
    expect(addressOfRestaurant("umi-corner")).toBe("/restaurants/umi-corner");
  });
});

describe("directionsTo", () => {
  const links = directionsTo({ latitude: 14.5667, longitude: 120.9924 });

  it("offers Google Maps first, then OpenStreetMap", () => {
    expect(links.map(({ name }) => name)).toEqual(["Google Maps", "OpenStreetMap"]);
  });

  it("says which app each link opens, for its logo", () => {
    expect(links.map(({ app }) => app)).toEqual(["googleMaps", "openStreetMap"]);
  });

  it("asks Google Maps for a walk that ends at the place, with no start", () => {
    const address = new URL(links[0].address);
    expect(address.origin + address.pathname).toBe("https://www.google.com/maps/dir/");
    expect(Object.fromEntries(address.searchParams)).toEqual({
      api: "1",
      destination: "14.5667,120.9924",
      travelmode: "walking",
    });
  });

  it("asks OpenStreetMap for the same walk, with the start left empty", () => {
    const address = new URL(links[1].address);
    expect(address.origin + address.pathname).toBe("https://www.openstreetmap.org/directions");
    expect(address.searchParams.get("engine")).toBe("fossgis_osrm_foot");
    expect(address.searchParams.get("route")).toBe(";14.5667,120.9924");
  });
});

describe("currentSection", () => {
  const titles = (menu: number, reviews: number, location: number) => [
    { section: "Menu", top: menu },
    { section: "Reviews", top: reviews },
    { section: "Location", top: location },
  ];

  it("is the first one while the photo is still showing", () => {
    expect(currentSection(titles(600, 1500, 2200), 190, false)).toBe("Menu");
  });

  it("is the last one whose title went past the line", () => {
    expect(currentSection(titles(-900, 100, 800), 190, false)).toBe("Reviews");
  });

  it("changes exactly when the title reaches the line", () => {
    expect(currentSection(titles(-700, 191, 900), 190, false)).toBe("Menu");
    expect(currentSection(titles(-701, 190, 899), 190, false)).toBe("Reviews");
  });

  it("is the last one at the bottom, even if its title is far from the line", () => {
    expect(currentSection(titles(-400, 100, 700), 190, true)).toBe("Location");
  });

  it("is nothing without titles", () => {
    expect(currentSection([], 190, true)).toBeUndefined();
  });
});
