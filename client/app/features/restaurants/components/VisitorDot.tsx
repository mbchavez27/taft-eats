import { Marker } from "@vis.gl/react-maplibre";
import type { Location } from "../domain/restaurant.domain";

type Props = { location: Location };

/** Where the visitor is, on a map. The words around the map say what matters about it. */
export default function VisitorDot({ location }: Props) {
  return (
    <Marker {...location} anchor="bottom">
      <span aria-hidden="true" className="pointer-events-none flex flex-col items-center font-sans">
        <span className="rounded-md bg-surface px-2 py-0.5 text-sm font-semibold text-ink shadow-md">You</span>
        <span className="mt-1 -mb-2 block size-4 rounded-full border-3 border-surface bg-gold shadow-md" />
      </span>
    </Marker>
  );
}
