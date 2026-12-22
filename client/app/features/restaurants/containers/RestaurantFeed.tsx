import { useRef } from "react";
import FeedSummaryLine from "../components/FeedSummaryLine";
import RestaurantFilters from "../components/RestaurantFilters";
import RestaurantList from "../components/RestaurantList";
import { filterRestaurants, hasActiveFilters, listCuisines, parseFilters } from "../domain/restaurant-filters.domain";
import { summarizeFeed, type Restaurant } from "../domain/restaurant.domain";
import { useFilterParams } from "../hooks/use-filter-params";

type Props = { restaurants: readonly Restaurant[] };

export default function RestaurantFeed({ restaurants }: Props) {
  const filtersRef = useRef<HTMLDivElement>(null);
  const cuisines = listCuisines(restaurants);
  const { params, changeFilter, clearFilters } = useFilterParams();
  const filters = parseFilters(params, cuisines);

  const matches = filterRestaurants(restaurants, filters);
  const summary = summarizeFeed(matches);
  const isFiltered = hasActiveFilters(filters);

  function handleClear() {
    clearFilters();
    // The clear button disappears, so move focus somewhere useful.
    filtersRef.current?.focus();
  }

  return (
    <>
      {/* Screen readers announce the new count when the filters change. */}
      <div role="status">
        {summary ? (
          <FeedSummaryLine summary={summary} />
        ) : (
          <p className="mt-1 text-[0.8125rem] text-ink-soft">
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
      {(summary || !isFiltered) && (
        <div className={isFiltered ? "mt-1" : "mt-4"}>
          <RestaurantList restaurants={matches} />
        </div>
      )}
    </>
  );
}
