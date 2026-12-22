import { lazy, Suspense, useId, useRef, useSyncExternalStore } from "react";
import { LuArrowUpDown } from "react-icons/lu";
import FeedSectionRow from "../components/FeedSectionRow";
import FeedSummaryLine from "../components/FeedSummaryLine";
import MapUnavailable from "../components/MapUnavailable";
import QuickPicksBar from "../components/QuickPicksBar";
import RestaurantFilters from "../components/RestaurantFilters";
import RestaurantGrid from "../components/RestaurantGrid";
import SelectMenu from "../components/SelectMenu";
import { buildFeedSections, pickSection } from "../domain/feed-sections.domain";
import { addressForView, addressWithFilter, parseFeedView } from "../domain/feed-view.domain";
import { filterRestaurants, hasActiveFilters, listCuisines, parseFilters } from "../domain/restaurant-filters.domain";
import { parseSort, sortOptions, sortRestaurants } from "../domain/restaurant-sort.domain";
import { summarizeFeed, type Restaurant } from "../domain/restaurant.domain";
import { useFilterParams } from "../hooks/use-filter-params";
import { useRowScroll } from "../hooks/use-row-scroll";

// The map library is large, so it downloads only when someone opens the map.
const RestaurantMap = lazy(() =>
  import("../components/RestaurantMap").catch(() => ({ default: MapUnavailable })),
);

type Props = { restaurants: readonly Restaurant[] };

export default function RestaurantFeed({ restaurants }: Props) {
  const filtersRef = useRef<HTMLDivElement>(null);
  const cuisines = listCuisines(restaurants);
  const { params, changeParam, clearFilters } = useFilterParams();
  const filters = parseFilters(params, cuisines);

  const matches = filterRestaurants(restaurants, filters);
  const summary = summarizeFeed(matches);
  const isFiltered = hasActiveFilters(filters);
  const view = parseFeedView(params);
  const sort = parseSort(params);
  const sections = buildFeedSections(restaurants);
  // Quick picks help with browsing. Someone who filters already knows what they want.
  const chosenSection =
    view === "list" && !isFiltered ? pickSection(sections, params.get("pick")) : undefined;
  const panelId = useId();
  const scroll = useRowScroll(chosenSection?.id);
  const isBrowser = useIsBrowser();

  function handleClear() {
    clearFilters();
    // The clear button disappears, so move focus somewhere useful.
    filtersRef.current?.focus();
  }

  return (
    <>
      {/* Filters come first, so they stay put when the quick picks make way for Clear filters.
          The row starts 8px early (6px on phones) to line the first icon up with the title. */}
      <div className="mt-4 -ml-1.5 flex flex-wrap items-center gap-x-1 sm:-ml-2 md:mt-5 lg:gap-x-3">
        <RestaurantFilters
          filters={filters}
          cuisines={cuisines}
          groupRef={filtersRef}
          onChange={changeParam}
        />
        {(chosenSection || isFiltered) && (
          <span aria-hidden="true" className="hidden h-5 w-px bg-ink/20 min-[50rem]:block" />
        )}
        {chosenSection && (
          <QuickPicksBar
            sections={sections}
            chosen={chosenSection}
            panelId={panelId}
            seeAllAddress={chosenSection.filter && addressWithFilter(chosenSection.filter, params)}
            scroll={scroll}
            onChoose={(id) => changeParam("pick", id)}
          />
        )}
        {isFiltered && (
          <button
            type="button"
            onClick={handleClear}
            className="h-11 cursor-pointer rounded-md px-1.5 text-sm font-medium text-primary underline underline-offset-4 active:opacity-70 sm:px-2 md:h-9"
          >
            Clear filters
          </button>
        )}
      </div>
      {/* Screen readers announce the new count when the filters change. */}
      <div role="status" className="relative">
        {summary ? (
          <FeedSummaryLine summary={summary} />
        ) : (
          <p className="mt-3 text-[0.9375rem] text-ink-soft">
            {isFiltered ? "No places match your search." : "No places yet."}
          </p>
        )}
      </div>
      {view === "map" ? (
        // Fills the screen below the filters.
        <div className="mt-4 h-[calc(100svh-15.75rem)] min-h-80 md:h-[calc(100svh-16.5rem)]">
          <Suspense fallback={<MapLoading />}>
            {isBrowser ? (
              <RestaurantMap restaurants={matches} listAddress={addressForView("list", params)} />
            ) : (
              <MapLoading />
            )}
          </Suspense>
        </div>
      ) : (
        <div className={isFiltered ? "mt-2" : "mt-2 space-y-6 md:mt-3"}>
          {chosenSection && <FeedSectionRow section={chosenSection} panelId={panelId} scroll={scroll} />}
          {summary && (
            <section aria-labelledby="all-places">
              <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4">
                <h2 id="all-places" className="text-lg font-bold tracking-tight">
                  {isFiltered ? "Matching places" : "All places"}
                </h2>
                <div className="-mr-1.5 sm:-mr-2">
                  <SelectMenu
                    label="Sort by"
                    name="sort"
                    Icon={LuArrowUpDown}
                    value={sort}
                    options={sortOptions}
                    onChange={(value) => changeParam("sort", value)}
                  />
                </div>
              </div>
              <div className="mt-1">
                <RestaurantGrid restaurants={sortRestaurants(matches, sort)} />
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
