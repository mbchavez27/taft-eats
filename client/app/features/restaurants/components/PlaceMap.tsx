import "maplibre-gl/dist/maplibre-gl.css";
import { Map, Marker } from "@vis.gl/react-maplibre";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { useRef, useState } from "react";
import type { Location } from "../domain/restaurant.domain";
import { mapStyle, warmMapStyle } from "./map-style";

type Props = { location: Location };

/** A still picture of where a place is. It doesn't move, so it never gets in the way of scrolling. */
export default function PlaceMap({ location }: Props) {
  const [hasFailed, setHasFailed] = useState(false);
  const hasStyle = useRef(false);

  // The words and the directions link beside it already say where the place is.
  if (hasFailed) return null;

  return (
    <div className={`relative isolate h-72 md:h-96 overflow-hidden rounded-md bg-line/60 ${warmMapStyle}`}>
      <Map
        initialViewState={{ ...location, zoom: 16 }}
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
        <Marker {...location}>
          <span aria-hidden="true" className="block size-5 rounded-full border-3 border-surface bg-primary shadow-md" />
        </Marker>
      </Map>
    </div>
  );
}
