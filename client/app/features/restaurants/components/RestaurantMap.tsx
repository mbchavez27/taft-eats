import "maplibre-gl/dist/maplibre-gl.css";
import { Map, Marker, NavigationControl, type MapRef } from "@vis.gl/react-maplibre";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { useCallback, useEffect, useRef, useState } from "react";
import { areaAround, type Landmark } from "../domain/landmark.domain";
import { areaCovering, type MapArea } from "../domain/map-area.domain";
import type { Location, Restaurant } from "../domain/restaurant.domain";
import { useRoute } from "../hooks/use-route";
import { useVisitorLocationOnRequest } from "../hooks/use-visitor-location";
import LandmarkLabels, { landmarkLabelsId } from "./LandmarkLabels";
import MapUnavailable from "./MapUnavailable";
import { mapStyle, warmMapStyle } from "./map-style";
import PricePin from "./PricePin";
import RestaurantDetails from "./RestaurantDetails";
import RouteFromMe from "./RouteFromMe";
import RouteLine, { type Covered } from "./RouteLine";
import VisitorDot from "./VisitorDot";
import WhereAmIButton from "./WhereAmIButton";

/** De La Salle University, for when there is no place to show. */
const defaultView = { latitude: 14.5648, longitude: 120.9932, zoom: 15 };

/** With less space than this beside or above the card, nothing useful fits there. */
const minSpaceBeside = 160;
const minSpaceAbove = 96;
/** Close enough to read the street names. */
const visitorZoom = 16;

/** The place whose card is open, and the pin or row that opened it. */
export type MapSelection = Readonly<{ restaurant: Restaurant; opener: HTMLElement }>;

type Props = {
  restaurants: readonly Restaurant[];
  /** Also the ones the filters hide, so only the landmark decides what the map moves to. */
  allRestaurants: readonly Restaurant[];
  landmarks: readonly Landmark[];
  /** The chosen one. The map moves to it. */
  landmark?: Landmark;
  listAddress: string;
  selection?: MapSelection;
  onSelect: (selection: MapSelection | undefined) => void;
  /** Once pins can be opened. */
  onReady: () => void;
};

export default function RestaurantMap({
  restaurants,
  allRestaurants,
  landmarks,
  landmark,
  listAddress,
  selection,
  onSelect,
  onReady,
}: Props) {
  const [hasFailed, setHasFailed] = useState(false);
  const map = useRef<MapRef>(null);
  const hasStyle = useRef(false);
  const selectedId = selection?.restaurant.id;
  const selected = restaurants.find((restaurant) => restaurant.id === selectedId);

  const cardRef = useRef<HTMLDivElement>(null);
  const { visitor, ask } = useVisitorLocationOnRequest();
  const { route, findMe } = useRoute(selected?.location, true);

  // The dot stays where it was while a new location is on its way.
  const [routeStart] = route.status === "found" ? route.line : [];
  const visitorLocation = visitor.status === "found" ? visitor.location : routeStart;

  /** The part of the map under the card: its left on wide screens, its bottom on phones. */
  const getCovered = useCallback((): Covered => {
    const card = cardRef.current;
    const box = map.current?.getContainer();
    if (!card || !box || card.offsetHeight === 0) return { left: 0, bottom: 0 };
    const right = card.offsetLeft + card.offsetWidth;
    if (box.clientWidth - right >= minSpaceBeside) return { left: right, bottom: 0 };
    // With very large text the card fills the map, and squeezing the way in would show the whole country.
    return { left: 0, bottom: card.offsetTop >= minSpaceAbove ? box.clientHeight - card.offsetTop : 0 };
  }, []);

  /** Moves a spot to the middle of what the card leaves free. */
  const moveTo = useCallback(
    ({ longitude, latitude }: Location, zoom?: number) => {
      const { left, bottom } = getCovered();
      map.current?.easeTo({ center: [longitude, latitude], offset: [left / 2, -bottom / 2], duration: 300, ...(zoom && { zoom }) });
    },
    [getCovered],
  );
  const showVisitor = useCallback((location: Location) => moveTo(location, visitorZoom), [moveTo]);

  useEffect(() => {
    if (selection) moveTo(selection.restaurant.location);
  }, [selection, moveTo]);

  // The map already starts at the landmark, so it only moves once another one is chosen.
  const shownLandmark = useRef(landmark);
  useEffect(() => {
    if (shownLandmark.current === landmark) return;
    shownLandmark.current = landmark;
    const area = areaToShow(allRestaurants, landmark);
    if (area) map.current?.fitBounds(boundsOf(area), { ...fitOptions, duration: 500 });
  }, [allRestaurants, landmark]);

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
        initialViewState={startingView(areaToShow(landmark ? allRestaurants : restaurants, landmark))}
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
        <LandmarkLabels landmarks={landmarks} />
        {selected && route.status === "found" && (
          <RouteLine line={route.line} beforeId={landmarkLabelsId} getCovered={getCovered} />
        )}
        {visitorLocation && <VisitorDot location={visitorLocation} />}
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
      <WhereAmIButton visitor={visitor} landmarks={landmarks} isShort={selected !== undefined} onAsk={ask} onFound={showVisitor} />
      <div
        ref={cardRef}
        aria-live="polite"
        className="absolute inset-x-3 bottom-11 z-10 flex max-h-[calc(100%-3.5rem)] flex-col md:right-auto md:w-88 md:max-w-[calc(100%-1.5rem)]"
      >
        {selected && (
          <RestaurantDetails
            key={selected.id}
            restaurant={selected}
            isTooFarToWalk={route.status === "tooFar"}
            onClose={closeCard}
            route={<RouteFromMe route={route} destination={selected.location} onFindMe={findMe} isShort />}
          />
        )}
      </div>
    </div>
  );
}

/** Keeps pins off the edges, and some streets around a small area. */
const fitOptions = { padding: 56, maxZoom: 17 };

function areaToShow(restaurants: readonly Restaurant[], landmark: Landmark | undefined): MapArea | undefined {
  return landmark ? areaAround(landmark, restaurants) : areaCovering(restaurants.map(({ location }) => location));
}

function boundsOf({ southWest, northEast }: MapArea): [number, number, number, number] {
  return [southWest.longitude, southWest.latitude, northEast.longitude, northEast.latitude];
}

function startingView(area: MapArea | undefined) {
  return area ? { bounds: boundsOf(area), fitBoundsOptions: fitOptions } : defaultView;
}
