import type { Restaurant } from "../domain/restaurant.domain";
import RestaurantCard from "./RestaurantCard";

type Props = { restaurants: readonly Restaurant[] };

/** The places someone added, as the cards of the home page. For your own page and everyone else's. */
export default function YourRestaurants({ restaurants }: Props) {
  if (restaurants.length === 0) {
    return <p className="text-pretty text-ink-soft">No restaurants yet. Places you add will show up here.</p>;
  }

  return (
    <ul className="grid grid-cols-1 items-start gap-3 min-[22.5rem]:grid-cols-2 xl:grid-cols-3">
      {restaurants.map((restaurant) => (
        <li key={restaurant.id}>
          <RestaurantCard restaurant={restaurant} list="all" />
        </li>
      ))}
    </ul>
  );
}
