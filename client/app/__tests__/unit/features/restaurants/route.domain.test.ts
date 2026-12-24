import { describe, expect, it } from "vitest";
import { formatMeters, formatMinutes, walkingMinutes } from "~/features/restaurants/domain/distance.domain";
import { findRoute, type Streets } from "~/features/restaurants/domain/route.domain";

/** At the equator a step is as long to the east as to the north: 1.11195 meters. */
const metersPerStep = 1.11195;
const at = (north: number, east: number) => ({ latitude: north / 100_000, longitude: east / 100_000 });

/**
 * 0 --- 1 --- 2     A straight street of 200 steps, and a detour from 0 to 2 through 3.
 *  \---- 3 ---/     4 and 5 are a street that isn't connected.
 */
const streets: Streets = {
  south: 0,
  west: 0,
  // Every number counts from the one before it.
  points: [0, 0, 0, 100, 0, 100, -100, -100, 600, -100, 0, 200],
  ways: [[0, 1, 1], [0, 3, -1], [4, 1]],
};

function metersOf(from: ReturnType<typeof at>, to: ReturnType<typeof at>) {
  const route = findRoute(streets, from, to);
  return route.status === "found" ? Math.round(route.meters / metersPerStep) : route.status;
}

describe("findRoute", () => {
  it("takes the shortest of two ways", () => {
    expect(metersOf(at(0, 0), at(0, 200))).toBe(200);
    const route = findRoute(streets, at(0, 0), at(0, 200));
    expect(route.status === "found" && route.line).toContainEqual(at(0, 100));
  });

  it("walks to the nearest street first, and from it at the end", () => expect(metersOf(at(20, 10), at(10, 190))).toBe(20 + 180 + 10));

  it("walks along one piece of street without going to its ends", () => expect(metersOf(at(0, 20), at(0, 80))).toBe(60));

  it("starts and ends exactly at both places", () => {
    const route = findRoute(streets, at(20, 10), at(10, 190));
    expect(route.status === "found" && [route.line[0], route.line.at(-1)]).toEqual([at(20, 10), at(10, 190)]);
  });

  it("goes straight there when it is right here", () => expect(findRoute(streets, at(300, 0), at(300, 10))).toMatchObject({ status: "found", line: [at(300, 0), at(300, 10)] }));

  it("finds nothing between streets that don't connect", () => expect(metersOf(at(0, 0), at(500, 100))).toBe("none"));

  it("is too far for someone away from every street", () => expect(metersOf(at(5000, 0), at(0, 200))).toBe("tooFar"));

  it("finds nothing to a place away from every street", () => expect(metersOf(at(0, 0), at(5000, 0))).toBe("none"));

  it("is too far without any streets", () => expect(findRoute({ ...streets, points: [], ways: [] }, at(0, 0), at(0, 200))).toEqual({ status: "tooFar" }));
});

describe("words for a distance", () => {
  it("rounds meters, and uses kilometers for long ones", () =>
    expect([3, 452, 994, 996, 1234].map(formatMeters)).toEqual(["10 m", "450 m", "990 m", "1.0 km", "1.2 km"]));

  it("uses hours for long walks", () => expect([8, 59, 60, 81].map(formatMinutes)).toEqual(["8 min", "59 min", "1 hr", "1 hr 21 min"]));

  it("counts at least a minute", () => expect([5, 450, 800].map(walkingMinutes)).toEqual([1, 6, 10]));
});
