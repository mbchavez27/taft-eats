import type { Location, Restaurant } from "./restaurant.domain";

export function findRestaurant(restaurants: readonly Restaurant[], id: string): Restaurant | undefined {
  return restaurants.find((restaurant) => restaurant.id === id);
}

export function addressOfRestaurant(id: string): string {
  return `/restaurants/${id}`;
}

/** Walking directions on OpenStreetMap. The start stays empty, so visitors fill in their own. */
export function directionsAddress({ latitude, longitude }: Location): string {
  const query = new URLSearchParams({
    engine: "fossgis_osrm_foot",
    route: `;${latitude},${longitude}`,
  });
  return `https://www.openstreetmap.org/directions?${query}`;
}
