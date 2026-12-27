import { metersBetween, walkingMinutes } from "./distance.domain";
import { areaCovering, type MapArea } from "./map-area.domain";
import { sortRestaurants } from "./restaurant-sort.domain";
import type { Location, Restaurant } from "./restaurant.domain";

export type Landmark = Readonly<{
  id: string;
  /** Short, so five fit on one line. Must be part of `fullName`. */
  name: string;
  fullName: string;
  /** A building has food inside it. A school has food near it. */
  kind: "building" | "school";
  /** Where the walk of every restaurant is measured from. */
  isCampus?: boolean;
  location: Location;
}>;

const landmarksPerPage = 5;
/** About a 5 minute walk. */
const nearbyMeters = 400;
/** Farther than this, "nearest to you" would not help anyone choose. */
const aroundTaftMeters = 3000;
/** The rest are in All places. */
const maxFeatured = 10;
const maxWalks = 3;
/** Farther than this isn't close by with a short break. */
const closeByMinutes = 10;
const maxCloseBy = 3;

/** Inside a building, or near a school. */
export function isAtLandmark(landmark: Landmark, { landmarkId, location }: Pick<Restaurant, "landmarkId" | "location">): boolean {
  return landmark.kind === "building"
    ? landmarkId === landmark.id
    : metersBetween(location, landmark.location) <= nearbyMeters;
}

/** The part of the map that shows a landmark with all its food. */
export function areaAround(landmark: Landmark, restaurants: readonly Restaurant[]): MapArea | undefined {
  return areaCovering([landmark.location, ...restaurantsAt(landmark, restaurants).map(({ location }) => location)]);
}

/** What to eat at a landmark, open places first. */
export function restaurantsAt(
  landmark: Landmark,
  restaurants: readonly Restaurant[],
): readonly Restaurant[] {
  return sortRestaurants(
    restaurants.filter((restaurant) => isAtLandmark(landmark, restaurant)),
    undefined,
  );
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

/** Where a place is in words: "Inside SM Green Taft" or "Near DLSU, De La Salle University". */
export function describePlace(
  { landmarkId, location }: Pick<Restaurant, "landmarkId" | "location">,
  landmarks: readonly Landmark[],
): string | undefined {
  const building = landmarks.find(({ id }) => id === landmarkId);
  if (building) return `Inside ${building.fullName}`;
  const [closest] = [...landmarks].sort(
    (a, b) => metersBetween(location, a.location) - metersBetween(location, b.location),
  );
  return closest && `Near ${closest.fullName}`;
}

export function pagesOf(landmarkCount: number): number {
  return Math.ceil(landmarkCount / landmarksPerPage);
}

/** The page a landmark is on. Both count from 0. */
export function pageIndexOf(landmarkIndex: number): number {
  return Math.floor(landmarkIndex / landmarksPerPage);
}

export type LandmarkWalk = Readonly<{ landmark: Landmark; minutes: number }>;

/** How long it takes from the closest landmarks, shortest first. Leaves out the building the place is in. */
export function walksFrom(
  { landmarkId, location, walkMinutes }: Pick<Restaurant, "landmarkId" | "location" | "walkMinutes">,
  landmarks: readonly Landmark[],
): readonly LandmarkWalk[] {
  return landmarks
    .filter(({ id }) => id !== landmarkId)
    .map((landmark) => ({
      landmark,
      // The known walk, so the page never shows two different times from campus.
      minutes: landmark.isCampus ? walkMinutes : minutesBetween(location, landmark.location),
    }))
    .sort((a, b) => a.minutes - b.minutes)
    .slice(0, maxWalks);
}

export type NearbyPlace = Readonly<{ restaurant: Restaurant; minutes: number }>;

/** Other places close to this one, open ones first. */
export function placesNear({ id, location }: Pick<Restaurant, "id" | "location">, restaurants: readonly Restaurant[]): readonly NearbyPlace[] {
  const others = restaurants.filter((restaurant) => restaurant.id !== id);
  return nearestTo(location, others)
    .map((restaurant) => ({ restaurant, minutes: minutesBetween(location, restaurant.location) }))
    .filter(({ minutes }) => minutes <= closeByMinutes)
    .slice(0, maxCloseBy);
}

/** An estimate, because streets are longer than a straight line. */
export function minutesBetween(a: Location, b: Location): number {
  return walkingMinutes(metersBetween(a, b) * 1.3);
}
