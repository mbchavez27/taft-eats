import { describe, expect, it } from "vitest";
import { streetAreaFor } from "~/features/restaurants/domain/street-area.domain";

const metersNorth = (meters: number) => ({ latitude: 14.5648 + meters / 111_195, longitude: 120.9932 });

describe("streetAreaFor", () => {
  it.each([
    [500, "near"],
    [2990, "near"],
    [3010, "far"],
    [4990, "far"],
    [5010, undefined],
  ])("needs the right streets for someone %i meters from campus", (meters, area) =>
    expect(streetAreaFor(metersNorth(meters), metersNorth(0))).toBe(area));

  it("also looks at how far the place is", () => expect(streetAreaFor(metersNorth(0), metersNorth(4000))).toBe("far"));
});
