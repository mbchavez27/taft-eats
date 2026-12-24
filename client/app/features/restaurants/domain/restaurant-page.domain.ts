import type { Location, Restaurant } from "./restaurant.domain";

export function findRestaurant(restaurants: readonly Restaurant[], id: string): Restaurant | undefined {
  return restaurants.find((restaurant) => restaurant.id === id);
}

export function addressOfRestaurant(id: string): string {
  return `/restaurants/${id}`;
}

export type DirectionsLink = Readonly<{ name: string; address: string }>;

/** Walking directions, on the map most people use first. Neither gets a start, so visitors use their own. */
export function directionsTo({ latitude, longitude }: Location): readonly [DirectionsLink, DirectionsLink] {
  const place = `${latitude},${longitude}`;
  const google = new URLSearchParams({ api: "1", destination: place, travelmode: "walking" });
  const openStreetMap = new URLSearchParams({ engine: "fossgis_osrm_foot", route: `;${place}` });
  return [
    { name: "Google Maps", address: `https://www.google.com/maps/dir/?${google}` },
    { name: "OpenStreetMap", address: `https://www.openstreetmap.org/directions?${openStreetMap}` },
  ];
}
