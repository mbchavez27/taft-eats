import { describe, expect, it } from "vitest";
import {
  describePlace,
  landmarksWithFood,
  pageIndexOf,
  pagesOf,
  pickLandmark,
  restaurantsAt,
  type Landmark,
} from "~/features/restaurants/domain/landmark.domain";
import type { Restaurant } from "~/features/restaurants/domain/restaurant.domain";

const mall: Landmark = {
  id: "mall",
  name: "Mall",
  fullName: "The Mall",
  kind: "building",
  location: { latitude: 14.56, longitude: 120.99 },
};
const school: Landmark = { ...mall, id: "school", name: "School", fullName: "The School", kind: "school" };

function place(id: string, changes: Partial<Restaurant> = {}): Restaurant {
  return {
    id,
    name: id,
    cuisine: "Filipino",
    price: { min: 200, max: 300 },
    walkMinutes: 10,
    location: { latitude: 14.6, longitude: 121 },
    isOpen: true,
    closesAt: "21:00",
    tags: [],
    ...changes,
  };
}

const ids = (items: readonly { id: string }[]) => items.map(({ id }) => id);
/** One degree of latitude is about 111.2 km. */
const metersNorth = (meters: number) => ({ latitude: 14.56 + meters / 111_195, longitude: 120.99 });

describe("restaurantsAt", () => {
  it("finds the places inside a building, not the ones next to it", () => {
    const places = [place("inside", { landmarkId: "mall" }), place("next-door", { location: mall.location })];
    expect(ids(restaurantsAt(mall, places))).toEqual(["inside"]);
  });

  it("finds the places within 400 m of a school", () => {
    const places = [place("near", { location: metersNorth(399) }), place("far", { location: metersNorth(401) })];
    expect(ids(restaurantsAt(school, places))).toEqual(["near"]);
  });

  it("puts open places first and keeps closed ones", () => {
    const places = [place("closed", { landmarkId: "mall", isOpen: false }), place("open", { landmarkId: "mall" })];
    expect(ids(restaurantsAt(mall, places))).toEqual(["open", "closed"]);
  });
});

describe("landmarksWithFood", () => {
  it("leaves out landmarks with no places", () => {
    expect(ids(landmarksWithFood([mall, school], [place("inside", { landmarkId: "mall" })]))).toEqual(["mall"]);
  });
});

describe("pickLandmark", () => {
  it("finds the chosen landmark", () => {
    expect(pickLandmark([mall, school], "school")).toBe(school);
  });

  it("falls back to the first one when the choice is missing or unknown", () => {
    expect(pickLandmark([mall, school], null)).toBe(mall);
    expect(pickLandmark([mall, school], "moon")).toBe(mall);
  });

  it("finds nothing when there are no landmarks", () => {
    expect(pickLandmark([], "mall")).toBeUndefined();
  });
});

describe("pages of landmarks", () => {
  it("fits 5 on a page", () => {
    expect(pagesOf(5)).toBe(1);
    expect(pagesOf(6)).toBe(2);
    expect(pagesOf(8)).toBe(2);
  });

  it("knows which page a landmark is on", () => {
    expect(pageIndexOf(0)).toBe(0);
    expect(pageIndexOf(4)).toBe(0);
    expect(pageIndexOf(5)).toBe(1);
  });
});

describe("describePlace", () => {
  const building: Landmark = { id: "mall", name: "Mall", fullName: "Mall", kind: "building", location: { latitude: 14.57, longitude: 120.99 } };
  const school: Landmark = { id: "school", name: "School", fullName: "School", kind: "school", location: { latitude: 14.56, longitude: 120.99 } };
  const nearSchool = { latitude: 14.5601, longitude: 120.99 };

  it("names the building a place is inside, even when something else is closer", () => {
    expect(describePlace(place("a", { landmarkId: "mall", location: nearSchool }), [building, school])).toBe("Inside Mall");
  });

  it("names the closest landmark otherwise", () => {
    expect(describePlace(place("a", { landmarkId: undefined, location: nearSchool }), [building, school])).toBe("Near School");
  });

  it("says nothing without landmarks", () => {
    expect(describePlace(place("a"), [])).toBeUndefined();
  });
});
