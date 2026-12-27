import { describe, expect, it } from "vitest";
import {
  closestToCampus,
  describePlace,
  isAroundTaft,
  landmarksWithFood,
  nearestTo,
  pageIndexOf,
  pagesOf,
  pickLandmark,
  placesNear,
  restaurantsAt,
  titleOfLandmark,
  walksFrom,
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
    hours: [],
    hoursText: "",
    isClaimed: false,
    tags: [],
    menuPhotos: [{ small: "s.webp", medium: "m.webp", large: "l.webp" }],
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

  it("finds nothing when the choice is missing or unknown", () => {
    expect(pickLandmark([mall, school], null)).toBeUndefined();
    expect(pickLandmark([mall, school], "moon")).toBeUndefined();
  });
});

describe("titleOfLandmark", () => {
  it("says inside for a building and near for a school", () => {
    expect(titleOfLandmark(mall)).toBe("Inside Mall");
    expect(titleOfLandmark(school)).toBe("Near School");
  });
});

describe("closestToCampus", () => {
  it("puts the shortest walk first, with closed places last", () => {
    const places = [place("closed", { walkMinutes: 1, isOpen: false }), place("far", { walkMinutes: 9 }), place("near", { walkMinutes: 2 })];
    expect(ids(closestToCampus(places))).toEqual(["near", "far", "closed"]);
  });

  it("shows 10 at most", () => {
    expect(closestToCampus(Array.from({ length: 11 }, (_, index) => place(`${index}`)))).toHaveLength(10);
  });
});

describe("nearestTo", () => {
  it("puts the nearest first, with closed places last", () => {
    const places = [
      place("closed", { location: metersNorth(0), isOpen: false }),
      place("far", { location: metersNorth(500) }),
      place("near", { location: metersNorth(100) }),
    ];
    expect(ids(nearestTo(metersNorth(0), places))).toEqual(["near", "far", "closed"]);
  });

  it("shows 10 at most", () => {
    expect(nearestTo(metersNorth(0), Array.from({ length: 11 }, (_, index) => place(`${index}`)))).toHaveLength(10);
  });
});

describe("isAroundTaft", () => {
  it("means within 3 km of a landmark", () => {
    expect(isAroundTaft(metersNorth(2999), [mall])).toBe(true);
    expect(isAroundTaft(metersNorth(3001), [mall])).toBe(false);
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
  const building: Landmark = { id: "mall", name: "Mall", fullName: "The Mall", kind: "building", location: { latitude: 14.57, longitude: 120.99 } };
  const school: Landmark = { id: "school", name: "School", fullName: "The School", kind: "school", location: { latitude: 14.56, longitude: 120.99 } };
  const nearSchool = { latitude: 14.5601, longitude: 120.99 };

  it("names the building a place is inside, even when something else is closer", () => {
    expect(describePlace(place("a", { landmarkId: "mall", location: nearSchool }), [building, school])).toBe("Inside The Mall");
  });

  it("names the closest landmark otherwise", () => {
    expect(describePlace(place("a", { landmarkId: undefined, location: nearSchool }), [building, school])).toBe("Near The School");
  });

  it("says nothing without landmarks", () => {
    expect(describePlace(place("a"), [])).toBeUndefined();
  });
});

describe("walksFrom", () => {
  const at = (id: string, meters: number, changes: Partial<Landmark> = {}): Landmark => ({ ...mall, id, location: metersNorth(meters), ...changes });
  const here = place("here", { location: metersNorth(0), walkMinutes: 6, landmarkId: "mall" });
  const read = (landmarks: readonly Landmark[]) => walksFrom(here, landmarks).map(({ landmark, minutes }) => [landmark.id, minutes]);

  it("gives the 3 shortest walks, a bit longer than a straight line", () =>
    expect(read([at("d", 900), at("b", 400), at("a", 100), at("c", 600)])).toEqual([["a", 2], ["b", 7], ["c", 10]]));

  it("uses the known walk from campus", () => expect(read([at("campus", 900, { isCampus: true })])).toEqual([["campus", 6]]));

  it("leaves out the building the place is in", () => expect(read([mall])).toEqual([]));

  it("is never zero minutes", () => expect(read([at("next door", 5)])).toEqual([["next door", 1]]));
});

describe("placesNear", () => {
  const here = place("here", { location: metersNorth(0) });
  const at = (id: string, meters: number, isOpen = true) => place(id, { location: metersNorth(meters), isOpen });
  const read = (others: readonly Restaurant[]) => placesNear(here, [here, ...others]).map(({ restaurant }) => restaurant.id);

  it("gives the 3 closest, open ones first, without the place itself", () =>
    expect(read([at("far", 500), at("closed", 50, false), at("near", 100), at("middle", 300)])).toEqual(["near", "middle", "far"]));

  it("shows a closed one when there are few", () => expect(read([at("closed", 50, false), at("near", 100)])).toEqual(["near", "closed"]));

  it("leaves out places that are too far for a short break", () => expect(read([at("too far", 900)])).toEqual([]));

  it("says how far they are", () => expect(placesNear(here, [at("near", 200)])[0]?.minutes).toBe(3));
});
