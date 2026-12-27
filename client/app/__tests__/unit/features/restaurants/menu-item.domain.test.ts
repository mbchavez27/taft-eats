import { describe, expect, it } from "vitest";
import { addToMenu, dishesBy, readNewItem, type AddedDish } from "~/features/restaurants/domain/menu-item.domain";
import type { MenuGroup } from "~/features/restaurants/domain/restaurant.domain";

const menu: readonly MenuGroup[] = [
  { name: "Snacks", items: [{ name: "Turon", price: 25 }] },
  { name: "Drinks", items: [{ name: "Iced tea", price: 25 }] },
];

const fields = { name: "Banana cue", price: "20", groupName: "Snacks", description: "" };

describe("readNewItem", () => {
  it("reads an item for a group on the menu", () =>
    expect(readNewItem(fields, menu)).toEqual({ ok: true, groupName: "Snacks", item: { name: "Banana cue", price: 20 } }));

  it("tidies spaces and keeps the description", () =>
    expect(readNewItem({ ...fields, name: "  Banana   cue ", description: " Fried  banana " }, menu)).toMatchObject({
      item: { name: "Banana cue", description: "Fried banana" },
    }));

  it("uses the name the group already has", () =>
    expect(readNewItem({ ...fields, groupName: " snacks" }, menu)).toMatchObject({ ok: true, groupName: "Snacks" }));

  it("accepts a new group", () =>
    expect(readNewItem({ ...fields, groupName: "Sweets" }, menu)).toMatchObject({ ok: true, groupName: "Sweets" }));

  it.each(["5", "10000", "₱1,200"])("accepts %s as a price", (price) =>
    expect(readNewItem({ ...fields, price }, menu)).toMatchObject({ ok: true }));

  it.each(["", "0", "4", "-5", "12.50", "10001", "free"])("explains that %j is not a price", (price) =>
    expect(readNewItem({ ...fields, price }, menu)).toEqual({
      ok: false,
      mistakes: { price: "Whole pesos, 5 to 10,000." },
    }));

  it("explains every empty box at once", () =>
    expect(readNewItem({ name: " ", price: "", groupName: "", description: "" }, menu)).toEqual({
      ok: false,
      mistakes: {
        name: "Enter the name of the item.",
        price: "Whole pesos, 5 to 10,000.",
        groupName: "Choose a food type, or name a new one.",
      },
    }));

  it("refuses made-up words in every box", () => {
    const mistake = "This doesn't look real. Check it and try again.";
    expect(readNewItem({ name: "asdf", price: "20", groupName: "hahaha", description: "aaaaa" }, menu)).toEqual({
      ok: false,
      mistakes: { name: mistake, groupName: mistake, description: mistake },
    });
  });

  it("refuses an item the group already has", () =>
    expect(readNewItem({ ...fields, name: "TURON" }, menu)).toEqual({
      ok: false,
      mistakes: { name: "Turon is already in Snacks." },
    }));

  it("allows the same name in another group", () =>
    expect(readNewItem({ ...fields, name: "Turon", groupName: "Drinks" }, menu)).toMatchObject({ ok: true }));
});

describe("addToMenu", () => {
  const item = { name: "Banana cue", price: 20 };

  it("adds to the end of a group and leaves the original alone", () => {
    const added = addToMenu(menu, "Snacks", item);

    expect(added[0]?.items.map(({ name }) => name)).toEqual(["Turon", "Banana cue"]);
    expect(added[1]).toBe(menu[1]);
    expect(menu[0]?.items).toHaveLength(1);
  });

  it("puts a new group last", () =>
    expect(addToMenu(menu, "Sweets", item).at(-1)).toEqual({ name: "Sweets", items: [item] }));

  it("starts an empty menu", () => expect(addToMenu([], "Sweets", item)).toEqual([{ name: "Sweets", items: [item] }]));
});

describe("dishesBy", () => {
  it("lists only what that person added, the last one first", () => {
    const dish = (name: string, addedBy: string): AddedDish => ({ restaurantId: "x", groupName: "Snacks", item: { name, price: 20 }, addedBy });
    const added = [dish("Turon", "Ana R."), dish("Kwek-kwek", "Kai M."), dish("Fish balls", "Ana R.")];
    expect(dishesBy("Ana R.", added).map(({ item }) => item.name)).toEqual(["Fish balls", "Turon"]);
    expect(added.map(({ item }) => item.name)).toEqual(["Turon", "Kwek-kwek", "Fish balls"]);
  });
});
