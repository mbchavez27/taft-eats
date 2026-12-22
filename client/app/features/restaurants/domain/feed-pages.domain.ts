import type { FilterParam } from "./restaurant-filters.domain";

/** Everything the feed keeps in the web address, apart from the view. */
export type FeedParam = FilterParam | "sort" | "landmark" | "page";

export type FeedPage<T> = Readonly<{
  items: readonly T[];
  /** Counts from 1, like in the web address. */
  page: number;
  pageCount: number;
}>;

const placesPerPage = 15;

/** The page named in the web address, or the closest one that exists. */
export function pageOfPlaces<T>(places: readonly T[], params: URLSearchParams): FeedPage<T> {
  const pageCount = Math.max(1, Math.ceil(places.length / placesPerPage));
  const asked = Math.floor(Number(params.get("page"))) || 1;
  const page = Math.min(Math.max(asked, 1), pageCount);
  return { items: places.slice((page - 1) * placesPerPage, page * placesPerPage), page, pageCount };
}

/** Changes one thing in the web address. An empty value removes it. */
export function withParam(params: URLSearchParams, param: FeedParam, value: string): URLSearchParams {
  const next = new URLSearchParams(params);
  // Another search, filter or order makes another list, so start it from the first page.
  if (param !== "page" && param !== "landmark") next.delete("page");
  if (value === "") next.delete(param);
  else next.set(param, value);
  return next;
}
