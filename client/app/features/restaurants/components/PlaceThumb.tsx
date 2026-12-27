import type { Restaurant } from "../domain/restaurant.domain";
import PlacePhoto from "./PlacePhoto";

type Props = { photos?: Restaurant["photos"] };

/** A small square photo of a place. It zooms in a little while the link beside it is hovered. */
export default function PlaceThumb({ photos }: Props) {
  return (
    <div aria-hidden="true" className="relative size-18 shrink-0 overflow-clip rounded-md bg-line max-[12rem]:hidden md:size-24">
      <div className="size-full transition-transform duration-300 motion-safe:group-has-[a:hover]:scale-110">
        <PlacePhoto photo={photos?.[0]} sizes="6rem" />
      </div>
    </div>
  );
}
