import type { Location, SavedRestaurant } from "./restaurant.domain";

export function findRestaurant(restaurants: readonly SavedRestaurant[], id: string): SavedRestaurant | undefined {
  return restaurants.find((restaurant) => restaurant.id === id);
}

export function addressOfRestaurant(id: string): string {
  return `/restaurants/${id}`;
}

export type MapApp = "googleMaps" | "openStreetMap";

export type DirectionsLink = Readonly<{ app: MapApp; name: string; address: string }>;

/** Walking directions, on the map most people use first. Neither gets a start, so visitors use their own. */
export function directionsTo({ latitude, longitude }: Location): readonly [DirectionsLink, DirectionsLink] {
  const place = `${latitude},${longitude}`;
  const google = new URLSearchParams({ api: "1", destination: place, travelmode: "walking" });
  const openStreetMap = new URLSearchParams({ engine: "fossgis_osrm_foot", route: `;${place}` });
  return [
    { app: "googleMaps", name: "Google Maps", address: `https://www.google.com/maps/dir/?${google}` },
    { app: "openStreetMap", name: "OpenStreetMap", address: `https://www.openstreetmap.org/directions?${openStreetMap}` },
  ];
}

/** For someone too far to walk. Without a way to travel, Google Maps lets them pick a commute or a drive. */
export function tripTo({ latitude, longitude }: Location): string {
  return `https://www.google.com/maps/dir/?${new URLSearchParams({ api: "1", destination: `${latitude},${longitude}` })}`;
}

type SectionTitle<Section extends string> = Readonly<{ section: Section; top: number }>;

/**
 * The part of the page someone is reading: the last title that went past the line near the top.
 * The last part can be too short to get that far, so it also counts at the bottom of the page.
 */
export function currentSection<Section extends string>(
  titles: readonly SectionTitle<Section>[],
  line: number,
  isAtBottom: boolean,
): Section | undefined {
  const reached = isAtBottom ? titles.at(-1) : titles.filter(({ top }) => top <= line).at(-1);
  return (reached ?? titles[0])?.section;
}
