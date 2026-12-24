import { useId } from "react";
import { LuExternalLink } from "react-icons/lu";
import { solidButtonStyle, tallSandButtonStyle } from "~/components/shared/button-style";
import { directionsTo } from "../domain/restaurant-page.domain";
import type { Location } from "../domain/restaurant.domain";

type Props = { location: Location };

/** Walking directions on the map app the visitor prefers. */
export default function DirectionsLinks({ location }: Props) {
  const labelId = useId();

  return (
    <div role="group" aria-labelledby={labelId} className="mt-5 text-[0.9375rem]">
      <p id={labelId} className="font-semibold">
        Directions on
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {directionsTo(location).map(({ name, address }, index) => (
          <a
            key={name}
            href={address}
            target="_blank"
            rel="noreferrer"
            className={index === 0 ? solidButtonStyle : tallSandButtonStyle}
          >
            <span className="min-w-0 wrap-anywhere">
              <span className="sr-only">Directions on </span>
              {name}
            </span>
            <LuExternalLink aria-hidden="true" className="size-4 shrink-0" />
            <span className="sr-only">, opens in a new tab</span>
          </a>
        ))}
      </div>
    </div>
  );
}
