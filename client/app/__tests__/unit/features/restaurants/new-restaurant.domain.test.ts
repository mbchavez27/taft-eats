import { describe, expect, it } from "vitest";
import { dayNames } from "~/features/restaurants/domain/hours.domain";
import type { HoursFields } from "~/features/restaurants/domain/new-hours.domain";
import { partsOf, readNewRestaurant, type NewRestaurantFields } from "~/features/restaurants/domain/new-restaurant.domain";
import type { Landmark } from "~/features/restaurants/domain/landmark.domain";

const picked = { key: "a", url: "blob:a", id: "one" };
const agno = { latitude: 14.5677, longitude: 120.9911 };
const dlsu = { latitude: 14.5648, longitude: 120.9932 };
const landmarks: readonly Landmark[] = [
  { id: "agno", name: "Agno", fullName: "Agno Food Court", kind: "building", location: { latitude: 14.5676, longitude: 120.991 } },
  { id: "dlsu", name: "DLSU", fullName: "DLSU, De La Salle University", kind: "school", isCampus: true, location: dlsu },
];

function everyDay(opens: string, closes: string): HoursFields {
  return { isSame: true, opens, closes, days: dayNames.map(() => ({ isOpen: true, opens: "", closes: "" })) };
}

const typed: NewRestaurantFields = {
  name: "  Kuya's   Grill ",
  cuisine: "filipino",
  photos: [picked],
  menuPhotos: [picked],
  dishes: [{ name: " Lomi ", type: "Noodles and pasta", price: "₱85" }],
  buildingId: "agno",
  whereToLook: "Beside the gate",
  pin: agno,
  cheapest: "₱80",
  priciest: "1,200",
  hours: everyDay("08:00", "21:00"),
};

function read(changes: Partial<NewRestaurantFields> = {}, restaurants: Parameters<typeof readNewRestaurant>[1]["restaurants"] = []) {
  return readNewRestaurant({ ...typed, ...changes }, { restaurants, landmarks });
}

function mistakes(...options: Parameters<typeof read>) {
  const result = read(...options);
  return result.ok ? {} : result.mistakes;
}

// The Go tests in `new_test.go` have the same cases, and what the server makes of them.
describe("readNewRestaurant", () => {
  it("gives what was typed, with the ids of the photos", () => {
    expect(read()).toEqual({ ok: true, restaurant: { ...typed, photos: ["one"], menuPhotos: ["one"] } });
  });

  it("waits for every photo", () => {
    const sending = { key: "b", url: "blob:b" };
    expect(Object.keys(mistakes({ photos: [picked, sending] }))).toEqual(["photos"]);
    expect(Object.keys(mistakes({ menuPhotos: [picked, { ...sending, problem: "No connection." }] }))).toEqual(["menuPhotos"]);
  });

  it("asks for everything but where to look", () => {
    const empty = { name: " ", cuisine: "", photos: [], menuPhotos: [], dishes: [{ name: "", type: "", price: " " }], buildingId: "", whereToLook: "", cheapest: "", priciest: "", hours: everyDay("", ""), pin: undefined };
    expect(Object.keys(mistakes(empty))).toEqual(["name", "cuisine", "photos", "menuPhotos", "dishes", "cheapest", "priciest", "hours", "pin", "buildingId"]);
    expect(mistakes({ whereToLook: " " })).toEqual({});
  });

  it("wants the priciest meal to cost as much as the cheapest, or more", () => {
    expect(mistakes({ cheapest: "100", priciest: "99" })).toEqual({ priciest: "Enter ₱100 or more." });
    expect(mistakes({ cheapest: "100", priciest: "100" })).toEqual({});
  });

  it("wants at least one whole dish, and skips empty rows", () => {
    expect(mistakes({ dishes: [] }).dishes?.[0]?.name).toBe("Add at least one dish.");
    expect(mistakes({ dishes: [{ name: "Lomi", type: "", price: "85" }] })).toEqual({ dishes: [{ groupName: "Choose a food type, or name a new one." }] });
    expect(mistakes({ dishes: [{ name: "Lomi", type: "Snacks", price: "85" }, { name: "Tapa", type: "Snacks", price: "" }] }).dishes).toEqual([undefined, { price: "Whole pesos, 5 to 10,000." }]);
    expect(mistakes({ dishes: [{ name: "Lomi", type: "Snacks", price: "85" }, { name: "lomi", type: "Snacks", price: "90" }] }).dishes).toEqual([undefined, { name: "Lomi is already in Snacks." }]);
    expect(mistakes({ dishes: [{ name: "", type: "Snacks", price: "" }, { name: "Tapa", type: "Snacks", price: "95" }] })).toEqual({});
  });

  it("refuses made-up answers, and schools as buildings", () => {
    expect(Object.keys(mistakes({ name: "asdfgh", cuisine: "test", whereToLook: "hahaha", buildingId: "dlsu" }))).toEqual(["name", "cuisine", "buildingId", "whereToLook"]);
  });

  it("wants the pin around Taft, and close to the building", () => {
    expect(mistakes({ pin: { latitude: 14.65, longitude: 121.03 }, buildingId: "none" })).toEqual({ pin: "This is too far from Taft. Move the pin closer." });
    expect(mistakes({ pin: dlsu })).toEqual({ pin: "The pin is too far from Agno." });
    expect(mistakes({ pin: dlsu, buildingId: "none" })).toEqual({});
  });

  it("refuses the same name at the same spot, but not somewhere else", () => {
    const place = { name: "Kuya's Grill", landmarkId: "agno", location: agno };
    expect(mistakes({ name: "KUYA'S GRILL" }, [place])).toEqual({ name: "Kuya's Grill is already here." });
    expect(mistakes({ buildingId: "none" }, [place])).toHaveProperty("name");
    expect(mistakes({ buildingId: "none", pin: dlsu }, [place])).toEqual({});
  });
});

describe("partsOf", () => {
  it("puts what the server says at the right box", () => {
    const answer = { name: "Taken.", "dishes.1.price": "Too much.", "hours.days": "Choose one.", "hours.byDay.2.opens": "When?", "hours.byDay.2.closes": "Until when?" };
    const parts = partsOf(answer);
    expect(parts).toMatchObject({ name: "Taken.", hours: { days: "Choose one." } });
    expect(parts.dishes?.[1]).toEqual({ price: "Too much." });
    expect(parts.dishes?.[0]).toBeUndefined();
    expect(parts.hours?.byDay?.[2]).toEqual({ opens: "When?", closes: "Until when?" });
    expect(partsOf({})).toEqual({});
  });
});
