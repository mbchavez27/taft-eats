import { metersBetween } from "./distance.domain";
import type { Location } from "./restaurant.domain";

/** De La Salle University, the middle of the streets we have. The same as in `scripts/get-streets.mjs`. */
const campus: Location = { latitude: 14.5648, longitude: 120.9932 };
const nearMeters = 3000;
const farMeters = 5000;

export type StreetArea = "near" | "far";

/** The smallest set of streets that has both places, so most people download little. None when one is too far to walk to. */
export function streetAreaFor(from: Location, to: Location): StreetArea | undefined {
  const meters = Math.max(metersBetween(campus, from), metersBetween(campus, to));
  if (meters <= nearMeters) return "near";
  return meters <= farMeters ? "far" : undefined;
}
