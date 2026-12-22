import type { Restaurant } from "./restaurant.domain";

type Compare = (a: Restaurant, b: Restaurant) => number;

/** Keeps one lucky 5-star review from topping the list. */
const minReviewsToRank = 10;

export const byPrice: Compare = (a, b) => a.price.min - b.price.min;
export const byWalk: Compare = (a, b) => a.walkMinutes - b.walkMinutes;

/** Best first, and more reviews win a tie. Places with too few reviews to rank come last. */
export const byRating: Compare = (a, b) => {
  if (!canRank(a) || !canRank(b)) return Number(canRank(b)) - Number(canRank(a));
  return b.rating.average - a.rating.average || b.rating.reviewCount - a.rating.reviewCount;
};

const comparisons = { price: byPrice, walk: byWalk, rating: byRating } as const;

export type RestaurantSort = keyof typeof comparisons;

export const sortOptions: readonly Readonly<{ value: RestaurantSort; label: string }>[] = [
  { value: "price", label: "Cheapest" },
  { value: "walk", label: "Nearest" },
  { value: "rating", label: "Top rated" },
];

export function parseSort(params: URLSearchParams): RestaurantSort | undefined {
  return sortOptions.find(({ value }) => value === params.get("sort"))?.value;
}

/** Open places always come first, because nobody can eat at a closed one. */
export function sortRestaurants(
  restaurants: readonly Restaurant[],
  sort: RestaurantSort | undefined,
): readonly Restaurant[] {
  return sorted(
    restaurants,
    (a, b) => Number(b.isOpen) - Number(a.isOpen) || (sort ? comparisons[sort](a, b) : 0),
  );
}

export function canRank(
  restaurant: Restaurant,
): restaurant is Restaurant & Required<Pick<Restaurant, "rating">> {
  return (restaurant.rating?.reviewCount ?? 0) >= minReviewsToRank;
}

/** Sorts a copy. `toSorted` does the same, but older phones do not have it. */
export function sorted<T>(items: readonly T[], compare: (a: T, b: T) => number): readonly T[] {
  return [...items].sort(compare);
}
