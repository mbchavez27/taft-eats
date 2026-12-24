import { Layer, Marker, Source, useMap, type LineLayerSpecification } from "@vis.gl/react-maplibre";
import { useEffect, useState } from "react";
import { areaCovering } from "../domain/map-area.domain";
import type { Location } from "../domain/restaurant.domain";

type Props = {
  line: readonly Location[];
  /** The part of the map that stays above the line. */
  beforeId: string;
};

const drawingMs = 600;
const layout = { "line-cap": "round", "line-join": "round" } as const;

/** The way from the visitor to a place. Draws itself from their end, while the map moves out to fit it. */
export default function RouteLine({ line, beforeId }: Props) {
  const { current: map } = useMap();
  const drawn = useDrawnShare(line);
  const [start] = line;

  useEffect(() => {
    const area = areaCovering(line);
    if (!map || !area) return;
    const { southWest, northEast } = area;
    const { clientWidth, clientHeight } = map.getContainer();
    // Room for the names above both ends, and for the credit line at the bottom.
    const side = Math.min(100, clientWidth / 4);
    map.fitBounds([southWest.longitude, southWest.latitude, northEast.longitude, northEast.latitude], {
      padding: { top: Math.min(64, clientHeight / 4), bottom: Math.min(48, clientHeight / 5), left: side, right: side },
      maxZoom: 17,
      duration: drawingMs,
    });
  }, [map, line]);

  // The colors of surface and primary. The map can't read our tokens.
  const colorUpToHere = (color: string): NonNullable<LineLayerSpecification["paint"]>["line-gradient"] =>
    ["case", ["<=", ["line-progress"], drawn], color, "rgba(0, 0, 0, 0)"];

  return (
    <>
      <Source
        type="geojson"
        lineMetrics
        data={{
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: line.map(({ longitude, latitude }) => [longitude, latitude]) },
        }}
      >
        <Layer id="route-edge" type="line" beforeId={beforeId} layout={layout} paint={{ "line-width": 9, "line-gradient": colorUpToHere("#fffdf8") }} />
        <Layer id="route" type="line" beforeId={beforeId} layout={layout} paint={{ "line-width": 5, "line-gradient": colorUpToHere("#326f33") }} />
      </Source>
      {start && (
        <Marker {...start} anchor="bottom">
          <span aria-hidden="true" className="flex flex-col items-center font-sans">
            <span className="rounded-md bg-surface px-2 py-0.5 text-sm font-semibold text-ink shadow-md">You</span>
            <span className="mt-1 -mb-2 block size-4 rounded-full border-3 border-surface bg-gold shadow-md" />
          </span>
        </Marker>
      )}
    </>
  );
}

/** How much of the line shows, from 0 to 1. All of it right away for people who prefer less motion. */
function useDrawnShare(line: Props["line"]): number {
  const [drawn, setDrawn] = useState(0);

  useEffect(() => {
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startedAt = performance.now();
    let frame = requestAnimationFrame(function draw(now) {
      const share = isStill ? 1 : Math.min(1, Math.max(0, (now - startedAt) / drawingMs));
      // Slows down toward the end.
      setDrawn(1 - (1 - share) ** 3);
      if (share < 1) frame = requestAnimationFrame(draw);
    });
    return () => cancelAnimationFrame(frame);
  }, [line]);

  return drawn;
}
