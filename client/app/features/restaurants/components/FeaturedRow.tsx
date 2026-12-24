import { useId, type ReactNode } from "react";
import type { Restaurant } from "../domain/restaurant.domain";
import type { RowScroll } from "../hooks/use-row-scroll";
import RestaurantCard from "./RestaurantCard";
import SidewaysRow from "./SidewaysRow";

type Props = {
  title: string;
  restaurants: readonly Restaurant[];
  scroll: RowScroll;
  /** Sits at the right of the title. */
  action?: ReactNode;
};

/** The first places to look at, in a row that scrolls sideways: swipe on touch screens, arrows on laptops. */
export default function FeaturedRow({ title, restaurants, scroll, action }: Props) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId}>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3">
        <h2 id={titleId} className="text-xl font-bold tracking-tight md:text-2xl">
          {title}
        </h2>
        {action}
      </div>
      <div className="mt-2 md:mt-3">
        {/* The key gives each title a new row, so it starts from the beginning. */}
        <SidewaysRow key={title} of="places" labelledBy={titleId} scroll={scroll}>
          {restaurants.map((restaurant) => (
            <li
              key={restaurant.id}
              className="w-[75%] shrink-0 snap-start min-[22.5rem]:w-[45%] md:w-[31%] lg:w-[calc((100%-1.5rem)/3)] xl:w-[calc((100%-2.25rem)/4)] 2xl:w-[calc((100%-3rem)/5)]"
            >
              <RestaurantCard restaurant={restaurant} list="landmark" />
            </li>
          ))}
        </SidewaysRow>
      </div>
    </section>
  );
}
