import { findMatchingDish } from "../domain/restaurant-filters.domain";
import type { Restaurant } from "../domain/restaurant.domain";
import RestaurantCard from "./RestaurantCard";

type Props = { restaurants: readonly Restaurant[]; search: string };

export default function RestaurantGrid({ restaurants, search }: Props) {
  return (
    <ul className="grid grid-cols-1 items-start gap-3 min-[22.5rem]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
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
