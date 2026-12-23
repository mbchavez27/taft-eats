import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import type { Landmark } from "../domain/landmark.domain";
import type { Restaurant } from "../domain/restaurant.domain";
import type { RowScroll } from "../hooks/use-row-scroll";
import ArrowButton from "./ArrowButton";
import { tabIdFor } from "./LandmarkTabs";
import RestaurantCard from "./RestaurantCard";

type Props = {
  landmark: Landmark;
  restaurants: readonly Restaurant[];
  panelId: string;
  scroll: RowScroll;
};

// Mostly outside the cards, so they never cover the words. Hidden at the ends unless focused.
const arrowStyle =
  "absolute top-1/2 z-10 hidden -translate-y-1/2 bg-surface shadow-md ring-1 ring-ink/10 transition-opacity aria-disabled:not-focus:opacity-0 aria-disabled:not-focus:pointer-events-none lg:flex";

/** Food at a landmark, in a row that scrolls sideways: swipe on touch screens, arrows on laptops. */
export default function LandmarkRow({ landmark, restaurants, panelId, scroll }: Props) {
  const hasMore = scroll.hasMoreBefore || scroll.hasMoreAfter;

  return (
    <section aria-label="Food by landmark" className="relative">
      <h2 className="sr-only">
        {landmark.kind === "building" ? "Inside" : "Near"} {landmark.fullName}
      </h2>
      {hasMore && (
        <ArrowButton label="Previous places" Icon={LuChevronLeft} isEnabled={scroll.hasMoreBefore} className={`-left-5 ${arrowStyle}`} onPress={() => scroll.scrollByPage(-1)} />
      )}
      {/* On phones the row reaches the screen edge. It takes focus so the arrow keys can scroll it.
          `relative` keeps hidden screen reader text inside, or the whole page would scroll sideways.
          The key gives each landmark a new row, so it starts from the beginning. */}
      <div
        key={landmark.id}
        ref={scroll.rowRef}
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabIdFor(panelId, landmark)}
        tabIndex={0}
        onScroll={scroll.checkForMore}
        className="relative -mx-5 snap-x snap-mandatory scroll-px-5 overflow-x-auto rounded-md px-5 [scrollbar-width:none] motion-safe:scroll-smooth sm:mx-0 sm:scroll-px-0 sm:px-0"
      >
        <ul className="flex items-start gap-x-3">
          {restaurants.map((restaurant) => (
            <li
              key={restaurant.id}
              className="w-[75%] shrink-0 snap-start min-[22.5rem]:w-[45%] md:w-[31%] lg:w-[calc((100%-1.5rem)/3)] xl:w-[calc((100%-2.25rem)/4)] 2xl:w-[calc((100%-3rem)/5)]"
            >
              <RestaurantCard restaurant={restaurant} list="landmark" />
            </li>
          ))}
        </ul>
      </div>
      {hasMore && (
        <ArrowButton label="Next places" Icon={LuChevronRight} isEnabled={scroll.hasMoreAfter} className={`-right-5 ${arrowStyle}`} onPress={() => scroll.scrollByPage(1)} />
      )}
    </section>
  );
}
