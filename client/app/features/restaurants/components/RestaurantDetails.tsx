import type { Restaurant } from "../domain/restaurant.domain";
import RestaurantFacts from "./RestaurantFacts";

type Props = { restaurant: Restaurant };

/** The place picked on the map. The parent must be a `@container flex gap-3`. */
export default function RestaurantDetails({ restaurant }: Props) {
  return (
    <>
      {/* A plain box until places have real photos. Hidden when very large text needs the space. */}
      <div aria-hidden="true" className="my-3 hidden size-16 shrink-0 rounded-md bg-line @[14rem]:block" />
      <div className="min-w-0 flex-1 py-3">
        <h2 className="text-[0.9375rem] leading-snug font-semibold text-ink">{restaurant.name}</h2>
        <div className="mt-0.5 text-[0.8125rem] text-ink-soft">
          <RestaurantFacts restaurant={restaurant} />
        </div>
      </div>
    </>
  );
}
