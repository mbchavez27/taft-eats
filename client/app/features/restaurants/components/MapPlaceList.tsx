import { useId, useState } from "react";
import { findMatchingDish } from "../domain/restaurant-filters.domain";
import { sortRestaurants } from "../domain/restaurant-sort.domain";
import { formatPeso, formatPriceRange, type Restaurant } from "../domain/restaurant.domain";
import CollapseButton from "./CollapseButton";
import ViewMoreButton from "./ViewMoreButton";

/** Enough to choose from without a long scroll. The rest opens with View more. */
const firstPlaces = 5;

type Props = {
  restaurants: readonly Restaurant[];
  search: string;
  selectedId?: string;
  onSelect: (restaurant: Restaurant, row: HTMLButtonElement) => void;
};

/** The names behind the price pins, open and nearest first. Picking one opens its pin. */
export default function MapPlaceList({ restaurants, search, selectedId, onSelect }: Props) {
  // The list is on the page twice, beside the map and below it.
  const titleId = useId();
  const [isOpened, setIsOpened] = useState(true);
  const [showsAll, setShowsAll] = useState(false);

  // The picked one always shows, also when it was picked on the map.
  const shown = sortRestaurants(restaurants, "walk").filter(
    ({ id }, index) => showsAll || index < firstPlaces || id === selectedId,
  );

  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId}>
        <CollapseButton isExpanded={isOpened} onToggle={() => setIsOpened(!isOpened)}>
          Places
        </CollapseButton>
      </h2>
      {isOpened && (
        <>
          <ul className="-mx-2 mt-1">
            {shown.map((restaurant) => {
              const { id, name, price, walkMinutes, isOpen } = restaurant;
              const dish = findMatchingDish(restaurant, search);
              const isSelected = id === selectedId;
              return (
                <li key={id}>
                  <button
                    type="button"
                    aria-current={isSelected || undefined}
                    onClick={(event) => onSelect(restaurant, event.currentTarget)}
                    className={`block w-full cursor-pointer rounded-md px-2 py-2 text-left text-[0.8125rem] text-ink-soft tabular-nums -outline-offset-2 outline-primary transition-colors duration-200 active:opacity-70 ${isSelected ? "bg-primary-soft" : "hover:bg-line/40"}`}
                  >
                    <span
                      className={`block text-[0.9375rem] leading-snug font-medium wrap-break-word ${isSelected ? "text-primary" : "text-ink"}`}
                    >
                      {name}
                    </span>
                    <span className="block">
                      {formatPriceRange(price)} · {walkMinutes} min walk
                      {!isOpen && <span className="font-semibold"> · Closed</span>}
                    </span>
                    {dish && (
                      <span className="block font-semibold">
                        {dish.name}, {formatPeso(dish.price)}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          {restaurants.length > firstPlaces && (
            <ViewMoreButton isExpanded={showsAll} onToggle={() => setShowsAll(!showsAll)} />
          )}
        </>
      )}
    </section>
  );
}
