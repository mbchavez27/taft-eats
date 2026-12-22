import { describe, expect, it } from "vitest";
import { addressForView, addressWithFilter, parseFeedView } from "~/features/restaurants/domain/feed-view.domain";

describe("parseFeedView", () => {
  it("shows the map when the address asks for it", () => {
    expect(parseFeedView(new URLSearchParams("view=map"))).toBe("map");
  });

  it("shows the list when the address says nothing", () => {
    expect(parseFeedView(new URLSearchParams())).toBe("list");
  });

  it("falls back to the list for a view that doesn't exist", () => {
    expect(parseFeedView(new URLSearchParams("view=globe"))).toBe("list");
  });
});

describe("addressForView", () => {
  it("opens the map with the filters kept", () => {
    expect(addressForView("map", new URLSearchParams("budget=100"))).toBe("/?budget=100&view=map");
  });

  it("returns to the list with the filters kept", () => {
    expect(addressForView("list", new URLSearchParams("budget=100&view=map"))).toBe("/?budget=100");
  });

  it("has a clean address for the plain list", () => {
    expect(addressForView("list", new URLSearchParams("view=map"))).toBe("/");
  });
});

describe("addressWithFilter", () => {
  it("adds the filter and keeps the sort", () => {
    const params = new URLSearchParams("sort=price");
    expect(addressWithFilter({ param: "budget", value: 100 }, params)).toBe("/?sort=price&budget=100");
  });
});
