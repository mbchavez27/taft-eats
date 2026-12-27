import { useRef, useState } from "react";
import { LuArrowUpDown, LuX } from "react-icons/lu";
import { lineButtonStyle } from "~/components/shared/button-style";
import AddRestaurant from "../components/AddRestaurant";
import FeaturedRow from "../components/FeaturedRow";
import FeedSummaryLine from "../components/FeedSummaryLine";
import LandmarkBar from "../components/LandmarkBar";
import LocationButton, { type LocationHelp } from "../components/LocationButton";
import MapView from "../components/MapView";
import PageArrows from "../components/PageArrows";
import RestaurantFilters from "../components/RestaurantFilters";
import RestaurantGrid from "../components/RestaurantGrid";
import RestaurantLink from "../components/RestaurantLink";
import SelectMenu from "../components/SelectMenu";
import { pageOfPlaces } from "../domain/feed-pages.domain";
import { addressForView, parseFeedView } from "../domain/feed-view.domain";
import {
  closestToCampus,
  isAroundTaft,
  landmarksWithFood,
  nearestTo,
  pickLandmark,
  restaurantsAt,
  titleOfLandmark,
  type Landmark,
} from "../domain/landmark.domain";
import { filterRestaurants, hasActiveFilters, listCommonCuisines, listCommonTags, listCuisines, parseFilters } from "../domain/restaurant-filters.domain";
import { parseSort, sortOptions, sortRestaurants } from "../domain/restaurant-sort.domain";
import { summarizeFeed, type Restaurant, type SavedRestaurant } from "../domain/restaurant.domain";
import { useFilterParams } from "../hooks/use-filter-params";
import { useIsSwitchingView } from "../hooks/use-is-switching-view";
import { usePageTurn } from "../hooks/use-page-turn";
import { addRestaurant } from "../hooks/use-restaurants";
import { useRowScroll } from "../hooks/use-row-scroll";
import { useVisitorLocation, type VisitorLocation } from "../hooks/use-visitor-location";

type Props = { restaurants: readonly Restaurant[]; landmarks: readonly Landmark[] };

