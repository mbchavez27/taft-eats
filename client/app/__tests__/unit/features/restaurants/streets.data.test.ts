import { describe, expect, it } from "vitest";
import far from "~/features/restaurants/data/streets-far.json";
import near from "~/features/restaurants/data/streets-near.json";
import { findRoute, type Streets } from "~/features/restaurants/domain/route.domain";

const dlsu = { latitude: 14.5648, longitude: 120.9932 };
const smGreen = { latitude: 14.5678, longitude: 120.9934 };
const stScholastica = { latitude: 14.5605, longitude: 120.9962 };
const intramuros = { latitude: 14.5958, longitude: 120.9772 };

/** New streets come in every month, and anyone can edit OpenStreetMap. Known walks show when something broke. */
describe("the streets we have", () => {
  const metersOf = (streets: Streets, from: typeof dlsu, to: typeof dlsu) => {
    const route = findRoute(streets, from, to);
    return route.status === "found" ? route.meters : Infinity;
  };

  it.each([
    ["DLSU to SM Green", near, dlsu, smGreen, 350, 800],
    ["SM Green to St. Scholastica's", near, smGreen, stScholastica, 850, 1300],
    ["SM Green to St. Scholastica's, with more streets", far, smGreen, stScholastica, 850, 1300],
    ["Intramuros to DLSU", far, intramuros, dlsu, 3800, 5000],
  ] as const)("%s takes about as long as in real life", (_name, streets, from, to, shortest, longest) => {
    const meters = metersOf(streets, from, to);
    expect(meters).toBeGreaterThan(shortest);
    expect(meters).toBeLessThan(longest);
  });
});
