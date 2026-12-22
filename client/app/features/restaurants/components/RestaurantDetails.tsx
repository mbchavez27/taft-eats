import { formatPriceRange, type Restaurant } from "../domain/restaurant.domain";

type Props = { restaurant: Restaurant; hasDivider?: boolean };

/** Photo and facts, shared by the list and the map. The parent must be a `@container flex gap-3`. */
export default function RestaurantDetails({ restaurant, hasDivider = false }: Props) {
  const { name, cuisine, price, rating, walkMinutes, isOpen } = restaurant;

  return (
    <>
      <PhotoFallback name={name} />
      {/* The divider belongs to the text, so it starts under the name and not under the photo. */}
      <div className={`min-w-0 flex-1 py-3 ${hasDivider ? "border-b border-line" : ""}`}>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[0.9375rem] leading-snug font-semibold text-ink">
            {name}
          </h2>
          {!isOpen && <span className="shrink-0 text-[0.8125rem] font-medium text-ink-soft">Closed</span>}
        </div>
        <p className="mt-0.5 text-[0.8125rem] text-ink-soft tabular-nums">
          {cuisine} · {formatPriceRange(price)}
        </p>
        <p className="text-[0.8125rem] text-ink-soft tabular-nums">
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
    </>
  );
}

/** Hidden when very large text leaves too little room, so the words get the space. */
function PhotoFallback({ name }: { name: string }) {
  return (
    <div
      aria-hidden="true"
      className="my-3 hidden size-16 shrink-0 items-center justify-center rounded-md bg-primary-soft text-xl font-semibold text-primary @[14rem]:flex"
    >
      {name.charAt(0)}
    </div>
  );
}
