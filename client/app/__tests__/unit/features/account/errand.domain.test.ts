import { describe, expect, it } from "vitest";
import { readErrand } from "~/features/account/domain/errand.domain";

describe("readErrand", () => {
  it("reads a review and an item", () => {
    expect(readErrand({ errand: { visit: "abc", action: "review", stars: 4 } })).toEqual({ visit: "abc", action: "review", stars: 4 });
    expect(readErrand({ errand: { visit: "abc", action: "review" } })).toEqual({ visit: "abc", action: "review" });
    expect(readErrand({ errand: { visit: "abc", action: "item" } })).toEqual({ visit: "abc", action: "item" });
  });

  it.each([
    undefined,
    null,
    "review",
    {},
    { cameFromFeed: true },
    { errand: null },
    { errand: { action: "item" } },
    { errand: { visit: 1, action: "item" } },
    { errand: { visit: "abc", action: "delete" } },
    { errand: { visit: "abc", action: "review", stars: 6 } },
    { errand: { visit: "abc", action: "review", stars: 2.5 } },
    { errand: { visit: "abc", action: "review", stars: "4" } },
  ])("ignores %j", (state) => expect(readErrand(state)).toBeUndefined());
});
