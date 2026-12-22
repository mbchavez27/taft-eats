import type { Restaurant } from "./restaurant.domain";

export type RestaurantFilters = Readonly<{
  search: string;
  maxPrice?: number;
  maxWalkMinutes?: number;
  cuisine?: string;
}>;

/** Names used in the web address. */
export type FilterParam = "search" | "budget" | "walk" | "cuisine";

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
  };
}

/** Clears the search and filters, and goes back to the first page. The map, the sort and the chosen landmark are not filters, so they stay. */
export function withoutFilters(params: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams(params);
  const filterParams: readonly FilterParam[] = ["search", "budget", "walk", "cuisine"];
  for (const param of [...filterParams, "page"]) next.delete(param);
  return next;
}

export function hasActiveFilters(filters: RestaurantFilters): boolean {
  return (
    normalize(filters.search) !== "" ||
    filters.maxPrice !== undefined ||
    filters.maxWalkMinutes !== undefined ||
    filters.cuisine !== undefined
  );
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
      (filters.cuisine === undefined || restaurant.cuisine === filters.cuisine),
  );
}

export function listCuisines(restaurants: readonly Restaurant[]): readonly string[] {
  return [...new Set(restaurants.map((restaurant) => restaurant.cuisine))].sort();
}

function matchesSearch({ name, cuisine }: Restaurant, search: string): boolean {
  const text = normalize(search);
  return normalize(name).includes(text) || normalize(cuisine).includes(text);
}

function normalize(text: string): string {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}
