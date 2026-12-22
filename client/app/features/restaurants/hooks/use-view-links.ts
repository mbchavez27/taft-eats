import type { IconType } from "react-icons";
import { LuMap, LuUtensils } from "react-icons/lu";
import { useLocation } from "react-router";
import { addressForView, parseFeedView, type FeedView } from "../domain/feed-view.domain";
import { useFilterParams } from "./use-filter-params";

type ViewLink = Readonly<{ view: FeedView; label: string; Icon: IconType; to: string; isCurrent: boolean }>;

const views = [
  { view: "list", label: "Restaurants", Icon: LuUtensils },
  { view: "map", label: "Map", Icon: LuMap },
] as const;

/** Links to the list and the map that keep the filters. On other pages, neither is current. */
export function useViewLinks(): readonly ViewLink[] {
  const isOnFeed = useLocation().pathname === "/";
  const { params } = useFilterParams();
  const current = isOnFeed ? parseFeedView(params) : undefined;

  return views.map((item) => ({
    ...item,
    to: addressForView(item.view, params),
    isCurrent: item.view === current,
  }));
}
