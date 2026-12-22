import { describe, expect, it } from "vitest";
import { pageOfPlaces, withParam } from "~/features/restaurants/domain/feed-pages.domain";

const places = Array.from({ length: 20 }, (_, index) => index + 1);
const at = (address: string, items = places) => pageOfPlaces(items, new URLSearchParams(address));

describe("pageOfPlaces", () => {
  it("shows the first 15 when no page is chosen", () => {
    expect(at("")).toEqual({ items: places.slice(0, 15), page: 1, pageCount: 2 });
  });

  it("shows the rest on the last page", () => {
    expect(at("page=2")).toEqual({ items: [16, 17, 18, 19, 20], page: 2, pageCount: 2 });
  });

  it("needs only one page for exactly 15", () => {
    expect(at("", places.slice(0, 15)).pageCount).toBe(1);
  });

  it("uses the closest real page when the address is wrong", () => {
    expect(at("page=99").page).toBe(2);
    expect(at("page=0").page).toBe(1);
    expect(at("page=-3").page).toBe(1);
    expect(at("page=1.5").page).toBe(1);
    expect(at("page=abc").page).toBe(1);
  });

  it("has one empty page when there are no places", () => {
    expect(at("", [])).toEqual({ items: [], page: 1, pageCount: 1 });
  });
});

describe("withParam", () => {
  const change = (param: Parameters<typeof withParam>[1], value: string) =>
    withParam(new URLSearchParams("budget=100&page=2"), param, value).toString();

  it("goes back to the first page when the list changes", () => {
    expect(change("walk", "5")).toBe("budget=100&walk=5");
    expect(change("sort", "price")).toBe("budget=100&sort=price");
    expect(change("budget", "")).toBe("");
  });

  it("stays on the page when only the landmark changes", () => {
    expect(change("landmark", "mall")).toBe("budget=100&page=2&landmark=mall");
  });

  it("changes the page", () => {
    expect(change("page", "3")).toBe("budget=100&page=3");
  });
});
