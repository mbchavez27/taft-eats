import { describeHours, formatPriceRange, type Restaurant } from "../domain/restaurant.domain";

type Props = { restaurant: Restaurant };

/** Every fact in two short lines, for the place picked on the map. */
export default function RestaurantFacts({ restaurant }: Props) {
  const { cuisine, price, rating, walkMinutes, isOpen } = restaurant;

  return (
    <div className="tabular-nums">
      <p>
        {cuisine} · {formatPriceRange(price)} · {walkMinutes} min walk
      </p>
      <p>
        {rating ? (
          <>
            <span className="font-semibold">
              <span aria-hidden="true">★ </span>
              <span className="sr-only">Rated </span>
              {rating.average.toFixed(1)}
            </span>{" "}
            ({rating.reviewCount}
            <span className="sr-only"> reviews</span>)
          </>
        ) : (
          "No reviews yet"
        )}{" "}
        · <span className={isOpen ? "" : "font-semibold"}>{describeHours(restaurant)}</span>
      </p>
    </div>
  );
}
