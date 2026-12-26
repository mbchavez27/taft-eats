import { lazy, Suspense, useRef, useState } from "react";
import { describeMatches, type Restaurant } from "../domain/restaurant.domain";
import { useIsBrowser } from "../hooks/use-is-browser";
import MapFilters, { type MapFiltersProps } from "./MapFilters";
import MapFiltersPanel from "./MapFiltersPanel";
import MapPlaceList from "./MapPlaceList";
import MapUnavailable from "./MapUnavailable";
import type { MapSelection } from "./RestaurantMap";

// The map library is large, so it downloads only when someone opens the map.
const RestaurantMap = lazy(() =>
  import("./RestaurantMap").catch(() => ({ default: MapUnavailable })),
);

type Props = Omit<MapFiltersProps, "matchCount"> & {
  restaurants: readonly Restaurant[];
  allRestaurants: readonly Restaurant[];
  listAddress: string;
};

/**
 * The map with its filters and the names of the places. On laptops both are in a sidebar. On smaller
 * screens the filters open from a button above the map, and the names are below it.
 */
export default function MapView({ restaurants, allRestaurants, listAddress, ...filtering }: Props) {
  const isBrowser = useIsBrowser();
  const mapRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<MapSelection>();
  // The list opens pins, so it waits for the map and stays away when that can't load.
  const [hasMap, setHasMap] = useState(false);
  const filterProps = { ...filtering, matchCount: restaurants.length };
  const listProps = { restaurants, search: filtering.filters.search, selectedId: selection?.restaurant.id };

  function openFromBelow(restaurant: Restaurant, opener: HTMLElement) {
    setSelection({ restaurant, opener });
    // The map is out of view up there.
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    mapRef.current?.scrollIntoView({ behavior: isCalm ? "auto" : "smooth" });
  }

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 lg:hidden">
        <MapFiltersPanel {...filterProps} />
        <p role="status" className="text-[0.9375rem] text-ink-soft">
          {describeMatches(restaurants.length)}
        </p>
      </div>
      {/* Fills the screen below the title, with room for the start of the list on small screens. */}
      <div
        ref={mapRef}
        className="mt-3 h-[calc(100svh-19rem)] min-h-104 scroll-mt-20 lg:mt-6 lg:flex lg:h-[calc(100svh-13.5rem)] lg:gap-6"
      >
        {/* The outer box keeps its round corners while the inner one scrolls. */}
        <div className="hidden w-76 shrink-0 overflow-hidden rounded-md border border-line bg-surface lg:block">
          <div className="h-full overflow-y-auto overscroll-contain p-4">
            <MapFilters {...filterProps} isCollapsible />
            {hasMap && restaurants.length > 0 && (
              <div className="mt-4 border-t border-line pt-4">
                <MapPlaceList {...listProps} onSelect={(restaurant, opener) => setSelection({ restaurant, opener })} />
              </div>
            )}
          </div>
        </div>
        <div className="h-full min-w-0 flex-1">
          <Suspense fallback={<MapLoading />}>
            {isBrowser ? (
              <RestaurantMap
                restaurants={restaurants}
                allRestaurants={allRestaurants}
                landmarks={filtering.offered.landmarks}
                landmark={filtering.filters.landmark}
                listAddress={listAddress}
                selection={selection}
                onSelect={setSelection}
                onReady={() => setHasMap(true)}
              />
            ) : (
              <MapLoading />
            )}
          </Suspense>
        </div>
      </div>
      {hasMap && restaurants.length > 0 && (
        <div className="mt-6 lg:hidden">
          <MapPlaceList {...listProps} onSelect={openFromBelow} />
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
