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
  /** Newest first, one per place. */
  reviews: readonly Review[];
}>;

/** Someone who wrote at least one review. */
export function findStudent(id: string, reviews: readonly Review[]): Student | undefined {
  const newestFirst = reviews.filter(({ authorId }) => authorId === id).sort((a, b) => b.date.localeCompare(a.date));
  const name = newestFirst[0]?.author;
  if (name === undefined) return undefined;

  const places = new Set<string>();
  const onePerPlace = newestFirst.filter(({ restaurantId }) => !places.has(restaurantId) && places.add(restaurantId));
  return { id, name, reviews: onePerPlace };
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
