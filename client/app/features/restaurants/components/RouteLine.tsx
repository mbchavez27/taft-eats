import { Layer, Source, useMap, type LineLayerSpecification } from "@vis.gl/react-maplibre";
import { useEffect, useState } from "react";
import { areaCovering } from "../domain/map-area.domain";
import type { Location } from "../domain/restaurant.domain";

/** How much of the left and the bottom of a map something covers, in pixels. */
export type Covered = Readonly<{ left: number; bottom: number }>;

type Props = {
  line: readonly Location[];
  /** The part of the map that stays above the line. */
  beforeId: string;
  /** What lies on top of the map, so the way stays clear of it. Must stay the same function. */
  getCovered?: () => Covered;
};

const nothingCovered = (): Covered => ({ left: 0, bottom: 0 });

const drawingMs = 600;
const layout = { "line-cap": "round", "line-join": "round" } as const;

/** The way from the visitor to a place, without the dot where they are. Draws itself from their end, while the map moves out to fit it. */
export default function RouteLine({ line, beforeId, getCovered = nothingCovered }: Props) {
  const { current: map } = useMap();
  const drawn = useDrawnShare(line);

  useEffect(() => {
    const area = areaCovering(line);
    if (!map || !area) return;
    const { southWest, northEast } = area;
    const covered = getCovered();
    const { clientWidth, clientHeight } = map.getContainer();
    const width = clientWidth - covered.left;
    const height = clientHeight - covered.bottom;
    // Room for the names above both ends, and for the credit line at the bottom.
    const side = Math.min(100, width / 4);
    map.fitBounds([southWest.longitude, southWest.latitude, northEast.longitude, northEast.latitude], {
      padding: {
        top: Math.min(64, height / 4),
        bottom: covered.bottom + Math.min(48, height / 5),
        left: covered.left + side,
        right: side,
      },
      maxZoom: 17,
      duration: drawingMs,
    });
  }, [map, line, getCovered]);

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
