import "maplibre-gl/dist/maplibre-gl.css";
import { Map, Marker, NavigationControl, type MapRef } from "@vis.gl/react-maplibre";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { useEffect, useRef, useState } from "react";
import { LuX } from "react-icons/lu";
import { areaCovering } from "../domain/map-area.domain";
import { formatPeso, type Restaurant } from "../domain/restaurant.domain";
import MapUnavailable from "./MapUnavailable";
import { mapStyle, warmMapStyle } from "./map-style";
import RestaurantDetails from "./RestaurantDetails";

/** De La Salle University, for when there is no place to show. */
const defaultView = { latitude: 14.5648, longitude: 120.9932, zoom: 15 };

/** The place whose card is open, and the pin or row that opened it. */
export type MapSelection = Readonly<{ restaurant: Restaurant; opener: HTMLElement }>;

type Props = {
  restaurants: readonly Restaurant[];
  listAddress: string;
  selection?: MapSelection;
  onSelect: (selection: MapSelection | undefined) => void;
  /** Once pins can be opened. */
  onReady: () => void;
};

export default function RestaurantMap({ restaurants, listAddress, selection, onSelect, onReady }: Props) {
  const [hasFailed, setHasFailed] = useState(false);
  const map = useRef<MapRef>(null);
  const hasStyle = useRef(false);
  const selectedId = selection?.restaurant.id;
  const selected = restaurants.find((restaurant) => restaurant.id === selectedId);

  useEffect(() => {
    if (!selection) return;
    const { location } = selection.restaurant;
    // Move the pin into the upper part of the map, so the card never covers it.
    const height = map.current?.getContainer().clientHeight ?? 0;
    map.current?.easeTo({
      center: [location.longitude, location.latitude],
      offset: [0, -height / 3],
      duration: 300,
    });
  }, [selection]);

  function closeCard() {
    onSelect(undefined);
    // The close button disappears, so return focus to the pin or row that opened the card.
    selection?.opener.focus();
  }

  if (hasFailed) return <MapUnavailable listAddress={listAddress} />;

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- Escape works from any pin or button inside.
    <div
      onKeyDown={(event) => {
        if (event.key === "Escape" && selected) closeCard();
      }}
      className={`relative isolate h-full overflow-hidden rounded-md ${warmMapStyle}`}
    >
      <Map
        ref={map}
        initialViewState={startingView(restaurants)}
        mapStyle={mapStyle}
        workerUrl={workerUrl}
        attributionControl={{ compact: false }}
        dragRotate={false}
        maxPitch={0}
        onStyleData={() => {
          hasStyle.current = true;
          onReady();
        }}
        onLoad={(event) => event.target.touchZoomRotate.disableRotation()}
        onError={() => {
          // Once the map is up, a missing piece is not worth taking it away.
          if (!hasStyle.current) setHasFailed(true);
        }}
      >
        <NavigationControl position="top-right" showCompass={false} />
        {restaurants.map((restaurant) => (
          <Marker
            key={restaurant.id}
            latitude={restaurant.location.latitude}
            longitude={restaurant.location.longitude}
            style={{ zIndex: restaurant.id === selectedId ? 1 : 0 }}
          >
            <PricePin
              restaurant={restaurant}
              isSelected={restaurant.id === selectedId}
              onSelect={(opener) => onSelect({ restaurant, opener })}
            />
          </Marker>
        ))}
      </Map>
      <div aria-live="polite" className="absolute inset-x-3 bottom-11 z-10 md:right-auto md:w-88">
        {selected && (
          <div className="@container flex items-start gap-3 rounded-md border border-line bg-surface pl-3">
            <RestaurantDetails restaurant={selected} />
            <button
              type="button"
              aria-label="Close"
              onClick={closeCard}
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-soft hover:text-ink active:opacity-70"
            >
              <LuX aria-hidden="true" className="size-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function startingView(restaurants: readonly Restaurant[]) {
  const area = areaCovering(restaurants.map((restaurant) => restaurant.location));
  if (!area) return defaultView;
  const { southWest, northEast } = area;
  return {
    bounds: [southWest.longitude, southWest.latitude, northEast.longitude, northEast.latitude] as [
      number,
      number,
      number,
      number,
    ],
    fitBoundsOptions: { padding: 56, maxZoom: 16 },
  };
}

type PricePinProps = {
  restaurant: Restaurant;
  isSelected: boolean;
  onSelect: (pin: HTMLButtonElement) => void;
};

function PricePin({ restaurant: { name, price, isOpen }, isSelected, onSelect }: PricePinProps) {
  const lowestPrice = formatPeso(price.min);
  const color = isSelected ? "bg-ink scale-110" : isOpen ? "bg-primary" : "bg-ink-soft";

  return (
    // Padded to 44px for easy tapping. The label drawn inside is smaller.
    <button
      type="button"
      aria-label={`${name}, from ${lowestPrice}${isOpen ? "" : ", closed"}`}
      aria-expanded={isSelected}
      onClick={(event) => onSelect(event.currentTarget)}
      className="flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-md active:opacity-70"
    >
      <span
        className={`rounded-md border border-surface font-sans px-2 py-0.5 text-[0.8125rem] font-semibold text-surface tabular-nums ${color}`}
      >
        {lowestPrice}
      </span>
    </button>
  );
}
