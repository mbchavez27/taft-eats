import type { ReactNode } from "react";
import { LuArrowRight, LuX } from "react-icons/lu";
import { arrowIconStyle, solidButtonStyle } from "~/components/shared/button-style";
import { directionsTo } from "../domain/restaurant-page.domain";
import { describeHours, formatPriceRange, type Restaurant } from "../domain/restaurant.domain";
import MapAppLink from "./MapAppLink";
import PlacePhoto from "./PlacePhoto";
import RestaurantLink from "./RestaurantLink";

type Props = {
  restaurant: Restaurant;
  /** The walk from the visitor. */
  route: ReactNode;
  isTooFarToWalk: boolean;
  onClose: () => void;
};

/** The place picked on the map. The photo is on top where there is room, and small at the side where there isn't. */
export default function RestaurantDetails({ restaurant, route, isTooFarToWalk, onClose }: Props) {
  const { id, name, cuisine, price, rating, isOpen, location, photos } = restaurant;
  const [cover] = photos ?? [];

  return (
    <div className="@container relative max-h-full overflow-y-auto overscroll-contain rounded-md border border-line bg-surface text-[0.8125rem] text-ink-soft transition-[opacity,translate] duration-200 motion-reduce:transition-none starting:translate-y-3 starting:opacity-0">
      {cover && (
        <div aria-hidden="true" className="relative hidden h-32 bg-line roomy:block">
          <PlacePhoto photo={cover} sizes="22rem" />
        </div>
      )}
      <div className="p-3 roomy:p-4">
        <div className="flex gap-3">
          {cover && (
            <div aria-hidden="true" className="relative size-16 shrink-0 overflow-clip rounded-md bg-line @max-[13rem]:hidden roomy:hidden">
              <PlacePhoto photo={cover} sizes="4rem" />
            </div>
          )}
          <div className={`min-w-0 flex-1 pr-9 tabular-nums ${cover ? "roomy:pr-0" : ""}`}>
            {/* Two lines at most where space is short. The list has the full name. */}
            <h2 className="@min-[13rem]:line-clamp-2 roomy:line-clamp-none text-lg leading-snug font-bold tracking-tight text-pretty wrap-break-word text-ink">{name}</h2>
            <p className="mt-0.5">
              {rating ? (
                <>
                  <span className="font-semibold text-ink">
                    <span aria-hidden="true" className="text-gold">
                      ★{" "}
                    </span>
                    <span className="sr-only">Rated </span>
                    {rating.average.toFixed(1)}
                  </span>{" "}
                  ({rating.reviewCount}
                  <span className="sr-only"> reviews</span>)
                </>
              ) : (
                "No reviews yet"
              )}{" "}
              · {cuisine}
            </p>
            <p>
              {formatPriceRange(price)} · <span className={isOpen ? "" : "font-semibold"}>{describeHours(restaurant)}</span>
            </p>
          </div>
        </div>
        <div className="mt-3 border-t border-line pt-3 text-ink">{route}</div>
        <div className="mt-3 flex flex-wrap gap-2">
          <RestaurantLink restaurantId={id} className={`grow text-[0.9375rem] @max-[17rem]:px-3 md:w-full ${solidButtonStyle}`}>
            See details
            <LuArrowRight aria-hidden="true" className={`@max-[17rem]:hidden ${arrowIconStyle}`} />
          </RestaurantLink>
          {/* These are for walking. */}
          {!isTooFarToWalk &&
            directionsTo(location).map(({ app, name: appName, address }) => (
              <MapAppLink key={app} app={app} address={address} isShort>
                <span className="sr-only">Directions on </span>
                {appName}
              </MapAppLink>
            ))}
        </div>
      </div>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className={`absolute top-1 right-1 flex size-11 cursor-pointer items-center justify-center rounded-md text-ink outline-primary active:opacity-70 ${cover ? "roomy:before:absolute roomy:before:inset-1 roomy:before:-z-10 roomy:before:rounded-md roomy:before:bg-surface" : ""} isolate`}
      >
        <LuX aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}
