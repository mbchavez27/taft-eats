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
/** Farther than this, "nearest to you" would not help anyone choose. */
const aroundTaftMeters = 3000;
/** The rest are in All places. */
const maxFeatured = 10;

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

/** The landmark named in the web address, if any. */
export function pickLandmark(landmarks: readonly Landmark[], id: string | null): Landmark | undefined {
  return landmarks.find((landmark) => landmark.id === id);
}

/** What the food at a landmark is called: "Inside UMall" or "Near DLSU". */
export function titleOfLandmark({ kind, name }: Landmark): string {
  return `${kind === "building" ? "Inside" : "Near"} ${name}`;
}

export function closestToCampus(restaurants: readonly Restaurant[]): readonly Restaurant[] {
  return sortRestaurants(restaurants, "walk").slice(0, maxFeatured);
}

export function nearestTo(location: Location, restaurants: readonly Restaurant[]): readonly Restaurant[] {
  const byDistance = [...restaurants].sort(
    (a, b) => metersBetween(a.location, location) - metersBetween(b.location, location),
  );
  return sortRestaurants(byDistance, undefined).slice(0, maxFeatured);
}

export function isAroundTaft(location: Location, landmarks: readonly Landmark[]): boolean {
  return landmarks.some((landmark) => metersBetween(landmark.location, location) <= aroundTaftMeters);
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
