import type { AddedDish } from "./menu-item.domain";
import type { SavedRestaurant } from "./restaurant.domain";
import type { Review } from "./review.domain";

export function addressOfStudent(id: string): string {
  return `/students/${encodeURIComponent(id)}`;
}

export function firstNameOf(name: string): string {
  return name.split(" ")[0] ?? name;
}

export type Student = Readonly<{
  id: string;
  name: string;
  bio?: string;
  /** What their school badge says. */
  school?: string;
  /** Newest first, one per place. */
  reviews: readonly Review[];
  /** What they added to menus, newest first. */
  dishes: readonly AddedDish[];
  /** The ids of the places they added, newest first. */
  restaurants: readonly string[];
}>;

/** The places with these ids, in the same order. One that was hidden a moment ago is left out. */
export function placesOf<T extends Pick<SavedRestaurant, "id">>(ids: readonly string[], restaurants: readonly T[]): readonly T[] {
  return ids.flatMap((id) => restaurants.find((restaurant) => restaurant.id === id) ?? []);
}

/** The kind of food they reviewed most. */
export function favoriteFood(reviews: readonly Review[], restaurants: readonly Pick<SavedRestaurant, "id" | "cuisine">[]): string | undefined {
  const counts = new Map<string, number>();
  for (const { restaurantId } of reviews) {
    const cuisine = restaurants.find(({ id }) => id === restaurantId)?.cuisine;
    if (cuisine) counts.set(cuisine, (counts.get(cuisine) ?? 0) + 1);
  }
  return [...counts].sort(([, a], [, b]) => b - a)[0]?.[0];
}

// A fixed time zone, so the server and every phone show the same month.
const month = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

/** The month of their first review, such as "Nov 2026". */
export function reviewingSince(reviews: readonly Pick<Review, "date">[]): string | undefined {
  const [first] = reviews.map(({ date }) => date).sort();
  return first && month.format(new Date(first));
}
