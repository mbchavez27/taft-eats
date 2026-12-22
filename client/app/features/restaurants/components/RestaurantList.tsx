import type { Restaurant } from "../domain/restaurant.domain";
import RestaurantRow from "./RestaurantRow";

type Props = { restaurants: readonly Restaurant[] };

export default function RestaurantList({ restaurants }: Props) {
  if (restaurants.length === 0) {
    return <p className="py-10 text-sm text-ink-soft">No places to show yet.</p>;
  }

  return (
    <ul className="grid grid-cols-1 border-t border-line md:grid-cols-2 md:gap-x-10 xl:grid-cols-3 2xl:grid-cols-4">
      {restaurants.map((restaurant) => (
        <RestaurantRow key={restaurant.id} restaurant={restaurant} />
      ))}
    </ul>
  );
}
