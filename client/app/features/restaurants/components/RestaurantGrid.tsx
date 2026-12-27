import { findMatchingDish } from "../domain/restaurant-filters.domain";
import type { Restaurant } from "../domain/restaurant.domain";
import type { PageTurn } from "../hooks/use-page-turn";
import RestaurantCard from "./RestaurantCard";

type Props = {
  restaurants: readonly Restaurant[];
  search: string;
  /** Slides in from that side. Stands still without it. */
  turn?: PageTurn;
};

const turnStyles = {
  next: "motion-safe:animate-[turn-next_350ms_var(--page-ease)_backwards]",
  previous: "motion-safe:animate-[turn-previous_350ms_var(--page-ease)_backwards]",
};

export default function RestaurantGrid({ restaurants, search, turn }: Props) {
  return (
    <ul
      className={`grid grid-cols-1 items-start gap-3 min-[22.5rem]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 ${turn ? turnStyles[turn] : ""}`}
    >
      {restaurants.map((restaurant) => (
        <li key={restaurant.id}>
          <RestaurantCard
            restaurant={restaurant}
            list="all"
            matchingDish={findMatchingDish(restaurant, search)}
          />
        </li>
      ))}
    </ul>
  );
}
