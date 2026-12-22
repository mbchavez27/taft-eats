import { describe, expect, it } from "vitest";
import { areaCovering } from "~/features/restaurants/domain/map-area.domain";

describe("areaCovering", () => {
  it("covers every location", () => {
    const area = areaCovering([
      { latitude: 14.56, longitude: 120.995 },
      { latitude: 14.57, longitude: 120.99 },
      { latitude: 14.565, longitude: 120.992 },
    ]);
    expect(area).toEqual({
      southWest: { latitude: 14.56, longitude: 120.99 },
      northEast: { latitude: 14.57, longitude: 120.995 },
    });
  });

  it("has no area without locations", () => expect(areaCovering([])).toBeUndefined());
});
