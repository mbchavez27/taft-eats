import { parseFeedView } from "./feed-view.domain";
import { isAtLandmark, pickLandmark, type Landmark } from "./landmark.domain";
import type { MenuItem, Restaurant } from "./restaurant.domain";

export type RestaurantFilters = Readonly<{
  search: string;
  maxPrice?: number;
  maxWalkMinutes?: number;
  cuisine?: string;
  isOpenOnly?: boolean;
  landmark?: Landmark;
  minRating?: number;
  /** A place must have all of them. */
  tags?: readonly string[];
}>;

/** What people can pick from. Anything else in the web address is ignored. */
export type OfferedFilters = Readonly<{
  cuisines: readonly string[];
  landmarks: readonly Landmark[];
  tags: readonly string[];
}>;

/** Names used in the web address. */
export type FilterParam = "search" | "budget" | "walk" | "cuisine" | "open" | "landmark" | "rating" | "tags";

export const budgetOptions: readonly number[] = [100, 150, 200];
export const walkMinuteOptions: readonly number[] = [3, 5];
export const ratingOptions: readonly number[] = [4, 4.5];

export function parseFilters(
  params: URLSearchParams,
  { cuisines, landmarks, tags }: OfferedFilters,
): RestaurantFilters {
  const offeredNumber = (param: FilterParam, options: readonly number[]) =>
    options.find((option) => String(option) === params.get(param));

  return {
    search: params.get("search") ?? "",
    maxPrice: offeredNumber("budget", budgetOptions),
    maxWalkMinutes: offeredNumber("walk", walkMinuteOptions),
    cuisine: cuisines.find((cuisine) => cuisine === params.get("cuisine")),
    isOpenOnly: false,
    // Only the map has controls for these. The list must never hide places without saying why.
    ...(parseFeedView(params) === "map" && {
      isOpenOnly: params.get("open") === "1",
      landmark: pickLandmark(landmarks, params.get("landmark")),
      minRating: offeredNumber("rating", ratingOptions),
      tags: pickTags(tags, params.get("tags")),
    }),
  };
}

const tagSeparator = ",";

/** Tags the way they go in the web address. */
export function joinTags(tags: readonly string[]): string {
  return tags.join(tagSeparator);
}

function pickTags(offered: readonly string[], text: string | null): readonly string[] | undefined {
  const asked = text?.split(tagSeparator) ?? [];
  const picked = offered.filter((tag) => asked.includes(tag));
  return picked.length > 0 ? picked : undefined;
}

/**
 * Clears the search and filters, and goes back to the first page. The map and the sort are not filters,
 * so they stay. A landmark only is one on the map. In the list it hides nothing.
 */
export function withoutFilters(params: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams(params);
  const filterParams: readonly FilterParam[] = ["search", "budget", "walk", "cuisine", "open", "rating", "tags"];
  for (const param of [...filterParams, "page"]) next.delete(param);
  if (parseFeedView(params) === "map") next.delete("landmark");
  return next;
}

export function hasActiveFilters(filters: RestaurantFilters): boolean {
  return normalize(filters.search) !== "" || countActiveFilters(filters) > 0;
}

/** Leaves out the search, which shows in its own box. */
export function countActiveFilters(filters: RestaurantFilters): number {
  const { maxPrice, maxWalkMinutes, cuisine, isOpenOnly, landmark, minRating, tags } = filters;
  return [maxPrice, maxWalkMinutes, cuisine, isOpenOnly || undefined, landmark, minRating, tags].filter((filter) => filter !== undefined).length;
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
      (!filters.landmark || isAtLandmark(filters.landmark, restaurant)) &&
      (restaurant.rating?.average ?? 0) >= (filters.minRating ?? 0) &&
      (filters.tags ?? []).every((tag) => restaurant.tags.includes(tag)) &&
      (filters.cuisine === undefined || restaurant.cuisine === filters.cuisine),
  );
}

export function listCuisines(restaurants: readonly Restaurant[]): readonly string[] {
  return [...new Set(restaurants.map((restaurant) => restaurant.cuisine))].sort();
}

/** What most places serve comes first, for lists that only show the start. */
export function listCommonCuisines(restaurants: readonly Restaurant[]): readonly string[] {
  return mostCommonFirst(restaurants.map(({ cuisine }) => cuisine));
}

export function listCommonTags(restaurants: readonly Restaurant[]): readonly string[] {
  return mostCommonFirst(restaurants.flatMap(({ tags }) => tags));
}

/** Each word once. Equally common ones go by name. */
function mostCommonFirst(words: readonly string[]): readonly string[] {
  const countOf = (word: string) => words.filter((other) => other === word).length;
  return [...new Set(words)].sort().sort((a, b) => countOf(b) - countOf(a));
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
