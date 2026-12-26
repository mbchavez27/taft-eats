import { parseFeedView } from "./feed-view.domain";
import type { MenuItem, Restaurant } from "./restaurant.domain";

export type RestaurantFilters = Readonly<{
  search: string;
  maxPrice?: number;
  maxWalkMinutes?: number;
  cuisine?: string;
  isOpenOnly?: boolean;
}>;

/** Names used in the web address. */
export type FilterParam = "search" | "budget" | "walk" | "cuisine" | "open";

export const budgetOptions: readonly number[] = [100, 150, 200];
export const walkMinuteOptions: readonly number[] = [3, 5];

export function parseFilters(
  params: URLSearchParams,
  cuisines: readonly string[],
): RestaurantFilters {
  const offeredNumber = (param: FilterParam, options: readonly number[]) =>
    options.find((option) => String(option) === params.get(param));

  return {
    search: params.get("search") ?? "",
    maxPrice: offeredNumber("budget", budgetOptions),
    maxWalkMinutes: offeredNumber("walk", walkMinuteOptions),
    cuisine: cuisines.find((cuisine) => cuisine === params.get("cuisine")),
    // Only the map has a control for it. The list must never hide places without saying why.
    isOpenOnly: parseFeedView(params) === "map" && params.get("open") === "1",
  };
}

/** Clears the search and filters, and goes back to the first page. The map, the sort and the chosen landmark are not filters, so they stay. */
export function withoutFilters(params: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams(params);
  const filterParams: readonly FilterParam[] = ["search", "budget", "walk", "cuisine", "open"];
  for (const param of [...filterParams, "page"]) next.delete(param);
  return next;
}

export function hasActiveFilters(filters: RestaurantFilters): boolean {
  return normalize(filters.search) !== "" || countActiveFilters(filters) > 0;
}

/** Leaves out the search, which shows in its own box. */
export function countActiveFilters({ maxPrice, maxWalkMinutes, cuisine, isOpenOnly }: RestaurantFilters): number {
  return [maxPrice, maxWalkMinutes, cuisine, isOpenOnly || undefined].filter((filter) => filter !== undefined).length;
}

export function filterRestaurants(
  restaurants: readonly Restaurant[],
  filters: RestaurantFilters,
): readonly Restaurant[] {
  return restaurants.filter(
    (restaurant) =>
      matchesSearch(restaurant, filters.search) &&
      restaurant.price.min <= (filters.maxPrice ?? Infinity) &&
      restaurant.walkMinutes <= (filters.maxWalkMinutes ?? Infinity) &&
      (!filters.isOpenOnly || restaurant.isOpen) &&
      (filters.cuisine === undefined || restaurant.cuisine === filters.cuisine),
  );
}

export function listCuisines(restaurants: readonly Restaurant[]): readonly string[] {
  return [...new Set(restaurants.map((restaurant) => restaurant.cuisine))].sort();
}

/** What most places serve comes first, for lists that only show the start. */
export function listCommonCuisines(restaurants: readonly Restaurant[]): readonly string[] {
  const countOf = (cuisine: string) => restaurants.filter((restaurant) => restaurant.cuisine === cuisine).length;
  return [...listCuisines(restaurants)].sort((a, b) => countOf(b) - countOf(a));
}

/** The dish that explains why a place was found. Absent when its own name and cuisine already do. */
export function findMatchingDish(restaurant: Restaurant, search: string): MenuItem | undefined {
  const { name, cuisine, menu = [] } = restaurant;
  if (hasEveryWord(`${name} ${cuisine}`, search)) return undefined;
  return menu
    .flatMap((group) => group.items)
    .find((dish) => hasEveryWord(`${name} ${cuisine} ${dish.name}`, search));
}

function matchesSearch(restaurant: Restaurant, search: string): boolean {
  return (
    hasEveryWord(`${restaurant.name} ${restaurant.cuisine}`, search) ||
    findMatchingDish(restaurant, search) !== undefined
  );
}

/** Parts of words count too, so "silog" finds "Tapsilog". */
function hasEveryWord(text: string, search: string): boolean {
  const normalText = normalize(text);
  return normalize(search)
    .split(" ")
    .every((word) => normalText.includes(word));
}

/** Leaves out what people skip when typing: capitals, accents, apostrophes and extra spaces. */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\p{Diacritic}'’‘]/gu, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}
