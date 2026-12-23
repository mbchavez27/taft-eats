import { sortRestaurants } from "./restaurant-sort.domain";
import type { Location, Restaurant } from "./restaurant.domain";

export type Landmark = Readonly<{
  id: string;
  /** Short, so five fit on one line. Must be part of `fullName`. */
  name: string;
  fullName: string;
  /** A building has food inside it. A school has food near it. */
  kind: "building" | "school";
  location: Location;
}>;

export const landmarksPerPage = 5;
/** About a 5 minute walk. */
const nearbyMeters = 400;

/** What to eat at a landmark, open places first. */
export function restaurantsAt(
  landmark: Landmark,
  restaurants: readonly Restaurant[],
): readonly Restaurant[] {
  const matches = restaurants.filter((restaurant) =>
    landmark.kind === "building"
      ? restaurant.landmarkId === landmark.id
      : metersBetween(restaurant.location, landmark.location) <= nearbyMeters,
  );
  return sortRestaurants(matches, undefined);
}

export function landmarksWithFood(
  landmarks: readonly Landmark[],
  restaurants: readonly Restaurant[],
): readonly Landmark[] {
  return landmarks.filter((landmark) => restaurantsAt(landmark, restaurants).length > 0);
}

/** The landmark named in the web address, or the first one when that name does not match any. */
export function pickLandmark(landmarks: readonly Landmark[], id: string | null): Landmark | undefined {
  return landmarks.find((landmark) => landmark.id === id) ?? landmarks[0];
}

/** Where a place is in words: "Inside SM Green" or "Near DLSU". */
export function describePlace(
  { landmarkId, location }: Restaurant,
  landmarks: readonly Landmark[],
): string | undefined {
  const building = landmarks.find(({ id }) => id === landmarkId);
  if (building) return `Inside ${building.name}`;
  const [closest] = [...landmarks].sort(
    (a, b) => metersBetween(location, a.location) - metersBetween(location, b.location),
  );
  return closest && `Near ${closest.name}`;
}

export function pagesOf(landmarkCount: number): number {
  return Math.ceil(landmarkCount / landmarksPerPage);
}

/** The page a landmark is on. Both count from 0. */
export function pageIndexOf(landmarkIndex: number): number {
  return Math.floor(landmarkIndex / landmarksPerPage);
}

/** Treats the ground as flat, which is accurate enough within a city. */
function metersBetween(a: Location, b: Location): number {
  const metersPerDegree = 111_195;
  const north = (a.latitude - b.latitude) * metersPerDegree;
  const east = (a.longitude - b.longitude) * metersPerDegree * Math.cos((a.latitude * Math.PI) / 180);
  return Math.hypot(north, east);
}
