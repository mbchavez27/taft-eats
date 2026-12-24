import "maplibre-gl/dist/maplibre-gl.css";
import { Layer, Map, Marker, Source, type SymbolLayerSpecification } from "@vis.gl/react-maplibre";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { useRef, useState } from "react";
import type { Landmark } from "../domain/landmark.domain";
import type { Location, Restaurant } from "../domain/restaurant.domain";
import MapMissing from "./MapMissing";
import RouteLine from "./RouteLine";
import { mapStyle, placeMapSize, warmMapStyle } from "./map-style";

type Props = {
  restaurant: Pick<Restaurant, "name" | "location">;
  /** Names people know, to see where they are. */
  landmarks: readonly Landmark[];
  /** The way from the visitor, when they asked for it. */
  route?: readonly Location[];
};

/** Drawn by the map itself, which leaves out names that would run into each other. */
const landmarkLabels: Pick<SymbolLayerSpecification, "layout" | "paint"> = {
  layout: {
    "text-field": ["format", "•", { "font-scale": 1.6 }, "\n", {}, ["get", "name"], {}],
    "text-font": ["Noto Sans Bold"],
    "text-size": 13,
    "text-line-height": 1,
    "text-padding": 6,
  },
  // The colors of ink-soft and page. The map can't read our tokens.
  paint: { "text-color": "#5c5346", "text-halo-color": "#fbf7ee", "text-halo-width": 2 },
};

const labelsId = "landmarks";

/** A still picture of where a place is. Nobody can drag it, so it never gets in the way of scrolling. */
export default function PlaceMap({ restaurant: { name, location }, landmarks, route }: Props) {
  const [hasFailed, setHasFailed] = useState(false);
  const hasStyle = useRef(false);

  if (hasFailed) return <MapMissing />;

  return (
    <div className={`relative isolate overflow-hidden rounded-md bg-line/60 [&_.maplibregl-ctrl-attrib]:bg-surface! ${placeMapSize} ${warmMapStyle}`}>
      <Map
        initialViewState={{ ...location, zoom: 15.4 }}
        mapStyle={mapStyle}
        workerUrl={workerUrl}
        interactive={false}
        attributionControl={{ compact: false }}
        onStyleData={() => {
          hasStyle.current = true;
        }}
        onError={() => {
          // Once the map is up, a missing piece is not worth taking it away.
          if (!hasStyle.current) setHasFailed(true);
        }}
      >
        <Source
          type="geojson"
          data={{
            type: "FeatureCollection",
            features: landmarks.map((landmark) => ({
              type: "Feature",
              properties: { name: landmark.name },
              geometry: { type: "Point", coordinates: [landmark.location.longitude, landmark.location.latitude] },
            })),
          }}
        >
          <Layer id={labelsId} type="symbol" {...landmarkLabels} />
        </Source>
        {route && <RouteLine line={route} beforeId={labelsId} />}
        <Marker {...location} anchor="bottom">
          {/* The words beside the map say the same. */}
          <span aria-hidden="true" className="flex flex-col items-center font-sans">
            <span className="max-w-48 truncate rounded-md border border-surface bg-primary px-2.5 py-1 text-sm font-semibold text-surface shadow-md">
              {name}
            </span>
            <span className="h-2.5 w-0.5 bg-primary" />
            <span className="-mb-2 block size-4 rounded-full border-3 border-surface bg-primary shadow-md" />
          </span>
        </Marker>
      </Map>
    </div>
  );
}
