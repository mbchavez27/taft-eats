import type { Restaurant } from "../domain/restaurant.domain";
import RestaurantRow from "./RestaurantRow";

type Props = { restaurants: readonly Restaurant[] };

export default function RestaurantList({ restaurants }: Props) {
  if (restaurants.length === 0) {
    return <p className="py-10 text-sm text-zinc-600">No places to show yet.</p>;
  }

  return (
    <ul className="grid border-t border-primary/10 md:grid-cols-2 md:gap-x-10">
      {restaurants.map((restaurant) => (
        <RestaurantRow key={restaurant.id} restaurant={restaurant} />
      ))}
    </ul>
  );
}
