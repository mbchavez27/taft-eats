import { describe, expect, it } from "vitest";
import {
  bannerPhotos,
  formatClosingTime,
  formatPriceRange,
  summarizeFeed,
  type Restaurant,
} from "~/features/restaurants/domain/restaurant.domain";

function restaurantWithPrice(min: number, max: number): Restaurant {
  return {
    id: `${min}-${max}`,
    name: "Test Kitchen",
    cuisine: "Filipino",
    price: { min, max },
    walkMinutes: 3,
    location: { latitude: 14.565, longitude: 120.993 },
    isOpen: true,
    closesAt: "21:00",
    tags: [],
  };
}

describe("formatPriceRange", () => {
  it("shows the lowest and highest price in pesos", () =>
    expect(formatPriceRange({ min: 60, max: 120 })).toBe("₱60–120"));

  it("shows one price when both ends are the same", () =>
    expect(formatPriceRange({ min: 99, max: 99 })).toBe("₱99"));

  it("groups thousands", () =>
    expect(formatPriceRange({ min: 500, max: 1200 })).toBe("₱500–1,200"));
});

describe("summarizeFeed", () => {
  it("counts places and finds the lowest price", () =>
    expect(
      summarizeFeed([restaurantWithPrice(150, 300), restaurantWithPrice(60, 120)]),
    ).toEqual({ count: 2, lowestPrice: 60 }));

  it("has no summary when there are no places", () =>
    expect(summarizeFeed([])).toBeUndefined());
});

describe("formatClosingTime", () => {
  it("leaves out the minutes on the hour", () => {
    expect(formatClosingTime("21:00")).toBe("9 PM");
  });

  it("keeps the minutes otherwise", () => {
    expect(formatClosingTime("20:30")).toBe("8:30 PM");
  });

  it("handles midnight and noon", () => {
    expect(formatClosingTime("00:00")).toBe("12 AM");
    expect(formatClosingTime("12:00")).toBe("12 PM");
  });
});

describe("bannerPhotos", () => {
  const photo = (name: string) => ({ small: `${name}-s`, medium: `${name}-m`, large: `${name}-l` });

  it("keeps the first 3, in order", () => {
    const photos = ["a", "b", "c", "d"].map(photo);
    expect(bannerPhotos({ photos })).toEqual(photos.slice(0, 3));
  });

  it("is empty when nobody added photos", () => {
    expect(bannerPhotos({})).toEqual([]);
  });
});
