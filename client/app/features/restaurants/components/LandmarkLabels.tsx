import { Layer, Source, type SymbolLayerSpecification } from "@vis.gl/react-maplibre";
import type { Landmark } from "../domain/landmark.domain";

type Props = { landmarks: readonly Landmark[] };

/** Drawn by the map itself, which leaves out names that would run into each other. */
const labels: Pick<SymbolLayerSpecification, "layout" | "paint"> = {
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

/** For drawing something below the names. */
export const landmarkLabelsId = "landmarks";

/** Names people know, as small dots on a map. */
export default function LandmarkLabels({ landmarks }: Props) {
  return (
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
      <Layer id={landmarkLabelsId} type="symbol" {...labels} />
    </Source>
  );
}
