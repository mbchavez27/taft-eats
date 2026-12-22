import { formatPriceRange, type Restaurant } from "../domain/restaurant.domain";

type Props = { restaurant: Restaurant };

export default function RestaurantRow({ restaurant }: Props) {
  const { name, cuisine, price, rating, walkMinutes, isOpen } = restaurant;

  return (
    <li className="flex gap-4 border-b border-primary/10 py-4">
      <PhotoFallback name={name} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-base leading-snug font-semibold text-zinc-900">
            {name}
          </h2>
          {!isOpen && <span className="shrink-0 text-xs font-medium text-zinc-600">Closed</span>}
        </div>
        <p className="mt-1 text-sm text-zinc-600 tabular-nums">
          {cuisine} · {formatPriceRange(price)}
        </p>
        <p className="mt-0.5 text-sm text-zinc-600 tabular-nums">
          {rating ? (
            <>
              <span className="font-medium text-primary">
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
          · {walkMinutes} min walk
        </p>
      </div>
    </li>
  );
}

function PhotoFallback({ name }: { name: string }) {
  return (
    <div
      aria-hidden="true"
      className="flex size-20 shrink-0 items-center justify-center rounded-md border border-primary/10 bg-primary/8 font-display text-2xl font-semibold text-primary"
    >
      {name.charAt(0)}
    </div>
  );
}
