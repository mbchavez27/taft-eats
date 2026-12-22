import { lazy, Suspense, useRef, useSyncExternalStore } from "react";
import FeedSectionRow from "../components/FeedSectionRow";
import FeedSummaryLine from "../components/FeedSummaryLine";
import MapUnavailable from "../components/MapUnavailable";
import RestaurantFilters from "../components/RestaurantFilters";
import RestaurantGrid from "../components/RestaurantGrid";
import { buildFeedSections, openFirst } from "../domain/feed-sections.domain";
import { addressForView, parseFeedView } from "../domain/feed-view.domain";
import { filterRestaurants, hasActiveFilters, listCuisines, parseFilters } from "../domain/restaurant-filters.domain";
import { summarizeFeed, type Restaurant } from "../domain/restaurant.domain";
import { useFilterParams } from "../hooks/use-filter-params";

// The map library is large, so it downloads only when someone opens the map.
const RestaurantMap = lazy(() =>
  import("../components/RestaurantMap").catch(() => ({ default: MapUnavailable })),
);

type Props = { restaurants: readonly Restaurant[] };

export default function RestaurantFeed({ restaurants }: Props) {
  const filtersRef = useRef<HTMLDivElement>(null);
  const cuisines = listCuisines(restaurants);
  const { params, changeFilter, clearFilters } = useFilterParams();
  const filters = parseFilters(params, cuisines);

  const matches = filterRestaurants(restaurants, filters);
  const summary = summarizeFeed(matches);
  const isFiltered = hasActiveFilters(filters);
  const view = parseFeedView(params);
  const isBrowser = useIsBrowser();

  function handleClear() {
    clearFilters();
    // The clear button disappears, so move focus somewhere useful.
    filtersRef.current?.focus();
  }

  return (
    <>
      {/* Screen readers announce the new count when the filters change. */}
      <div role="status" className="mt-1">
        {summary ? (
          <FeedSummaryLine summary={summary} />
        ) : (
          <p className="text-[0.8125rem] text-ink-soft">
            {isFiltered ? "No places match your search." : "No places yet."}
          </p>
        )}
      </div>
      <div className="mt-6">
        <RestaurantFilters
          filters={filters}
          cuisines={cuisines}
          groupRef={filtersRef}
          onChange={changeFilter}
        />
        {isFiltered && (
          <button
            type="button"
            onClick={handleClear}
            className="mt-1 h-11 cursor-pointer rounded-md text-[0.8125rem] font-medium text-primary underline underline-offset-4 active:opacity-70 md:h-10"
          >
            Clear filters
          </button>
        )}
      </div>
      {view === "map" ? (
        // Fills the screen below the filters.
        <div className="mt-4 h-[calc(100svh-17.5rem)] min-h-80">
          <Suspense fallback={<MapLoading />}>
            {isBrowser ? (
              <RestaurantMap restaurants={matches} listAddress={addressForView("list", params)} />
            ) : (
              <MapLoading />
            )}
          </Suspense>
        </div>
      ) : (
        <div className={isFiltered ? "mt-3" : "mt-6 space-y-8"}>
          {/* Themes help with browsing. Someone who filters already knows what they want. */}
          {!isFiltered &&
            buildFeedSections(matches).map((section) => <FeedSectionRow key={section.title} section={section} />)}
          {summary && (
            <section aria-labelledby="all-places">
              <h2
                id="all-places"
                className={isFiltered ? "sr-only" : "flex min-h-11 items-center text-lg font-bold tracking-tight"}
              >
                {isFiltered ? "Matching places" : "All places"}
              </h2>
              <div className="mt-1">
                <RestaurantGrid restaurants={openFirst(matches)} />
              </div>
            </section>
          )}
        </div>
      )}
    </>
  );
}

function MapLoading() {
  return (
    <p className="flex h-full items-center justify-center rounded-md bg-line/60 text-[0.9375rem] text-ink-soft">
      Loading the map…
    </p>
  );
}

const subscribeToNothing = () => () => {};

/** False on the server and during the first render, because the map can only draw in a browser. */
function useIsBrowser(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}
