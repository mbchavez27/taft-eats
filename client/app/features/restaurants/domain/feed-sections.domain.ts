import { filterRestaurants, type FilterParam } from "./restaurant-filters.domain";
import { formatPeso, type Restaurant } from "./restaurant.domain";

export type FeedSection = Readonly<{
  title: string;
  restaurants: readonly Restaurant[];
  /** The filter that shows the whole section. Absent when no filter matches it. */
  filter?: Readonly<{ param: FilterParam; value: number }>;
}>;

const lowBudget = 100;
const quickWalkMinutes = 5;
const sectionSize = 8;
/** Keeps one lucky 5-star review from topping the list. */
const minReviewsToRank = 10;

/** Short lists for quick decisions. Only open places, and no empty sections. */
export function buildFeedSections(restaurants: readonly Restaurant[]): readonly FeedSection[] {
  const open = restaurants.filter(({ isOpen }) => isOpen);

  const sections: readonly FeedSection[] = [
    {
      title: `${formatPeso(lowBudget)} and under`,
      restaurants: sorted(
        filterRestaurants(open, { search: "", maxPrice: lowBudget }),
        (a, b) => a.price.min - b.price.min,
      ),
      filter: { param: "budget", value: lowBudget },
    },
    {
      title: "Quick walk",
      restaurants: sorted(
        filterRestaurants(open, { search: "", maxWalkMinutes: quickWalkMinutes }),
        (a, b) => a.walkMinutes - b.walkMinutes,
      ),
      filter: { param: "walk", value: quickWalkMinutes },
    },
    { title: "Top rated", restaurants: rankByRating(open) },
  ];

  return sections
    .filter((section) => section.restaurants.length > 0)
    .map((section) => ({ ...section, restaurants: section.restaurants.slice(0, sectionSize) }));
}

export function openFirst(restaurants: readonly Restaurant[]): readonly Restaurant[] {
  return sorted(restaurants, (a, b) => Number(b.isOpen) - Number(a.isOpen));
}

function rankByRating(restaurants: readonly Restaurant[]): readonly Restaurant[] {
  const ranked = restaurants.flatMap((restaurant) => {
    const { rating } = restaurant;
    return rating && rating.reviewCount >= minReviewsToRank ? [{ restaurant, rating }] : [];
  });

  return sorted(
    ranked,
    (a, b) => b.rating.average - a.rating.average || b.rating.reviewCount - a.rating.reviewCount,
  ).map(({ restaurant }) => restaurant);
}

/** Sorts a copy. `toSorted` does the same, but older phones do not have it. */
function sorted<T>(items: readonly T[], compare: (a: T, b: T) => number): readonly T[] {
  return [...items].sort(compare);
}
