import type { Restaurant } from "./restaurant.domain";
import type { Review } from "./review.domain";

/** "Ana R." becomes "ana-r". Reviews only know names for now. Switch to user ids with the backend, because people can share a name. */
export function studentIdOf(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

export function addressOfStudent(name: string): string {
  return `/students/${encodeURIComponent(studentIdOf(name))}`;
}

export function firstNameOf(name: string): string {
  return name.split(" ")[0] ?? name;
}

export type Student = Readonly<{
  name: string;
  /** Newest first, one per place. */
  reviews: readonly Review[];
}>;

/** Someone who wrote at least one review. */
export function findStudent(id: string, reviews: readonly Review[]): Student | undefined {
  const name = reviews.find(({ author }) => studentIdOf(author) === id)?.author;
  if (name === undefined) return undefined;

  const newestFirst = reviews.filter(({ author }) => author === name).sort((a, b) => b.date.localeCompare(a.date));
  const places = new Set<string>();
  const onePerPlace = newestFirst.filter(({ restaurantId }) => !places.has(restaurantId) && places.add(restaurantId));
  return { name, reviews: onePerPlace };
}

/** The kind of food they reviewed most. */
export function favoriteFood(reviews: readonly Review[], restaurants: readonly Pick<Restaurant, "id" | "cuisine">[]): string | undefined {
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
