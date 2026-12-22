import { useRef } from "react";
import FeedSummaryLine from "../components/FeedSummaryLine";
import RestaurantFilters from "../components/RestaurantFilters";
import RestaurantList from "../components/RestaurantList";
import { filterRestaurants, hasActiveFilters, listCuisines } from "../domain/restaurant-filters.domain";
import { summarizeFeed, type Restaurant } from "../domain/restaurant.domain";
import { useRestaurantFilters } from "../hooks/use-restaurant-filters";

type Props = { restaurants: readonly Restaurant[] };

export default function RestaurantFeed({ restaurants }: Props) {
  const searchRef = useRef<HTMLInputElement>(null);
  const cuisines = listCuisines(restaurants);
  const { filters, changeFilter, clearFilters } = useRestaurantFilters(cuisines);

  const matches = filterRestaurants(restaurants, filters);
  const summary = summarizeFeed(matches);
  const isFiltered = hasActiveFilters(filters);

  function handleClear() {
    clearFilters();
    // The clear button disappears, so move focus somewhere useful.
    if (searchRef.current) {
      searchRef.current.value = "";
      searchRef.current.focus();
    }
  }

  return (
    <>
      {/* Screen readers announce the new count when the filters change. */}
      <div role="status">
        {summary ? (
          <FeedSummaryLine summary={summary} />
        ) : (
          <p className="mt-1 text-sm text-zinc-600">
            {isFiltered ? "No places match your search." : "No places yet."}
          </p>
        )}
      </div>
      <div className="mt-6">
        <RestaurantFilters
          filters={filters}
          cuisines={cuisines}
          searchRef={searchRef}
          onChange={changeFilter}
        />
        {isFiltered && (
          <button
            type="button"
            onClick={handleClear}
            className="mt-1 h-11 cursor-pointer rounded-md text-sm font-medium text-primary underline underline-offset-4"
          >
            Clear filters
          </button>
        )}
      </div>
      {(summary || !isFiltered) && (
        <div className={isFiltered ? "mt-1" : "mt-6"}>
          <RestaurantList restaurants={matches} />
        </div>
      )}
    </>
  );
}
