import type { AddedDish } from "../domain/menu-item.domain";
import { formatPeso, type Restaurant } from "../domain/restaurant.domain";
import PlaceThumb from "./PlaceThumb";
import RestaurantLink from "./RestaurantLink";
import { thumbLinkStyle } from "./thumb-link-style";

type Props = { dishes: readonly AddedDish[]; restaurants: readonly Restaurant[] };

/** What someone added to menus, with dots leading to the prices like on a menu. For your own page and everyone else's. */
export default function YourDishes({ dishes, restaurants }: Props) {
  if (dishes.length === 0) {
    return (
      <p className="max-w-prose text-pretty text-ink-soft">
        No dishes yet. When a place isn't claimed by its owner, you can add what it serves with "Add an item" on its page.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line">
      {dishes.map(({ restaurantId, groupName, item }) => {
        const place = restaurants.find((restaurant) => restaurant.id === restaurantId);
        return (
          <li key={`${restaurantId}/${groupName}/${item.name}`} className="py-5 first:pt-0 last:pb-0">
            <div className="group @container relative flex items-center gap-4 md:gap-5">
              <PlaceThumb photos={place?.photos} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 @min-[16rem]:flex-nowrap">
                  <h3 className="min-w-0 text-lg leading-snug font-bold tracking-tight wrap-break-word">{item.name}</h3>
                  <span aria-hidden="true" className="hidden min-w-4 flex-1 border-b-2 border-dotted border-ink-soft/30 @min-[16rem]:block" />
                  <p className="shrink-0 text-lg font-bold text-primary tabular-nums">{formatPeso(item.price)}</p>
                </div>
                <p className="mt-0.5 text-[0.9375rem] wrap-break-word text-ink-soft">
                  {groupName}
                  {place && (
                    <>
                      {" "}
                      at{" "}
                      <RestaurantLink restaurantId={restaurantId} className={`font-semibold text-ink ${thumbLinkStyle}`}>
                        {place.name}
                      </RestaurantLink>
                    </>
                  )}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