export default function RestaurantFeed({ restaurants, landmarks }: Props) {
  const filtersRef = useRef<HTMLDivElement>(null);
  const placesTitleRef = useRef<HTMLHeadingElement>(null);
  const [added, setAdded] = useState<SavedRestaurant>();
  const cuisines = listCuisines(restaurants);
  const { params, changeParam, clearFilters } = useFilterParams();
  const shownLandmarks = landmarksWithFood(landmarks, restaurants);
  const offered = { cuisines, landmarks: shownLandmarks, tags: listCommonTags(restaurants) };
  const filters = parseFilters(params, offered);

  const matches = filterRestaurants(restaurants, filters);
  const summary = summarizeFeed(matches);
  const isFiltered = hasActiveFilters(filters);
  const view = parseFeedView(params);
  const sort = parseSort(params);
  const { items: places, page, pageCount } = pageOfPlaces(sortRestaurants(matches, sort), params);
  const turn = usePageTurn(page);
  const isSwitchingView = useIsSwitchingView();
  // Landmarks help with browsing. Someone who filters already knows what they want.
  const isBrowsing = view === "list" && !isFiltered && shownLandmarks.length > 0;
  const landmark = pickLandmark(shownLandmarks, params.get("landmark"));
  const { visitor, ask } = useVisitorLocation();
  const featured = pickFeatured(restaurants, landmarks, landmark, visitor);
  const scroll = useRowScroll(isBrowsing ? featured.title : undefined);

  function handleAdd(addedBy: string, restaurant: SavedRestaurant) {
    addRestaurant(addedBy, restaurant);
    setAdded(restaurant);
  }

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

  if (view === "map") {
    return (
      <div className={isSwitchingView ? "[view-transition-name:map-view]" : undefined}>
        <MapView
          restaurants={matches}
          allRestaurants={restaurants}
          listAddress={addressForView("list", params)}
          filters={filters}
          offered={{ ...offered, cuisines: listCommonCuisines(restaurants) }}
          onChange={changeParam}
          onClear={clearFilters}
        />
      </div>
    );
  }

  return (
    <div className={isSwitchingView ? "[view-transition-name:list-view]" : undefined}>
      {/* Filters come first, so they stay put when the landmarks make way for Clear filters.
          The row starts 8px early (6px below `lg`) to line the first icon up with the title. */}
      <div className="mt-4 -ml-1.5 flex flex-wrap items-end gap-x-1 md:mt-6 md:gap-y-1 lg:-ml-2 lg:gap-x-4">
        <RestaurantFilters
          filters={filters}
          cuisines={cuisines}
          groupRef={filtersRef}
          onChange={changeParam}
        />
        {(isBrowsing || isFiltered) && (
          <span
            aria-hidden="true"
            className={`mb-2 hidden h-5 w-px bg-ink/20 ${isBrowsing ? "xl:block" : "md:block"}`}
          />
        )}
        {isBrowsing && (
          <LandmarkBar
            landmarks={shownLandmarks}
            chosen={landmark}
            onChoose={(id) => changeParam("landmark", id)}
          />
        )}
        {isFiltered && (
          <button
            type="button"
            onClick={handleClear}
            className={`ml-1.5 lg:ml-0 ${lineButtonStyle}`}
          >
            <LuX aria-hidden="true" className="size-4 shrink-0" />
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
      <div className={isFiltered ? "mt-6" : "mt-4 space-y-10 md:mt-6 md:space-y-12"}>
        {isBrowsing && (
          <FeaturedRow
            title={featured.title}
            restaurants={featured.places}
            scroll={scroll}
            action={featured.help && <LocationButton help={featured.help} onAsk={ask} />}
          />
        )}
        {/* Also without any matches, because that is when someone misses a place. */}
        <section aria-labelledby={summary && "all-places"}>
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4">
            {summary && (
              <h2 ref={placesTitleRef} id="all-places" tabIndex={-1} className="scroll-mt-20 rounded-md text-xl md:text-2xl font-bold tracking-tight">
                {isFiltered ? "Matching places" : "All places"}
              </h2>
            )}
            {/* Phones have no room beside the title, so there these get their own line. */}
            <div className="-mr-1.5 flex basis-full flex-wrap items-center justify-between gap-x-5 sm:basis-auto lg:-mr-2">
              <AddRestaurant restaurants={restaurants} landmarks={landmarks} onAdd={handleAdd} />
              {summary && (
                <SelectMenu
                  label="Sort by"
                  name="sort"
                  Icon={LuArrowUpDown}
                  value={sort}
                  options={sortOptions}
                  onChange={(value) => changeParam("sort", value)}
                />
              )}
            </div>
          </div>
          {/* Always there, so screen readers notice when it gets words. The new card can be on another page, so it has a link. */}
          <p role="status" className="font-medium text-primary not-empty:mt-2">
            {added && (
              <>
                Added {added.name}.{" "}
                <RestaurantLink restaurantId={added.id} className="rounded-md underline underline-offset-4 outline-primary hover:text-ink">
                  See <span className="sr-only">{added.name}</span>
                  <span aria-hidden="true">it</span>
                </RestaurantLink>
              </>
            )}
          </p>
          {summary && (
            <div className="mt-2 md:mt-3">
              {/* A new grid for every page, so the animation plays each time. */}
              <RestaurantGrid key={page} restaurants={places} search={filters.search} turn={turn} />
            </div>
          )}
          {pageCount > 1 && (
            <div className="mt-6 flex justify-center">
              <PageArrows of="page of places" page={page} pageCount={pageCount} onChange={handlePageChange} />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

type Featured = Readonly<{ title: string; places: readonly Restaurant[]; help?: LocationHelp }>;

/** The row above All places: the chosen landmark, or else what is nearest to the visitor or to campus. */
function pickFeatured(
  restaurants: readonly Restaurant[],
  landmarks: readonly Landmark[],
  landmark: Landmark | undefined,
  visitor: VisitorLocation,
): Featured {
  if (landmark) return { title: titleOfLandmark(landmark), places: restaurantsAt(landmark, restaurants) };
  if (visitor.status === "found" && isAroundTaft(visitor.location, landmarks)) {
    return { title: "Nearest to you", places: nearestTo(visitor.location, restaurants) };
  }
  const help = ({ off: "ask", asking: "asking", failed: "failed", found: "far" } as const)[visitor.status];
  return { title: "Closest to campus", places: closestToCampus(restaurants), help };
}
