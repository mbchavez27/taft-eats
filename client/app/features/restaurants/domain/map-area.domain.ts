import type { Location } from "./restaurant.domain";

export type MapArea = Readonly<{ southWest: Location; northEast: Location }>;

/** The smallest area that shows every location. */
export function areaCovering(locations: readonly Location[]): MapArea | undefined {
  if (locations.length === 0) return undefined;
  const latitudes = locations.map((location) => location.latitude);
  const longitudes = locations.map((location) => location.longitude);
  return {
    southWest: { latitude: Math.min(...latitudes), longitude: Math.min(...longitudes) },
    northEast: { latitude: Math.max(...latitudes), longitude: Math.max(...longitudes) },
  };
}
