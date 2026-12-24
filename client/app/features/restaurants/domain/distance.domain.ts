import type { Location } from "./restaurant.domain";

export const metersPerDegree = 111_195;

/** Most people walk about 80 meters a minute. */
const metersPerMinute = 80;

/** Treats the ground as flat, which is accurate enough within a city. */
export function metersBetween(a: Location, b: Location): number {
  const north = (a.latitude - b.latitude) * metersPerDegree;
  const east = (a.longitude - b.longitude) * metersPerDegree * Math.cos((a.latitude * Math.PI) / 180);
  return Math.hypot(north, east);
}

export function walkingMinutes(meters: number): number {
  return Math.max(1, Math.round(meters / metersPerMinute));
}

/** "8 min" or "1 hr 20 min". */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} hr${rest === 0 ? "" : ` ${rest} min`}`;
}

/** "450 m" or "1.2 km". Rounded, because nobody's location is exact. */
export function formatMeters(meters: number): string {
  const rounded = Math.max(10, Math.round(meters / 10) * 10);
  return rounded < 1000 ? `${rounded} m` : `${(rounded / 1000).toFixed(1)} km`;
}
