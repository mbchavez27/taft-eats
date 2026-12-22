import type { FilterParam } from "./restaurant-filters.domain";

export type FeedView = "list" | "map";

export function parseFeedView(params: URLSearchParams): FeedView {
  return params.get("view") === "map" ? "map" : "list";
}

/** The home page address for a view, with the filters kept. */
export function addressForView(view: FeedView, params: URLSearchParams): string {
  const next = new URLSearchParams(params);
  if (view === "list") next.delete("view");
  else next.set("view", view);
  const query = next.toString();
  return query ? `/?${query}` : "/";
}

/** The home page address with one more filter on. */
export function addressWithFilter(
  filter: Readonly<{ param: FilterParam; value: number }>,
  params: URLSearchParams,
): string {
  const next = new URLSearchParams(params);
  next.set(filter.param, String(filter.value));
  return `/?${next}`;
}
