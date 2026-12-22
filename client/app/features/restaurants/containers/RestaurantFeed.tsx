import { lazy, Suspense, useId, useRef, useSyncExternalStore } from "react";
import { LuArrowUpDown } from "react-icons/lu";
import FeedSummaryLine from "../components/FeedSummaryLine";
import LandmarkBar from "../components/LandmarkBar";
import LandmarkRow from "../components/LandmarkRow";
import MapUnavailable from "../components/MapUnavailable";
import PageArrows from "../components/PageArrows";
import RestaurantFilters from "../components/RestaurantFilters";
import RestaurantGrid from "../components/RestaurantGrid";
import SelectMenu from "../components/SelectMenu";
import { pageOfPlaces } from "../domain/feed-pages.domain";
import { addressForView, parseFeedView } from "../domain/feed-view.domain";
import { landmarksWithFood, pickLandmark, restaurantsAt, type Landmark } from "../domain/landmark.domain";
import { filterRestaurants, hasActiveFilters, listCuisines, parseFilters } from "../domain/restaurant-filters.domain";
import { parseSort, sortOptions, sortRestaurants } from "../domain/restaurant-sort.domain";
import { summarizeFeed, type Restaurant } from "../domain/restaurant.domain";
import { useFilterParams } from "../hooks/use-filter-params";
import { useRowScroll } from "../hooks/use-row-scroll";

// The map library is large, so it downloads only when someone opens the map.
const RestaurantMap = lazy(() =>
  import("../components/RestaurantMap").catch(() => ({ default: MapUnavailable })),
);

type Props = { restaurants: readonly Restaurant[]; landmarks: readonly Landmark[] };

export default function RestaurantFeed({ restaurants, landmarks }: Props) {
  const filtersRef = useRef<HTMLDivElement>(null);
  const placesTitleRef = useRef<HTMLHeadingElement>(null);
  const cuisines = listCuisines(restaurants);
  const { params, changeParam, clearFilters } = useFilterParams();
  const filters = parseFilters(params, cuisines);

  const matches = filterRestaurants(restaurants, filters);
  const summary = summarizeFeed(matches);
  const isFiltered = hasActiveFilters(filters);
  const view = parseFeedView(params);
  const sort = parseSort(params);
  const { items: places, page, pageCount } = pageOfPlaces(sortRestaurants(matches, sort), params);
  const shownLandmarks = landmarksWithFood(landmarks, restaurants);
  // Landmarks help with browsing. Someone who filters already knows what they want.
  const landmark =
    view === "list" && !isFiltered ? pickLandmark(shownLandmarks, params.get("landmark")) : undefined;
  const panelId = useId();
  const scroll = useRowScroll(landmark?.id);
  const isBrowser = useIsBrowser();

  function handleClear() {
    clearFilters();
    // The clear button disappears, so move focus somewhere useful.
    filtersRef.current?.focus();
  }

  function handlePageChange(next: number) {
    changeParam("page", String(next));
    // The arrows are under the cards, so go back up to where the new ones start.
    placesTitleRef.current?.focus({ preventScroll: true });
    placesTitleRef.current?.scrollIntoView();
  }

  return (
    <>
      {/* Filters come first, so they stay put when the landmarks make way for Clear filters.
          The row starts 8px early (6px below `lg`) to line the first icon up with the title. */}
      <div className="mt-4 -ml-1.5 flex flex-wrap items-end gap-x-1 md:mt-6 md:gap-y-1 lg:-ml-2 lg:gap-x-4">
        <RestaurantFilters
          filters={filters}
          cuisines={cuisines}
          groupRef={filtersRef}
          onChange={changeParam}
        />
        {(landmark || isFiltered) && (
          <span
            aria-hidden="true"
            className={`mb-2 hidden h-5 w-px bg-ink/20 ${landmark ? "xl:block" : "md:block"}`}
          />
        )}
        {landmark && (
          <LandmarkBar
            landmarks={shownLandmarks}
            chosen={landmark}
            panelId={panelId}
            onChoose={(id) => changeParam("landmark", id)}
          />
        )}
        {isFiltered && (
          <button
            type="button"
            onClick={handleClear}
            className="h-11 cursor-pointer rounded-md px-1.5 text-[0.9375rem] font-medium text-primary underline underline-offset-4 active:opacity-70 lg:px-2 md:h-9"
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
        <div className="mt-4 h-[calc(100svh-17rem)] min-h-80 md:h-[calc(100svh-16.75rem)]">
          <Suspense fallback={<MapLoading />}>
            {isBrowser ? (
              <RestaurantMap restaurants={matches} listAddress={addressForView("list", params)} />
            ) : (
              <MapLoading />
            )}
          </Suspense>
        </div>
      ) : (
        <div className={isFiltered ? "mt-6" : "mt-3 space-y-10 md:mt-4 md:space-y-12"}>
          {landmark && (
            <LandmarkRow
              landmark={landmark}
              restaurants={restaurantsAt(landmark, restaurants)}
              panelId={panelId}
              scroll={scroll}
            />
          )}
          {summary && (
            <section aria-labelledby="all-places">
              <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4">
                <h2 ref={placesTitleRef} id="all-places" tabIndex={-1} className="scroll-mt-20 rounded-md text-xl md:text-2xl font-bold tracking-tight">
                  {isFiltered ? "Matching places" : "All places"}
                </h2>
                <div className="-mr-1.5 lg:-mr-2">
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
              <div className="mt-2 md:mt-3">
                <RestaurantGrid restaurants={places} />
              </div>
              {pageCount > 1 && (
                <div className="mt-6 flex justify-center">
                  <PageArrows of="page of places" page={page} pageCount={pageCount} onChange={handlePageChange} />
                </div>
              )}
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
