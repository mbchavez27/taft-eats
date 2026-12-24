import { LuArrowRight } from "react-icons/lu";
import type { NearbyPlace } from "../domain/landmark.domain";
import { formatPriceRange } from "../domain/restaurant.domain";
import { columnsStyle, columnStyle } from "./column-style";
import { partTitleStyle } from "./part-title-style";
import RestaurantLink from "./RestaurantLink";

type Props = { places: readonly NearbyPlace[] };

/** Where else to eat around here, for when this place is full or closed. */
export default function NearbyPlaces({ places }: Props) {
  return (
    <div className="border-t border-line pt-10 md:pt-12">
      <h3 className={partTitleStyle}>Also close by</h3>
      <ul className={`mt-6 md:mt-8 ${columnsStyle}`}>
        {places.map(({ restaurant: { id, name, cuisine, price, rating, isOpen }, minutes }) => (
          <li key={id} className={columnStyle}>
            <RestaurantLink restaurantId={id} className="group block rounded-md outline-offset-8 active:opacity-70">
              <span className="flex items-start justify-between gap-3">
                <span className="min-w-0 text-lg leading-snug font-bold tracking-tight text-pretty wrap-break-word transition-colors duration-200 group-hover:text-primary">
                  {name}
                </span>
                <LuArrowRight
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-primary transition-[translate] duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                />
              </span>
              <span className="mt-2 block tabular-nums">
                {cuisine} · {formatPriceRange(price)}
              </span>
              <span className="mt-0.5 block text-ink-soft tabular-nums">
                {rating ? (
                  <>
                    <span aria-hidden="true" className="text-gold">
                      ★{" "}
                    </span>
                    <span className="sr-only">Rated </span>
                    {rating.average.toFixed(1)}
                  </>
                ) : (
                  "No reviews yet"
                )}{" "}
                · {minutes} min from here
                {!isOpen && " · Closed"}
              </span>
            </RestaurantLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
