import type { FeedSection } from "../domain/feed-sections.domain";
import type { RowScroll } from "../hooks/use-row-scroll";
import RestaurantCard from "./RestaurantCard";
import { tabIdFor } from "./SectionTabs";

type Props = { section: FeedSection; panelId: string; scroll: RowScroll };

/** The chosen section as a row that scrolls sideways: swipe on touch screens, arrows on laptops. */
export default function FeedSectionRow({ section, panelId, scroll }: Props) {
  return (
    <section aria-label="Quick picks">
      <h2 className="sr-only">Quick picks</h2>
      {/* On phones the row reaches the screen edge. It takes focus so the arrow keys can scroll it.
          `relative` keeps hidden screen reader text inside, or the whole page would scroll sideways.
          The key gives each section a new row, so it starts from the beginning. */}
      <div
        key={section.id}
        ref={scroll.rowRef}
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabIdFor(panelId, section)}
        tabIndex={0}
        onScroll={scroll.checkForMore}
        className="relative -mx-5 snap-x snap-mandatory scroll-px-5 overflow-x-auto rounded-md px-5 [scrollbar-width:none] motion-safe:scroll-smooth sm:mx-0 sm:scroll-px-0 sm:px-0"
      >
        <ul className="flex items-start gap-x-3">
          {section.restaurants.map((restaurant) => (
            <li
              key={restaurant.id}
              className="w-[75%] shrink-0 snap-start min-[22.5rem]:w-[45%] md:w-[31%] lg:w-[calc((100%-1.5rem)/3)] xl:w-[calc((100%-2.25rem)/4)] 2xl:w-[calc((100%-3rem)/5)]"
            >
              <RestaurantCard restaurant={restaurant} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
