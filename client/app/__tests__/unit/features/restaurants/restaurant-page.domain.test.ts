import { describe, expect, it } from "vitest";
import {
  addressOfRestaurant,
  directionsAddress,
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

describe("directionsAddress", () => {
  it("asks for a walk that ends at the place, with the start left empty", () => {
    const address = new URL(directionsAddress({ latitude: 14.5667, longitude: 120.9924 }));
    expect(address.origin + address.pathname).toBe("https://www.openstreetmap.org/directions");
    expect(address.searchParams.get("engine")).toBe("fossgis_osrm_foot");
    expect(address.searchParams.get("route")).toBe(";14.5667,120.9924");
  });
});
