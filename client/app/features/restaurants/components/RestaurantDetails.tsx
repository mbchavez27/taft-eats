import { LuArrowRight } from "react-icons/lu";
import { solidButtonStyle } from "~/components/shared/button-style";
import type { Restaurant } from "../domain/restaurant.domain";
import PlacePhoto from "./PlacePhoto";
import RestaurantFacts from "./RestaurantFacts";
import RestaurantLink from "./RestaurantLink";

type Props = { restaurant: Restaurant };

/** The place picked on the map. The parent must be a `@container flex gap-3`. */
export default function RestaurantDetails({ restaurant }: Props) {
  return (
    <>
      {/* Hidden when very large text needs the space. */}
      <div aria-hidden="true" className="relative my-3 hidden size-16 shrink-0 overflow-clip rounded-md bg-line @[14rem]:block">
        <PlacePhoto photo={restaurant.photos?.[0]} sizes="4rem" />
      </div>
      <div className="min-w-0 flex-1 pt-3 pb-1">
        <h2 className="text-[0.9375rem] leading-snug font-semibold text-ink">{restaurant.name}</h2>
        <div className="mt-0.5 text-[0.8125rem] text-ink-soft">
          <RestaurantFacts restaurant={restaurant} />
        </div>
        {/* With very large text, it uses the space under the close button and drops its arrow. */}
        <RestaurantLink
          restaurantId={restaurant.id}
          className={`my-2 text-[0.9375rem] @max-[14rem]:w-[calc(100%+3rem)] @max-[14rem]:max-w-none @max-[14rem]:px-2 ${solidButtonStyle}`}
        >
          See details
          <LuArrowRight aria-hidden="true" className="size-4 shrink-0 @max-[14rem]:hidden" />
        </RestaurantLink>
      </div>
    </>
  );
}
