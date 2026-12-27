import "maplibre-gl/dist/maplibre-gl.css";
import { Map, NavigationControl, type MapRef } from "@vis.gl/react-maplibre";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { useEffect, useRef, useState } from "react";
import { metersBetween } from "../domain/distance.domain";
import type { Landmark } from "../domain/landmark.domain";
import type { Location } from "../domain/restaurant.domain";
import LandmarkLabels from "./LandmarkLabels";
import { mapStyle, pinMapSize, warmMapStyle } from "./map-style";
import PinMapMissing from "./PinMapMissing";

type Props = {
  /** What the pin is on. The map moves there when it changes. */
  target: Location;
  landmarks: readonly Landmark[];
  /** Someone moved the map themselves. */
  onMove: (location: Location) => void;
};

/** The pin stays in the middle and the map moves under it, so a finger never covers the spot, and arrow keys work too. */
export default function PinMap({ target, landmarks, onMove }: Props) {
  const [hasFailed, setHasFailed] = useState(false);
  const hasStyle = useRef(false);
  const mapRef = useRef<MapRef>(null);
  const { latitude, longitude } = target;

  useEffect(() => {
    const map = mapRef.current;
    const center = map?.getCenter();
    // After someone moved it, it is there already.
    if (!center || metersBetween({ latitude: center.lat, longitude: center.lng }, { latitude, longitude }) < 1) return;
    map?.easeTo({ center: [longitude, latitude], duration: 400 });
  }, [latitude, longitude]);

  if (hasFailed) return <PinMapMissing />;

  return (
    <div className={`relative isolate overflow-hidden rounded-md bg-line/60 [&_.maplibregl-ctrl-attrib]:bg-surface! ${pinMapSize} ${warmMapStyle}`}>
      <Map
        ref={mapRef}
        initialViewState={{ ...target, zoom: 16 }}
        mapStyle={mapStyle}
        workerUrl={workerUrl}
        attributionControl={{ compact: false }}
        // The wheel scrolls the form. The buttons zoom.
        scrollZoom={false}
        dragRotate={false}
        maxPitch={0}
        onMoveEnd={(event) => {
          // Only a person has one of these. Our own moves don't.
          if (!("originalEvent" in event) || !event.originalEvent) return;
          const { lat, lng } = event.target.getCenter();
          onMove({ latitude: lat, longitude: lng });
        }}
        onStyleData={() => {
          hasStyle.current = true;
        }}
        onLoad={(event) => event.target.touchZoomRotate.disableRotation()}
        onError={() => {
          // Once the map is up, a missing piece is not worth taking it away.
          if (!hasStyle.current) setHasFailed(true);
        }}
      >
        <LandmarkLabels landmarks={landmarks} />
        <NavigationControl position="top-right" showCompass={false} />
      </Map>
      {/* Its tip is exactly in the middle. */}
      <span aria-hidden="true" className="pointer-events-none absolute bottom-1/2 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center">
        <span className="size-7 rounded-full border-4 border-surface bg-primary shadow-md" />
        <span className="h-3 w-0.5 bg-primary" />
      </span>
    </div>
  );
}
