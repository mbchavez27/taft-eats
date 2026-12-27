import { describe, expect, it } from "vitest";
import { foodTypes } from "~/features/restaurants/domain/menu-item.domain";
import { findNonsense, looksAutomated } from "~/features/restaurants/domain/real-answer.domain";
import { sampleRestaurants } from "~/features/restaurants/mocks/restaurants";

describe("findNonsense", () => {
  it.each([
    "asdf", "asdfghjkl", "Qwerty", "lkjh", "asdasdasd", "hahaha", "aaaaaa", "bcdfgh", "x", "123", "...", "🍜", "test", "N/A", "Wala", "none", "Kuya asdfg",
  ])("refuses %j", (text) => expect(findNonsense(text)).toBe("This doesn't look real. Check it and try again."));

  it.each(["https://example.com", "www.food.ph", "Visit cheapfood.com now"])("refuses the link in %j", (text) =>
    expect(findNonsense(text)).toBe("Leave out links."));

  it("refuses code", () => expect(findNonsense("<script>alert(1)</script>")).toBeDefined());

  it.each([
    "7-Eleven", "BBQ", "2F", "24 Chicken", "Kuya's Grill", "Jollibee", "Mang Inasal", "Hmm", "Niño's", "李記", "Couscous", "No. 1 Pares", "Tapa King", "Power Bowl", "Dr. Wings", "3/F, near the CR",
  ])("accepts %j", (text) => expect(findNonsense(text)).toBeUndefined());

  it("accepts everything in the sample places", () => {
    const words = sampleRestaurants.flatMap(({ name, cuisine, whereToLook, menu }) => [
      name,
      cuisine,
      ...(whereToLook ? [whereToLook] : []),
      ...(menu ?? []).flatMap((group) => [group.name, ...group.items.map((item) => item.name)]),
    ]);
    expect([...words, ...foodTypes].filter((text) => findNonsense(text))).toEqual([]);
  });
});

describe("looksAutomated", () => {
  it("lets people through", () => expect(looksAutomated({ trap: "", msOpen: 30_000 })).toBe(false));
  it("stops a filled trap", () => expect(looksAutomated({ trap: "hello", msOpen: 30_000 })).toBe(true));
  it("stops answers that came too fast", () => expect(looksAutomated({ trap: "", msOpen: 500 })).toBe(true));
});
