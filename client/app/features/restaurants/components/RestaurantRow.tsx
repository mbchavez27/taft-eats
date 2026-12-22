import type { Restaurant } from "../domain/restaurant.domain";
import RestaurantDetails from "./RestaurantDetails";

type Props = { restaurant: Restaurant };

export default function RestaurantRow({ restaurant }: Props) {
  return (
    <li className="@container flex gap-3">
      <RestaurantDetails restaurant={restaurant} hasDivider />
    </li>
  );
}
