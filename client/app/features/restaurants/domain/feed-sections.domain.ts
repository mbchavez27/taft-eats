import { filterRestaurants, type FilterParam } from "./restaurant-filters.domain";
import { byPrice, byRating, byWalk, canRank, sorted } from "./restaurant-sort.domain";
import { formatPeso, type Restaurant } from "./restaurant.domain";

export type FeedSection = Readonly<{
  /** Used in the web address to remember the chosen section. */
  id: "budget" | "walk" | "rating";
  title: string;
  restaurants: readonly Restaurant[];
  /** The filter that shows the whole section. Absent when no filter matches it. */
  filter?: Readonly<{ param: FilterParam; value: number }>;
}>;

const lowBudget = 100;
const quickWalkMinutes = 5;
const sectionSize = 8;

/** Short lists for quick decisions. Only open places, and no empty sections. */
export function buildFeedSections(restaurants: readonly Restaurant[]): readonly FeedSection[] {
  const open = restaurants.filter(({ isOpen }) => isOpen);

  const sections: readonly FeedSection[] = [
    {
      id: "budget",
      title: `${formatPeso(lowBudget)} and under`,
      restaurants: sorted(filterRestaurants(open, { search: "", maxPrice: lowBudget }), byPrice),
      filter: { param: "budget", value: lowBudget },
    },
    {
      id: "walk",
      title: "Quick walk",
      restaurants: sorted(filterRestaurants(open, { search: "", maxWalkMinutes: quickWalkMinutes }), byWalk),
      filter: { param: "walk", value: quickWalkMinutes },
    },
    { id: "rating", title: "Top rated", restaurants: sorted(open.filter(canRank), byRating) },
  ];

  return sections
    .filter((section) => section.restaurants.length > 0)
    .map((section) => ({ ...section, restaurants: section.restaurants.slice(0, sectionSize) }));
}

/** The section named in the web address, or the first one when that name does not match any. */
export function pickSection(sections: readonly FeedSection[], id: string | null): FeedSection | undefined {
  return sections.find((section) => section.id === id) ?? sections[0];
}
