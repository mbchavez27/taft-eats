import { useId } from "react";
import { directionsTo } from "../domain/restaurant-page.domain";
import type { Location } from "../domain/restaurant.domain";
import MapAppLink from "./MapAppLink";

type Props = { location: Location };

/** Walking directions on the map app the visitor prefers. */
export default function DirectionsLinks({ location }: Props) {
  const labelId = useId();

  return (
    <div role="group" aria-labelledby={labelId} className="text-[0.9375rem]">
      <p id={labelId} className="font-semibold">
        Directions on
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {directionsTo(location).map(({ app, name, address }) => (
          <MapAppLink key={app} app={app} address={address}>
            <span className="sr-only">Directions on </span>
            {name}
          </MapAppLink>
        ))}
      </div>
    </div>
  );
}
